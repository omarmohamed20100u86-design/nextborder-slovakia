import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {camera,trackX,projection,storyProgress} from './public/window.mjs';
assert.equal(storyProgress(230,80,960,500),0);
assert.equal(storyProgress(-150,80,960,500),.5);
assert.equal(storyProgress(-620,80,960,500),1);
assert(camera(0).eye[1]<3);
assert(camera(1).eye[1]>100);
assert(camera(1).aim[2]-camera(1).eye[2]<1);
for(const [w,h] of [[1280,720],[360,520]])for(let i=0;i<=50;i++){
 const c=camera(i/50,w/h),project=projection(c,w,h), center=project(c.aim);
 assert(center.every(Number.isFinite));
 for(const z of [12,115]){const q=project([trackX(z),0,z]);assert(!q||q.every(Number.isFinite));}
}
const top=projection(camera(1),1280,720);
const a=top([trackX(12),0,12]),b=top([trackX(115),0,115]);
assert(a[1]>b[1]&&b[1]>=0&&a[1]<720);
const html=readFileSync('public/index.html','utf8');
assert(html.includes('class="window-world"'));assert(!html.includes('class="window-map"'));
console.log('PASS: one track, continuous perspective to aerial view, safe projection, responsive dimensions and markup');
