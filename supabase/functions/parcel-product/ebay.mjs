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

let cached;
async function appToken({id,secret},signal) {
  if (cached?.id===id && cached.until>Date.now()) return cached.token;
  const response=await fetch('https://api.ebay.com/identity/v1/oauth2/token',{
    method:'POST',signal,redirect:'error',
    headers:{Authorization:'Basic '+btoa(id+':'+secret),'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({grant_type:'client_credentials',scope:'https://api.ebay.com/oauth/api_scope'})
  });
  if (!response.ok) throw Error('eBay authorization failed');
  const {access_token:token,expires_in:ttl}=await response.json();
  if (!token) throw Error('Missing eBay authorization');
  cached={id,token,until:Date.now()+1000*(Number(ttl)-90)};
  return token;
}

export async function browseItem({id,variant},credentials,signal) {
  if(!credentials?.id || !credentials?.secret) return null;
  const token=await appToken(credentials,signal);
  const url=new URL('https://api.ebay.com/buy/browse/v1/item/get_item_by_legacy_id');
  url.searchParams.set('legacy_item_id',id);
  if(variant) url.searchParams.set('legacy_variation_id',variant);
  const response=await fetch(url,{signal,redirect:'error',headers:{
    Authorization:'Bearer '+token,Accept:'application/json','X-EBAY-C-MARKETPLACE-ID':'EBAY_US'
  }});
  if(response.status===401) cached=null;
  if(!response.ok) return null;
  const item=await response.json();
  if(typeof item.title!=='string'||!item.title.trim() || (item.legacyItemId && String(item.legacyItemId)!==id)) return null;
  if(item.itemEndDate && Date.parse(item.itemEndDate)<Date.now()) return null;
  const result={title:item.title.trim().slice(0,150)};
  if(item.estimatedAvailabilities?.length && item.estimatedAvailabilities.every(
    status=>status.estimatedAvailabilityStatus==='OUT_OF_STOCK')) return null;
  if(variant && item.itemId!=='v1|'+id+'|'+variant) return {...result,checkVariant:true};
  const price=Number(item.price?.value);
  if(item.price?.currency==='USD' && Number.isFinite(price) && price>0 && price<=1e7 &&
     item.buyingOptions?.includes('FIXED_PRICE')) result.priceUSD=price;
  return result;
}
