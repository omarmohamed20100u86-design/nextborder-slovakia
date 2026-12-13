import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {phase,storyProgress} from './public/window.mjs';
assert.equal(phase(0).scene,1);
assert.equal(phase(0).map,0);
assert.equal(phase(0).draw,0);
assert.equal(phase(1).map,1);
assert.equal(phase(1).scene,0);
assert.equal(phase(1).draw,1);
assert(phase(.45).map>0&&phase(.45).map<1);
for(let p=0;p<1;p+=.01)assert(phase(p).map<=phase(p+.01).map);
assert.equal(storyProgress(230,80,960,500),0);
assert.equal(storyProgress(-150,80,960,500),.5);
assert.equal(storyProgress(-620,80,960,500),1);
const html=readFileSync('public/index.html','utf8'),app=readFileSync('public/app.mjs','utf8');
for(const key of ['windowKicker','windowTitle','windowCopy','windowExample']){assert(html.includes('data-t="'+key+'"'));assert(app.includes(key+':['));}
assert(html.indexOf('href="#planner" data-t="nav">Plan a trip</a>',html.indexOf('id="window-to-map"'))<html.indexOf('id="planner"'));
console.log('PASS: window-to-map interpolation, scroll clamping, trilingual text, planner link');
