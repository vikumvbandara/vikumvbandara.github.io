// Reduce eBay search results and shared links to a single US listing.
// Keep the selected variation. Discard tracking and referral parameters.
export function listing(input) {
  let url;
  try {url=new URL(input);} catch {return null;}
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port) return null;
  if (!['www.ebay.com','ebay.com','m.ebay.com'].includes(url.hostname)) return null;
  const id=url.pathname.match(/^\/itm\/(?:[^/]+\/)?(\d{9,15})\/?$/i)?.[1] ||
    (/^\/itm\/?$/.test(url.pathname) && url.searchParams.get('item'));
  if (!/^\d{9,15}$/.test(id)) return null;
  const variation=url.searchParams.get('var');
  const variant=/^\d{9,15}$/.test(variation)?variation:'';
  return {id,variant,url:'https://www.ebay.com/itm/'+id+(variant?'?var='+variant:'')};
}

function decode(s) {
  return (s||'').replace(/&#(x[0-9a-f]+|\d+);/gi,(_,code)=>{
    const v=Number.parseInt(code.replace(/^x/i,''),/^x/i.test(code)?16:10);
    return v>0 && v<=0x10ffff ? String.fromCodePoint(v) : ' ';
  }).replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&nbsp;',' ').replaceAll('&amp;','&')
    .replace(/\s+/g,' ').trim().replace(/\s*\|\s*eBay\s*$/i,'').trim();
}
function field(html, name) {
  const at=html.search(new RegExp('(?:class|data-testid)=["\']'+name+'(?:["\' ])','i'));
  if(at<0) return '';
  const part=html.slice(at,at+1500).split(/<\/(?:div|h1)>/i)[0];
  return decode(('<div '+part).replace(/<[^>]+>/g,' '));
}
export function ebayDetails(html,data) {
  const result={};
  const title=decode(data.title)||field(html,'x-item-title__mainTitle');
  if (!title || /^(eBay|pardon our interruption|access denied|security measure|robot check|captcha|checking your browser|page not found|something went wrong|verify yourself|just a moment|verify you are human|error page)(?:$|[.:! -])/i.test(title)) return null;
  result.title=title.slice(0,150);
  const display=field(html,'x-price-primary');
  const quoted=display.match(/^(?:US\s*\$|USD\s*\$?)\s*([\d,]+(?:\.\d{1,2})?)(?![\d.])/i);
  const price=Number(quoted?.[1].replaceAll(',',''));
  if (/\bto\b|[-–—]\s*(?:US|\$)|(?:CAD|AUD|GBP|EUR|C |AU )\$?/i.test(display)) return result;
  if (Number.isFinite(price) && price>0 && price<=1e7) result.priceUSD=price;
  else if (data.priceUSD) result.priceUSD=data.priceUSD;
  // eBay item specifics often describe the product itself, not a packed box.
  if (data.weightKg && /"shippingWeight"\s*:/i.test(html)) result.weightKg=data.weightKg;
  return result;
}
