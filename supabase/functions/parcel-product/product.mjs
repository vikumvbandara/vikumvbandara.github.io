import {listing, ebayDetails} from "./ebay.mjs";
// Accept only explicit storefront hosts. Check each redirect before contacting it.
const stores = ["amazon.com", "bestbuy.com", "ebay.com", "target.com", "walmart.com",
  "newegg.com", "bhphotovideo.com", "apple.com", "costco.com", "homedepot.com"];
const hosts = new Set(["a.co", "amzn.to", "ebay.us", "m.ebay.com", "www.ebay.us", ...stores.flatMap(s => [s, "www." + s])]);

function safeURL(raw, base) {
  if (!raw || raw.length > 2048) return null;
  let u;
  try { u = new URL(raw, base); } catch { return null; }
  if (u.protocol !== "https:" || u.port || u.username || u.password || !hosts.has(u.hostname)) return null;
  u.hash = "";
  if (u.hostname==="www.ebay.com" || u.hostname==="ebay.com" || u.hostname==="m.ebay.com") {
    const item=listing(u.href);
    return item ? new URL(item.url) : null;
  }
  return u;
}

const array = v => v == null ? [] : Array.isArray(v) ? v : [v];
function numeric(raw) {
  const s = String(raw ?? "").trim().replace(/^\$\s*/, "");
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(s)) return undefined;
  const n = Number(s.replaceAll(",", ""));
  return n > 0 && n <= 1e7 ? n : undefined;
}

const masses = new Map(Object.entries({kg:1,kgm:1,kilogram:1,kilograms:1,gram:.001,grams:.001,
  g:.001,grm:.001,lb:.45359237,lbs:.45359237,lbr:.45359237,pound:.45359237,pounds:.45359237,
  oz:.028349523125,onz:.028349523125,ounces:.028349523125}));
const lengths = new Map(Object.entries({cm:1,cmt:1,centimeter:1,centimeters:1,
  inch:2.54,inches:2.54,in:2.54,inh:2.54,mm:.1,mmt:.1,m:100,mtr:100}));

function measurement(field, units) {
  const match = typeof field === "string" && field.trim().match(/^([0-9.]+)\s*([a-z]+)$/i);
  const number = numeric(match ? match[1] : field?.value);
  const unit = match ? match[2] : field?.unitCode || field?.unitText;
  const factor = units.get(String(unit).trim().toLowerCase());
  if (number && factor) return Number((number * factor).toFixed(6));
}

function fromLD(html) {
  const open = /<script\b/gi, close = /<\/script\b/gi;
  // Bound tag scans and only decode JSON. Never execute retailer scripts.
  for (let match; (match = open.exec(html)); ) {
    const openEnd = html.indexOf(">", open.lastIndex);
    if (openEnd < 0) break;
    close.lastIndex = openEnd + 1;
    const end = close.exec(html);
    if (!end) break;
    open.lastIndex = close.lastIndex;
    const start = end.index;
    if (start - openEnd > 500000 || openEnd - match.index > 4096 ||
        !/application\/ld\+json/i.test(html.slice(match.index,openEnd))) continue;
    let parsed;
    try { parsed = JSON.parse(html.slice(openEnd+1, start)); } catch { continue; }
    for (const root of array(parsed)) {
      for (const node of [root, ...array(root?.["@graph"]), ...array(root?.mainEntity)]) {
        if (array(node?.["@type"]).some(t => t === "Product" || t === "https://schema.org/Product")) return node;
      }
    }
  }
  return {};
}

function metaFields(html) {
  const fields = new Map();
  for (const [tag] of html.matchAll(/<meta\s[^<>]{1,2048}>/gi)) {
    const attrs = new Map();
    for (const [, key, , value] of tag.matchAll(/\s(property|name|content|itemprop)\s*=\s*(["'])(.*?)\2/gi))
      attrs.set(key.toLowerCase(), value);
    const key = attrs.get("property") || attrs.get("name") || attrs.get("itemprop");
    if (key && attrs.has("content")) fields.set(key.toLowerCase(), attrs.get("content"));
  }
  return fields;
}

export function metadata(html) {
  const product = fromLD(html);
  const meta = metaFields(html);
  const result = {};
  const title = product.name || meta.get("og:title") || meta.get("twitter:title");
  if (typeof title === "string" && title.trim()) {
    result.title = title.trim().slice(0,150).replaceAll("&quot;", '"').replaceAll("&#39;","'")
      .replaceAll("&amp;", "&").replace(/[\x00-\x1f]/g, " ");
  }
  for (const offer of array(product.offers)) {
    const price = numeric(offer?.price ?? offer?.priceSpecification?.price);
    const currency = offer?.priceCurrency || offer?.priceSpecification?.priceCurrency;
    if (currency === "USD" && price) { result.priceUSD = price; break; }
  }
  const currency = meta.get("product:price:currency") || meta.get("og:price:currency") || meta.get("pricecurrency");
  const price = numeric(meta.get("product:price:amount") || meta.get("og:price:amount") || meta.get("price"));
  if (!result.priceUSD && currency === "USD" && price) result.priceUSD = price;

  const weight = measurement(product.shippingWeight || product.weight, masses);
  if (weight) result.weightKg = weight;
  const length = measurement(product.length || product.depth, lengths);
  const width = measurement(product.width, lengths);
  const height = measurement(product.height, lengths);
  if (length && width && height) result.dimensionsCm = {length,width,height};
  return Object.keys(result).length ? result : null;
}

export async function readProduct(raw, signal, readText) {
  const initial = listing(raw);
  let url = safeURL(raw);
  for (let hop = 0; url && hop <= 3; hop++) {
    const item = listing(url.href);
    if (initial && (item?.id !== initial.id || item?.variant !== initial.variant)) return null;
    const response = await fetch(url, {signal, redirect: "manual", headers: {Accept:"text/html"}});
    if (response.status >= 300 && response.status < 400) {
      await response.body?.cancel();
      url = safeURL(response.headers.get("location"), url);
      continue;
    }
    if (!response.ok || !/^text\/html\b/i.test(response.headers.get("Content-Type") || "")) return null;
    const html=await readText(response, 4 * 1024 * 1024);
    const data=metadata(html) || {};
    if (!item) return Object.keys(data).length ? data : null;
    const result=ebayDetails(html,data);
    if (result && item.variant) {
      // The default displayed price can belong to a different variation.
      delete result.priceUSD;
      result.checkVariant=true;
    }
    return result;
  }
  return null;
}
