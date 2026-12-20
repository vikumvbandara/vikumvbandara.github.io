import {readProduct} from "./product.mjs";
import {listing} from "./ebay.mjs";

const site='https://vikumvbandara.github.io';
const cache=new Map();
const counts=new Map();

// Bound the amount of untrusted HTML held in memory. Product tags are typically
// in the head. Don't parse the full body of a large marketplace listing.
async function prefix(response,limit) {
  const reader=response.body?.getReader();
  if (!reader) return '';
  const decoder=new TextDecoder();
  let remaining=limit, html='';
  try {
    while(remaining>0){
      const {value,done}=await reader.read();
      if(done) break;
      html+=decoder.decode(value.subarray(0,remaining),{stream:true});
      remaining-=value.length;
    }
  } finally {if(remaining<=0) reader.cancel().catch(()=>{});}
  return html+decoder.decode();
}
function limited(request) {
  const now=Date.now();
  const key=(request.headers.get('x-forwarded-for')||'unknown').split(',')[0].slice(0,60);
  if(counts.size>1500) counts.clear();
  const rate=counts.get(key);
  if (!rate || rate.until < now) {
    counts.set(key,{until:now+60000,count:1});
    return false;
  }
  return ++rate.count>20;
}
export async function handle(req,publicKey,credentials={}) {
  const origin=req.headers.get('origin');
  const headers={'Access-Control-Allow-Origin':site,'Access-Control-Allow-Methods':'GET, OPTIONS',
    'Access-Control-Allow-Headers':'authorization, apikey, content-type',
    'Access-Control-Max-Age':'7200','Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'};
  const send=(data,status=200)=>Response.json(data,{status,headers});
  if (origin !== site) return send({error:'origin'},403);
  if (req.method==='OPTIONS') return new Response(null,{headers,status:204});
  if (!publicKey || req.headers.get('apikey')!==publicKey) return send({error:'invalid_key'},401);
  if (req.method!=='GET') return send({error:'method'},405);
  const input=new URL(req.url).searchParams.get('url');
  if (!input || input.length>2048) return send({error:'invalid_link'},400);
  const item=listing(input);
  const url=item?.url || input;
  const hit=cache.get(url);
  if(hit && hit.until>Date.now()) return send(hit.data);
  if(limited(req)) return send({error:'rate_limit'},429);
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),6800);
  try{
    if (item && (!credentials.id || !credentials.secret)) {
      return send({manual:true,reason:'ebay_not_connected'});
    }
    const data=await readProduct(url,controller.signal,prefix,credentials);
    if (!data) return send({error:'listing_unavailable'},422);
    if (item){
      if(cache.size>=200) cache.delete(cache.keys().next().value);
      cache.set(url,{data,until:Date.now()+90000});
    }
    return send(data);
  }catch{
    return send({error:'lookup_failed'},controller.signal.aborted?504:502);
  }finally{clearTimeout(timeout);}
}
