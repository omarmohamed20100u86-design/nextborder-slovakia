import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
class El {
 constructor(){this.dataset={};this.h={};this.attr={};this.classes=new Set();this.style={setProperty:(k,v)=>this.style[k]=v};this.classList={toggle:(k,v)=>v?this.classes.add(k):this.classes.delete(k)};}
 addEventListener(k,v){this.h[k]=v;}
 setAttribute(k,v){this.attr[k]=v;}
 getBoundingClientRect(){return {left:20,top:10,width:400,height:400};}
 focus(){this.focused=true;}
 contains(){return false;}
}
const hero=new El(),slides=Array.from({length:3},()=>new El()),shots=Array.from({length:3},()=>new El()),dots=Array.from({length:3},()=>new El());
const els=Object.fromEntries(['#railStories','.rail-card','#railChapter','#railMotion','.rail-timer i'].map(x=>[x,new El()]));
hero.querySelector=k=>els[k]; hero.querySelectorAll=k=>({'.rail-story':slides,'.rail-shot':shots,'.rail-dot':dots})[k];
const motion={matches:false,addEventListener:(k,v)=>motion[k]=v};
const document={documentElement:{lang:'en',dir:'ltr'},querySelector:()=>hero,addEventListener(){},hidden:false};
let cb;let tickId=0;const now=t=>{const fn=cb;cb=null;if(fn)fn(t);};
runInNewContext(readFileSync('public/landing.mjs','utf8'),{document,window:{},matchMedia:x=>x.includes('fine')?{matches:true}:motion,requestAnimationFrame:f=>{cb=f;return ++tickId;},cancelAnimationFrame:()=>{cb=null;}});
assert.equal(hero.dataset.motion,'on');
assert.equal(els['#railChapter'].textContent,'01 / 03');
hero.h.pointerenter({pointerType:'mouse'});hero.h.pointermove({pointerType:'mouse',clientX:350,clientY:125});now(100);now(117);
assert(Number(hero.style['--par-x'])>0);assert.equal(hero.dataset.pointer,'on');
dots[2].h.click();assert.equal(hero.dataset.chapter,'2');assert.equal(shots[2].classes.has('is-active'),true);assert.equal(slides[2].hidden,false);
dots[2].h.keydown({key:'ArrowRight',preventDefault(){}});assert(dots[0].focused);assert.equal(hero.dataset.chapter,'0');
hero.h.pointerdown({pointerType:'touch',clientX:250,clientY:110,pointerId:1,target:{closest:()=>null}});
hero.h.pointerup({clientX:160,clientY:116,pointerId:1});
assert.equal(hero.dataset.chapter,'1');
els['#railMotion'].h.click();assert.equal(hero.dataset.motion,'off');assert.equal(hero.style['--par-x'],'0.000');assert.equal(cb,null);
els['#railMotion'].h.click();assert.equal(hero.dataset.motion,'on');hero.h.pointerleave();
for(let i=1;i<200;i++)now(i*50);assert.equal(hero.dataset.chapter,'2');
motion.matches=true;motion.change();assert.equal(hero.dataset.motion,'off');assert.equal(els['#railMotion'].disabled,true);
console.log('PASS: mouse parallax, 3 slides, keyboard, touch swipe, autoplay, pause, reduced-motion.');
