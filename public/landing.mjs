const hero=document.querySelector('.rail-hero');
const slides=[...hero.querySelectorAll('.rail-story')];
const shots=[...hero.querySelectorAll('.rail-shot')];
const dots=[...hero.querySelectorAll('.rail-dot')];
const live=hero.querySelector('#railStories');
const card=hero.querySelector('.rail-card');
const counter=hero.querySelector('#railChapter');
const button=hero.querySelector('#railMotion');
const timer=hero.querySelector('.rail-timer i');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(pointer: fine)');
const duration=9200;
let selected=0,paused=false,pointer=false,focus=false,inView=true,elapsed=0,loop=0,recent=null;
let pos={x:0,y:0,tx:0,ty:0,cx:50,cy:50}, down=null;
function active(){return !paused&&!reduced.matches&&!document.hidden&&inView;}
function auto(){return active()&&!pointer&&!focus;}
function request(){if(!loop&&active())loop=requestAnimationFrame(frame);}
function setPose(){
 hero.style.setProperty('--par-x',pos.x.toFixed(3));
 hero.style.setProperty('--par-y',pos.y.toFixed(3));
 hero.style.setProperty('--mouse-x',pos.cx.toFixed(1)+'%');
 hero.style.setProperty('--mouse-y',pos.cy.toFixed(1)+'%');
}
function motion(){
 hero.dataset.motion=active()?'on':'off';
 hero.dataset.motionPaused=paused?'true':'false';
 button.dataset.t=paused||reduced.matches?'railPlay':'railPause';
 const lang=document.documentElement.lang;
 const labels={en:['Pause motion','Play motion'],ar:['وقّف الحركة','شغّل الحركة'],sk:['Pozastaviť pohyb','Zapnúť pohyb']};
 button.textContent=(labels[lang]||labels.en)[paused||reduced.matches?1:0];
 button.hidden=false;button.disabled=reduced.matches;
 if(!active()){
  if(loop)cancelAnimationFrame(loop);
  loop=0;recent=null;
  pos={x:0,y:0,tx:0,ty:0,cx:50,cy:50};setPose();
 }
 request();
}
function show(i,{manual=false,moveFocus=false}={}){
 selected=(i+dots.length)%dots.length;
 live.setAttribute('aria-live',manual?'polite':'off');
 slides.forEach((x,index)=>{x.hidden=index!==selected;});
 shots.forEach((x,index)=>x.classList.toggle('is-active',index===selected));
 dots.forEach((x,index)=>{x.setAttribute('aria-pressed',String(index===selected));x.classList.toggle('is-selected',index===selected);});
 hero.dataset.chapter=String(selected);card.dataset.chapter=String(selected);
 counter.textContent=String(selected+1).padStart(2,'0')+' / '+String(dots.length).padStart(2,'0');
 elapsed=0;timer.style.transform='scaleX(0)';
 if(moveFocus)dots[selected].focus();
}
function frame(now){
 loop=0;if(!active()){recent=null;return;}
 const diff=recent===null?0:Math.min(now-recent,70);recent=now;
 if(auto()){
  elapsed+=diff;
  if(elapsed>=duration)show(selected+1);
 }
 timer.style.transform='scaleX('+Math.min(1,elapsed/duration)+')';
 pos.x+=(pos.tx-pos.x)*.105;pos.y+=(pos.ty-pos.y)*.105;setPose();
 request();
}
function move(e){
 if(e.pointerType!=='mouse'||!fine.matches||!active())return;
 const b=hero.getBoundingClientRect();
 const x=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width));
 const y=Math.max(0,Math.min(1,(e.clientY-b.top)/b.height));
 pos.tx=x*2-1;pos.ty=y*2-1;pos.cx=x*100;pos.cy=y*100;
}
hero.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){pointer=true;hero.dataset.pointer='on';}});
hero.addEventListener('pointermove',move,{passive:true});
hero.addEventListener('pointerleave',()=>{pointer=false;hero.dataset.pointer='off';pos.tx=0;pos.ty=0;});
hero.addEventListener('focusin',()=>{focus=true;});
hero.addEventListener('focusout',e=>{if(!hero.contains(e.relatedTarget))focus=false;});
hero.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('button,a'))down={x:e.clientX,y:e.clientY,id:e.pointerId};});
hero.addEventListener('pointercancel',()=>{down=null;});
hero.addEventListener('pointerup',e=>{
 if(down?.id===e.pointerId){const dx=e.clientX-down.x,dy=e.clientY-down.y;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.3)show(selected+((dx<0)!==(document.documentElement.dir==='rtl')?1:-1),{manual:true});
 }
 down=null;
});
dots.forEach((dot,i)=>{
 dot.addEventListener('click',()=>show(i,{manual:true}));
 dot.addEventListener('keydown',e=>{
  const rtl=document.documentElement.dir==='rtl';
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(selected+((e.key==='ArrowRight')!==rtl?1:-1),{manual:true,moveFocus:true});}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();show(e.key==='Home'?0:dots.length-1,{manual:true,moveFocus:true});}
 });
});
button.addEventListener('click',()=>{paused=!paused;motion();});
document.addEventListener('visibilitychange',motion);reduced.addEventListener('change',motion);
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;motion();},{threshold:0.05});io.observe(hero);
 const dock=new IntersectionObserver(([entry])=>{entry.target.classList.toggle('journey-seen',entry.isIntersecting);},{threshold:.08});
 const planner=document.querySelector('#planner');if(planner)dock.observe(planner);
}
show(0);motion();
