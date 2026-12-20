import {handle} from "./handler.mjs";

// This public browser key identifies our client. The edge handler validates it
// on each request. eBay credentials are available only to the server.
const clientKey = "sb_publishable_T9HtwlgZMLNgYWn1kxEEcQ_S4DbGjWz";
Deno.serve((request: Request) => handle(request,clientKey,{
  id:Deno.env.get('EBAY_CLIENT_ID'),
  secret:Deno.env.get('EBAY_CLIENT_SECRET')
}));
