const NS='http://www.w3.org/2000/svg';
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const main=document.querySelector('main.shell');
const hero=document.querySelector('.rail-hero');
if(main&&hero){
 const box=document.createElement('div');
 box.className='journey';
 box.setAttribute('aria-hidden','true');
 const make=(name,attributes={})=>{
  const node=document.createElementNS(NS,name);
  for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);
  return node;
 };
 const svg=make('svg',{focusable:'false'});
 box.append(svg);
 document.body.prepend(box);
 let length=0, route, train, stations=[], pageHeight=0, frame=0, dirty=true;
 const milestones=['.rail-hero','.what h2','#planner .search h2','#planner .results h2','#sources h2'];
 const build=()=>{
  const root=document.documentElement, width=root.clientWidth, shell=main.getBoundingClientRect();
  // Measure the actual content, not the decoration, so the SVG never extends scroll height.
  pageHeight=Math.max(innerHeight,Math.ceil(document.body.getBoundingClientRect().bottom+scrollY));
  const rtl=root.dir==='rtl';
  const edge=rtl?width-shell.right:shell.left;
  const gap=Math.max(14,edge);
  const x=(i)=>{const n=Math.max(8,Math.min(gap-8,gap*(i%2?.55:.35)));return rtl?width-n:n;};
  box.dataset.labels=edge>=180?'on':'off';
  box.style.height=pageHeight+'px';
  svg.setAttribute('viewBox',`0 0 ${width} ${pageHeight}`);
  const points=milestones.map((sel,index)=>{
   const node=document.querySelector(sel); if(!node)return null;
   const rect=node.getBoundingClientRect();
   return {x:x(index),y:Math.round(rect.top+scrollY+(index===0?40:14)),label:index===0?'Next Border':node.textContent.trim()};
  }).filter(Boolean).sort((a,b)=>a.y-b.y);
  const start={x:x(0),y:Math.max(0,points[0].y-40)}, end={x:x(0),y:Math.max(points.at(-1).y+16,pageHeight-35)};
  let d=`M${start.x},${start.y}`, prev=start;
  for(const point of [...points,end]){
   const midpoint=(prev.y+point.y)/2;
   d+=` C${prev.x},${midpoint} ${point.x},${midpoint} ${point.x},${point.y}`;
   prev=point;
  }
  const defs=make('defs'), gradient=make('linearGradient',{id:'journey-gradient',x1:0,y1:0,x2:0,y2:1});
  gradient.append(make('stop',{offset:'0%','stop-color':'#1d8a6a'}),make('stop',{offset:'100%','stop-color':'#ffb454'}));
  defs.append(gradient);
  route=make('path',{d,class:'j-run'});
  svg.replaceChildren(defs,make('path',{d,class:'j-base'}),route);
  length=route.getTotalLength();
  route.style.strokeDasharray=length;
  stations=points.map(p=>{
   const node=make('g',{class:'j-st'}), label=make('text',{x:p.x+(rtl?-13:13),y:p.y+4,'text-anchor':rtl?'end':'start'});
   label.textContent=p.label.length>19?p.label.slice(0,18)+'…':p.label;
   node.append(make('circle',{cx:p.x,cy:p.y,r:7}),label);svg.append(node);
   return {node,y:p.y};
  });
  train=make('circle',{r:7,class:'j-train'});svg.append(train);
 };
 const paint=()=>{
  if(!route)return;
  const isStatic=motionPreference.matches||hero.dataset.motionPaused==='true';
  const progress=isStatic?1:Math.min(1,Math.max(0,scrollY/Math.max(1,pageHeight-innerHeight)));
  const offset=length*progress;
  route.style.strokeDashoffset=length-offset;
  const p=route.getPointAtLength(offset);
  train.setAttribute('cx',p.x);train.setAttribute('cy',p.y);
  train.style.visibility=isStatic?'hidden':'';
  stations.forEach(st=>st.node.classList.toggle('on',p.y>=st.y-3));
 };
 const schedule=(rebuild=false)=>{
  dirty||=rebuild;
  if(frame)return;
  frame=requestAnimationFrame(()=>{frame=0;if(dirty){dirty=false;build();}paint();});
 };
 addEventListener('scroll',()=>schedule(),{passive:true});
 addEventListener('resize',()=>schedule(true));
 addEventListener('load',()=>schedule(true));
 motionPreference.addEventListener('change',()=>schedule());
 new ResizeObserver(()=>schedule(true)).observe(main);
 new MutationObserver(()=>schedule()).observe(hero,{attributeFilter:['data-motion-paused']});
 new MutationObserver(()=>schedule(true)).observe(document.documentElement,{attributeFilter:['dir','lang']});
 schedule(true);
}
