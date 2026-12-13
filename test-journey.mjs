import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

class Element {
 constructor(y=0){this.y=y;this.children=[];this.dataset={};this.style={};this.attrs={};
  this.active=false;this.classList={toggle:(_,value)=>{this.active=value;}};
  this.textContent='A station';}
 getBoundingClientRect(){return {left:160,right:1040,top:this.y-ctx.scrollY,bottom:this.y-ctx.scrollY};}
 append(...nodes){this.children.push(...nodes);}
 prepend(node){this.children.unshift(node);}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(key,value){this.attrs[key]=value;}
 getTotalLength(){return 1000;}
 getPointAtLength(offset){return {x:ctx.document.documentElement.dir==='rtl'?1100:100,y:offset*2};}
}
const handlers={}, media={matches:false,addEventListener:(event,handler)=>handlers.media=handler}, observers=[];
const root=new Element(), hero=new Element(80), main=new Element(80), body=new Element(2000);
root.clientWidth=1200;root.dir='ltr';hero.dataset.motion='on';
const locs={'main.shell':main,'.rail-hero':hero,'.what h2':new Element(500),'#planner .search h2':new Element(650),'#planner .results h2':new Element(900),'#sources h2':new Element(1780)};
let frame;
const ctx={document:{body,documentElement:root,querySelector:s=>locs[s],createElement:()=>new Element(),createElementNS:()=>new Element()},innerHeight:800,scrollY:0,matchMedia:()=>media,
 requestAnimationFrame:fn=>{frame=fn;return 1;},addEventListener:(event,handler)=>handlers[event]=handler,
 ResizeObserver:class {observe(){}}, MutationObserver:class{constructor(fn){observers.push(fn);}observe(){}}};
function tick(){const fn=frame;frame=null;fn();}
runInNewContext(readFileSync('public/journey.mjs','utf8'),ctx);
tick();
const svg=body.children[0].children[0], route=()=>svg.children[2], train=()=>svg.children.at(-1), stops=()=>svg.children.slice(3,-1);
assert.equal(stops().length,5);
assert.equal(route().style.strokeDashoffset,1000);
ctx.scrollY=600;handlers.scroll();tick();assert.equal(route().style.strokeDashoffset,500);
ctx.scrollY=1200;handlers.scroll();tick();assert.equal(route().style.strokeDashoffset,0);assert(stops().every(s=>s.active));
ctx.scrollY=0;hero.dataset.motionPaused='true';observers[0]();tick();
assert.equal(train().style.visibility,'hidden');assert.equal(route().style.strokeDashoffset,0);
hero.dataset.motionPaused='false';media.matches=true;handlers.media();tick();assert.equal(train().style.visibility,'hidden');
media.matches=false;root.dir='rtl';observers[1]();tick();
assert.match(route().attrs.d,/^M11/);assert.equal(train().style.visibility,'');
assert.equal(route().style.strokeDashoffset,1000);
console.log('PASS: five stations, scroll progress, pause, reduced motion, RTL');
