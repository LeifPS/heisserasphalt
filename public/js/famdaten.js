// Gemeinsamer Besitz einer Familie als reine Daten. Server (src/familie.js) und Spiel (familie.js) rechnen mit denselben Funktionen.
// F={geld,autos:{Typ:1},tun:{Typ:Umbau},kap:{Typ:Zustand},haus:{id,nr}|null,hg:[Autos in der Garage],kasse,hat:{Möbel:1},deko:{Platz:Möbel},besitz:{Geschäft:1},firma:{Geschäft:{s,b}},story:Kapitel}
export const HP={wagen:2500,wohnung:12000,reihe:35000,loft:80000,strand:160000,villa:400000},ANTEIL=.7,MAXL=8;
export const leer=()=>({geld:0,autos:{},tun:{},kap:{},haus:null,hg:[],kasse:0,hat:{},deko:{},besitz:{},firma:{},story:0});
const KARTEN=['autos','tun','kap','hat','deko','besitz','firma'],J=JSON.stringify,kopie=o=>JSON.parse(J(o));
// Was hat sich von a nach b geändert? Zahlen als Unterschied, Karten je Eintrag (null = weg), damit zwei Leute gleichzeitig ändern können
export function diff(a,b){const d={};for(const k of['geld','kasse'])if(b[k]!=a[k])d[k]=b[k]-a[k];if(b.story>a.story)d.story=b.story;
  for(const k of KARTEN){const x={};for(const i in b[k])if(J(a[k][i])!==J(b[k][i]))x[i]=b[k][i];for(const i in a[k])if(!(i in b[k]))x[i]=null;if(Object.keys(x).length)d[k]=x}
  if(J(a.haus)!==J(b.haus))d.haus=b.haus;const p=b.hg.filter(k=>!a.hg.includes(k)),m=a.hg.filter(k=>!b.hg.includes(k));if(p.length||m.length)d.hg=[p,m];return kopie(d)}
export function anwenden(F,d){F=kopie(F);d=kopie(d||{});for(const k of['geld','kasse'])if(d[k])F[k]=Math.max(0,F[k]+d[k]);if(d.story>F.story)F.story=d.story;
  for(const k of KARTEN)for(const i in d[k]||{})if(d[k][i]===null)delete F[k][i];else F[k][i]=d[k][i];
  if('haus'in d)F.haus=d.haus;if(d.hg)F.hg=[...F.hg.filter(k=>!d.hg[1].includes(k)&&!d.hg[0].includes(k)),...d.hg[0]].slice(-6);return F}
// ---------- Prüfung: nur saubere Werte kommen in die Familie ----------
const SL=/^[a-zA-Z0-9]{1,20}$/,zahl=(v,a,b)=>typeof v=='number'&&v>=a&&v<=b,obj=o=>o&&typeof o=='object'&&!Array.isArray(o),g=(v,h)=>Math.min(h,Math.max(0,v|0));
const PR={autos:v=>v?1:undefined,hat:v=>v?1:undefined,besitz:v=>v?1:undefined,kap:v=>zahl(v,0,1)?v:undefined,deko:v=>typeof v=='string'&&SL.test(v)?v:undefined,
  tun:v=>{if(!obj(v))return;const t={};if(/^#[0-9a-f]{6}$/i.test(v.co))t.co=v.co;for(const[k,h]of[['m',3],['r',3],['p',3],['n',3],['s',3],['fe',5],['u',6]])if(v[k])t[k]=g(v[k],h);return t},
  firma:v=>obj(v)?{...(v.s?{s:g(v.s,3)}:{}),...(zahl(v.b,1,9e15)?{b:v.b}:{})}:undefined};
export function sauberD(d){const o={};if(!obj(d))return o;if(zahl(d.geld,-1e9,1e9))o.geld=Math.round(d.geld);if(zahl(d.kasse,-1e6,1e6))o.kasse=d.kasse;if(zahl(d.story,0,99))o.story=d.story|0;
  for(const k of KARTEN)if(obj(d[k])){const x={};for(const i of Object.keys(d[k]).slice(0,120)){if(!SL.test(i))continue;const v=d[k][i]===null?null:PR[k](d[k][i]);if(v!==undefined)x[i]=v}if(Object.keys(x).length)o[k]=x}
  if(d.haus===null)o.haus=null;else if(obj(d.haus)&&Object.hasOwn(HP,d.haus.id))o.haus={id:d.haus.id,nr:g(d.haus.nr,2)};
  if(Array.isArray(d.hg)&&d.hg.length==2&&d.hg.every(Array.isArray))o.hg=d.hg.map(L=>L.filter(k=>typeof k=='string'&&SL.test(k)).slice(0,12));return o}
// Vollständiger Besitz (beim Gründen und Beitreten)
export const sauberF=f=>anwenden(leer(),sauberD({...f,hg:[Array.isArray(f?.hg)?f.hg:[],[]]}));
