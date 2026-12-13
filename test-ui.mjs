import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import * as engine from './public/engine.mjs';
class E{
 constructor(t){this.tagName=t;this.children=[];this.h={};this.attr={};this.dataset={};this.value='';this.textContent='';}
 append(x){this.children.push(x);}
 replaceChildren(){this.children=[];}
 setAttribute(k,v){this.attr[k]=v;}
 addEventListener(k,v){this.h[k]=v;}
 reportValidity(){return true;}
 scrollIntoView(){}
 focus(){}
}
const ids=['language','words','coverage','sourceInfo','resultStatus','results','clockCard','clockRoute','catchResult','tripForm','origin','stations','destination','destinationStations','alternatives','alternativeOptions','date','scope','nights','vibe','outAfter','backBy','dwell','budget','fare','lodging','decode','when','walk'];
const el=Object.fromEntries(ids.map(id=>['#'+id,new E(id)]));el['#tripForm button[type=submit]']=new E('submit');
for(const [i,v] of Object.entries({scope:'domestic',nights:'0',outAfter:'07:30',backBy:'21:00',dwell:'3',when:'17:00',walk:'20'}))el['#'+i].value=v;
const document={documentElement:{},querySelector:s=>el[s],querySelectorAll:()=>[],createElement:t=>new E(t)};
const bytes=fs.readFileSync('public/timetable.json.gz');
const c={document,localStorage:{getItem:()=>null,setItem(){}},...engine,Response,Blob,Uint8Array,DecompressionStream,TextDecoder,URLSearchParams,Intl,AbortSignal,fetch:async url=>url.includes('timetable')?new Response(bytes):new Response(JSON.stringify({min:-1,max:2,rain:35}))};
vm.createContext(c);vm.runInContext(fs.readFileSync('public/app.mjs','utf8').replace(/^import[^\n]+\n/,''),c);
for(let i=0;i<60&&el['#tripForm button[type=submit]'].disabled;i++)await new Promise(r=>setTimeout(r,12));
assert.equal(el['#stations'].children.length,706);assert.equal(el['#tripForm button[type=submit]'].disabled,false);
const submit=()=>el['#tripForm'].h.submit({preventDefault(){}});
el['#date'].value='2026-12-13';submit();assert(el['#results'].children.length>0);
const card=el['#results'].children[0], acts=card.children.find(x=>x.attr.class==='actions');acts.children[0].h.click();
assert.equal(el['#clockCard'].hidden,false);assert.match(el['#catchResult'].textContent,/buffer/);
el['#scope'].value='abroad';submit();assert(el['#results'].children.some(r=>r.children[0].children[1].textContent==='Austria'));
el['#language'].value='ar';el['#language'].h.change();assert.equal(document.documentElement.dir,'rtl');assert.match(el['#resultStatus'].textContent,/مطابقة/);
el['#language'].value='en';el['#language'].h.change();
el['#origin'].value='Košice';el['#destination'].value='Prešov';el['#scope'].value='domestic';el['#date'].value='2026-12-14';
el['#backBy'].value='10:00';el['#tripForm'].requestSubmit=submit;submit();
assert.equal(el['#results'].children.length,0);
assert.equal(el['#alternatives'].hidden,false);
const alt=el['#alternativeOptions'].children[0];
assert.match(alt.children[0].textContent,/Get back by/);
alt.children[2].h.click();
assert.equal(el['#alternatives'].hidden,true);
assert(el['#results'].children.some(x=>x.children[0].children[0].children[0].textContent.startsWith('Prešov')));
console.log('PASS: browser-like UI loading compressed timetable, 706 stations, domestic/cross-border routes, countdown, Arabic RTL.');
