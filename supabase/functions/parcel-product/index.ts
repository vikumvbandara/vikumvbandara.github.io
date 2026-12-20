import {handle} from "./handler.mjs";

// This public browser key identifies our client. The edge handler validates it
// on each request and never uses privileged credentials or database access.
const clientKey = "sb_publishable_T9HtwlgZMLNgYWn1kxEEcQ_S4DbGjWz";
Deno.serve((request: Request) => handle(request,clientKey));
