// Cloudflare Worker: liefert die Seite aus und leitet /ws/<raum> an das Durable Object dieses Raums.
import {DurableObject} from 'cloudflare:workers';
import {Raum,raumName} from './raum.js';
import {freiAntwort} from './frei.js';
import {rang} from './rang.js';
import {familie,eingang} from './familie.js';

export class Stadt extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.raum=null;
    // Nach dem Schlaf (Hibernation) Verbindungen wieder einsortieren
    for(const ws of ctx.getWebSockets()){const a=ws.deserializeAttachment();if(!a)continue;this.raum??=new Raum(a.raum);this.raum.rein(ws,a.name,a.id)}
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"p"}','{"t":"p"}'))}
  async fetch(req){const u=new URL(req.url),name=u.pathname.split('/').pop();if(u.pathname=='/api/rang')return this.ctx.blockConcurrencyWhile(()=>rang(this.ctx.storage,req));
    if(u.pathname=='/api/familie'){const m=await req.json();return this.ctx.blockConcurrencyWhile(()=>familie(this.ctx.storage,m,this.da??={}))}this.raum??=new Raum(name);
    if(req.headers.get('Upgrade')!=='websocket')return Response.json({spieler:this.raum.anzahl});
    const[client,server]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(server);
    const id=this.raum.rein(server,u.searchParams.get('name'));if(id)server.serializeAttachment({id,raum:name,name:this.raum.leute.get(id).name});
    return new Response(null,{status:101,webSocket:client})}
  webSocketMessage(ws,msg){const a=ws.deserializeAttachment();if(a)this.raum?.nachricht(a.id,msg)}
  webSocketClose(ws){this.ende(ws)}
  webSocketError(ws){this.ende(ws)}
  ende(ws){const a=ws.deserializeAttachment();if(a)this.raum?.raus(a.id,ws);try{ws.close()}catch{}}
}
export default{
  async fetch(req,env){const u=new URL(req.url),m=u.pathname.match(/^\/ws\/([^/]+)$/);
    if(m){let r=null;try{r=raumName(decodeURIComponent(m[1]))}catch{}if(!r)return new Response('Ungültiger Raum',{status:400});
      const o=req.headers.get('Origin');let h=u.host;try{if(o)h=new URL(o).host}catch{h=''}if(h!==u.host)return new Response('Verboten',{status:403});
      return env.STADT.get(env.STADT.idFromName(r)).fetch(req)}
    if(u.pathname=='/api/familie'){let h='';try{h=new URL(req.headers.get('Origin')).host}catch{}if(h!==u.host)return new Response('Verboten',{status:403});return eingang(req,(c,m)=>env.STADT.get(env.STADT.idFromName('~fam-'+c)).fetch('https://familie/api/familie',{method:'POST',body:JSON.stringify(m)}))}
    if(u.pathname=='/api/rang'){if(req.method=='POST'){let h='';try{h=new URL(req.headers.get('Origin')).host}catch{}if(h!==u.host)return new Response('Verboten',{status:403})}return env.STADT.get(env.STADT.idFromName('~rang')).fetch(req)}
    if(u.pathname=='/api/frei')return freiAntwort(req);
    return env.ASSETS.fetch(req)}
};
