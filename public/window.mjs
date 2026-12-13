// A single scene and railway. The camera changes viewpoint; the geometry never changes.
export const clamp=v=>Math.max(0,Math.min(1,v));
const mix=(a,b,t)=>a+(b-a)*t, smooth=(a,b,p)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t);};
const sin=Math.sin,cos=Math.cos;
export const trackX=z=>8.2*sin((z-9)*.047)+3.4*sin(z*.091);
const grade=z=>.24*sin(z*.075);
const fract=x=>x-Math.floor(x);
const noise=(x,z)=>fract(sin(x*13.139+z*71.117)*32718.912);
function ground(x,z){
 const d=Math.abs(x-trackX(z)), blend=smooth(1.1,19,d);
 const peaks=7+7*sin(z*.07+x*.061)**2+12*cos(z*.034-x*.089)**4;
 return grade(z)+blend*(peaks*smooth(3,34,d)+1.8*sin(.22*x+.109*z)+1.1*cos(.38*x-.167*z));
}
export function camera(p,aspect=1.6){
 const glide=smooth(0,.67,p),lift=smooth(.27,1,p),z=mix(-5,38,glide);
 const px=mix(trackX(z),0,lift),py=mix(2.4,119,lift),pz=mix(z,60,lift);
 const aim=[mix(trackX(z+24),0,lift),mix(2.6,0,lift),mix(z+26,60.5,lift)];
 return {eye:[px,py,pz],aim,lift,zoom:mix(1.03* Math.min(1,aspect/1.25)+.12,.86*Math.max(1,aspect/1.4),lift)};
}
const normalize=v=>{const mag=Math.hypot(...v);return v.map(x=>x/mag);};
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function projection(c,w,h){
 const f=normalize(sub(c.aim,c.eye)), right=normalize(cross([0,1,0],f)), up=cross(f,right);
 const scale=h*c.zoom, oy=h*mix(.41,.5,c.lift);
 return v=>{const r=sub(v,c.eye),d=dot(r,f);return d>.85?[w*.53+dot(r,right)/d*scale,oy-dot(r,up)/d*scale,d]:null;};
}
const rail=(z,side=0,y=.095)=>[trackX(z)+side,grade(z)+y,z];
function landscape(){
 const world=[];
 for(let z=-12;z<161;z+=4)for(let j=-12;j<12;j++){
  const x=j*4,b=trackX(z),c=trackX(z+4);
  const A=[x+b,ground(x+b,z),z],B=[x+b+4,ground(x+b+4,z),z],C=[x+c+4,ground(x+c+4,z+4),z+4],D=[x+c,ground(x+c,z+4),z+4];
  world.push({v:[A,B,D],x,z,n:noise(x,z),h:A[1]},{v:[B,C,D],x,z,n:noise(x+2,z+2),h:C[1]});
 }
 return world;
}
const world=landscape();
const trees=Array.from({length:255},(_,i)=>{
 const z=-6+noise(i,4)*153, side=i%2?1:-1, x=trackX(z)+side*(3+noise(i,7)*38);
 return {x,y:ground(x,z),z,size:1.1+2.8*noise(i,9)};
});
function paint(ctx,w,h,p){
 const c=camera(p,w/h), project=projection(c,w,h), {lift}=c;
 const sky=ctx.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,lift>.75?'#0b232a':'#122d42');sky.addColorStop(.53,'#596e6e');sky.addColorStop(1,'#172f34');
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 const sun=ctx.createRadialGradient(w*.71,h*.21,1,w*.71,h*.21,w*.26);
 sun.addColorStop(0,'#ffe8ac');sun.addColorStop(.052,'#ffd496');sun.addColorStop(.068,'#e9bd7a88');sun.addColorStop(1,'#c88e6900');
 ctx.globalAlpha=1-lift;ctx.fillStyle=sun;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;
 function poly(q,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);for(let i=1;i<q.length;i++)ctx.lineTo(q[i][0],q[i][1]);ctx.closePath();ctx.fill();}
 function line(q,color,width){if(!q[0]||!q[1])return;ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);ctx.lineTo(q[1][0],q[1][1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
 const tiles=[];
 for(const t of world){const v=t.v.map(project);if(v.some(q=>!q))continue;
  if(v.every(q=>q[0]<-30)||v.every(q=>q[0]>w+30)||v.every(q=>q[1]<-30)||v.every(q=>q[1]>h+30))continue;
  tiles.push({t,v,d:(v[0][2]+v[1][2]+v[2][2])/3});}
 tiles.sort((a,b)=>b.d-a.d);
 for(const {t,v,d} of tiles){
  const fog=(1-lift)*clamp(d/178)**1.5,level=clamp((t.h-10)/16),wiggle=t.n*13;
  const r=mix(mix(25+wiggle,88,level),117,fog), g=mix(mix(60+wiggle,113,level),132,fog), b=mix(mix(61+wiggle,120,level),128,fog);
  const col='rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')';
  poly(v,col);
  if(lift>.4){ctx.globalAlpha=(lift-.4)*.27;line([v[1],v[2]],'#b2d5af',.7);ctx.globalAlpha=1;}
 }
 const woods=trees.map(t=>({t,b:project([t.x,t.y,t.z]),a:project([t.x,t.y+t.size,t.z])})).filter(o=>o.a&&o.b&&o.b[0]>-40&&o.b[0]<w+40&&o.b[1]>-30&&o.b[1]<h+35).sort((a,b)=>b.b[2]-a.b[2]);
 ctx.globalAlpha=1-lift*.79;
 for(const {a,b} of woods){const len=Math.max(1,b[1]-a[1]),r=Math.min(35,len*.31);poly([a,[b[0]-r,b[1]],[b[0]+r,b[1]]],'#142e32');poly([a,[b[0],b[1]],[b[0]+r,b[1]]],'#285351');}
 ctx.globalAlpha=1;
 const railCol=lift>.56?'#ffce83':'#e7c79a';
 for(let z=148;z>=-9;z-=1.15){
  const p0=project(rail(z,-1.05,.043)),p1=project(rail(z,1.05,.043)),p2=project(rail(z+1.15,1.05,.043)),p3=project(rail(z+1.15,-1.05,.043));
  if([p0,p1,p2,p3].every(Boolean))poly([p0,p1,p2,p3],'#243539');
  line([project(rail(z,-.9,.061)),project(rail(z,.9,.061))],'#836d58',mix(1.7,.5,lift));
  for(const s of [-.63,.63])line([project(rail(z,s)),project(rail(z+1.15,s))],railCol,mix(2.2,2.7,lift));
 }
 const carZ=mix(8,106,smooth(.1,.94,p)); const train=project(rail(carZ,0,.55));
 if(train&&lift>.2){
  const [x,y]=train;ctx.save();ctx.shadowBlur=20;ctx.shadowColor='#ffcf77';ctx.fillStyle='#ffe5b7';ctx.beginPath();ctx.arc(x,y,4+lift*2,0,Math.PI*2);ctx.fill();ctx.restore();
 }
 if(lift>.46){
  ctx.globalAlpha=smooth(.46,.87,lift);ctx.font='700 '+Math.max(13,Math.min(18,w*.027))+'px system-ui';ctx.textAlign='left';
  for(const [z,name] of [[12,'Košice'],[115,'Prešov']]){
   const q=project(rail(z,0,.18));if(!q)continue;const [x,y]=q,bw=ctx.measureText(name).width+20;
   const lx=Math.max(7,Math.min(w-bw-7,x+13));ctx.fillStyle='#0b282c';ctx.fillRect(lx,y-17,bw,29);
   ctx.fillStyle='#fff0c8';ctx.fillText(name,lx+10,y+3);ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
 }
}
export const storyProgress=(top,dock,total,stage)=>clamp((dock-top)/Math.max(1,total-stage));
const story=typeof document==='undefined'?null:document.querySelector('.window-story');
if(story){
 const hero=document.querySelector('.rail-hero'),sticky=story.querySelector('.window-sticky'),canvas=story.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
 const meter=story.querySelector('.window-altitude b');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),short=matchMedia('(max-height:600px)');
 if(ctx){
  let id=0,w=0,h=0,last=-1,inView=true,active=false;
  function render(){
   id=0;const enabled=!reduce.matches&&!short.matches&&hero?.dataset.motionPaused!=='true';
   if(active!==enabled||story.hasAttribute('data-enabled')!==enabled){active=enabled;story.toggleAttribute('data-enabled',enabled);}
   if(!inView)return;
   const geo=story.getBoundingClientRect(),dock=parseFloat(getComputedStyle(sticky).top)||0;
   const p=enabled?storyProgress(geo.top,dock,geo.height,sticky.offsetHeight):1;
   const bw=canvas.clientWidth,bh=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,1.5,1480/Math.max(1,bw));
   if(!bw||!bh)return;
   if(w!==bw||h!==bh){w=bw;h=bh;canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);last=-1;}
   if(Math.abs(p-last)<.001)return;last=p;
   const portal=smooth(.02,.43,p);
   story.style.setProperty('--portal',(1+1.1*portal).toFixed(3));story.style.setProperty('--frame-alpha',(1-portal).toFixed(3));story.style.setProperty('--lift',p.toFixed(3));
   meter.textContent=String(Math.round(p*99)).padStart(2,'0');story.dataset.progress=p.toFixed(3);
   paint(ctx,w,h,p);
  }
  const schedule=()=>{if(!id)id=requestAnimationFrame(render);};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
  reduce.addEventListener('change',schedule);short.addEventListener('change',schedule);
  if(hero)new MutationObserver(schedule).observe(hero,{attributeFilter:['data-motion-paused']});
  new ResizeObserver(schedule).observe(sticky);
  new IntersectionObserver(([e])=>{inView=e.isIntersecting;if(inView)schedule();},{rootMargin:'180px'}).observe(story);
  schedule();
 }
}
