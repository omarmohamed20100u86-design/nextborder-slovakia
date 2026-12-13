export const clamp=(v)=>Math.min(1,Math.max(0,v));
export const phase=(p)=>{
 const t=clamp((p-.12)/.7), blend=t*t*(3-2*t);
 return {scene:1-blend,map:blend,shift:-9*p,radius:52-36*p,scale:.9+.1*p,draw:clamp((p-.25)/.7)};
};
export function storyProgress(sectionTop,stickyTop,sectionHeight,stickyHeight) {
 return clamp((stickyTop-sectionTop)/Math.max(1,sectionHeight-stickyHeight));
}
const story=typeof document==='undefined'?null:document.querySelector('.window-story');
if(story){
 const hero=document.querySelector('.rail-hero'), sticky=story.querySelector('.window-sticky');
 const route=story.querySelector('.window-track-flow'), train=story.querySelector('.window-map-train');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'), short=matchMedia('(max-height:620px)');
 const len=route.getTotalLength();
 let pending=0;
 function paint(){
  pending=0;
  const active=!reduce.matches&&!short.matches&&hero?.dataset.motionPaused!=='true';
  story.toggleAttribute('data-enabled',active);
  const b=story.getBoundingClientRect(), top=parseFloat(getComputedStyle(sticky).top)||0;
  const p=active?storyProgress(b.top,top,b.height,sticky.offsetHeight):1;
  const v=phase(p), style=story.style, xy=route.getPointAtLength(v.draw*len);
  style.setProperty('--scene',v.scene.toFixed(3));style.setProperty('--map',v.map.toFixed(3));
  style.setProperty('--land-x',v.shift.toFixed(2)+'%');style.setProperty('--window-radius',v.radius.toFixed(1)+'px');
  style.setProperty('--window-scale',v.scale.toFixed(3));style.setProperty('--path-gap',(100-100*v.draw).toFixed(2));
  train.setAttribute('cx',xy.x);train.setAttribute('cy',xy.y);
 }
 const schedule=()=>{if(!pending)pending=requestAnimationFrame(paint);};
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
 reduce.addEventListener('change',schedule);short.addEventListener('change',schedule);
 if(hero)new MutationObserver(schedule).observe(hero,{attributeFilter:['data-motion-paused']});
 new ResizeObserver(schedule).observe(sticky);
 schedule();
}
