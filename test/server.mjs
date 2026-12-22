// Lokaler Testserver ohne Cloudflare: gleiche Raum-Klasse, WebSockets über das Paket "ws"
import {createRequire} from 'node:module';import {serve} from './serve.mjs';import {Raum,raumName} from '../src/raum.js';
const {WebSocketServer}=createRequire('/opt/npm-tools/node_modules/')('ws');
export async function start(port){const R=new Map(),w=new WebSocketServer({noServer:true});return serve('public',port,(q,s,h)=>{const u=new URL(q.url,'http://x'),n=raumName(u.pathname.split('/').pop());if(!n)return s.destroy();w.handleUpgrade(q,s,h,ws=>{let r=R.get(n);if(!r)R.set(n,r=new Raum(n));const id=r.rein(ws,u.searchParams.get('name'));if(!id)return;ws.on('message',d=>r.nachricht(id,d.toString()));ws.on('close',()=>r.raus(id))})})}
