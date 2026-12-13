export const addDays=(iso,d)=>{if(!validDate(iso)||!Number.isInteger(d))throw Error('Invalid date');const x=new Date(iso+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+d);return x.toISOString().slice(0,10);};
export function validDate(s){if(typeof s!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s;}
export const normal=s=>String(s??'').toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[’‘']/g,'').trim();
export function toMinutes(s){if(typeof s!=='string'||!/^\d\d:\d\d$/.test(s))return null;const [h,m]=s.split(':').map(Number);return h<24&&m<60?h*60+m:null;}
export const clock=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const attrs=[
 [['bratislava'],'culture lively'],[['kosice'],'culture lively'],[['trnava'],'culture quiet'],[['trencin'],'culture quiet'],[['zilina'],'culture lively'],[['poprad'],'nature culture'],[['strba','stary smokovec','tatranska lomnica'],'nature quiet'],[['liptovsky mikulas','ruzomberok'],'nature quiet'],[['banska bystrica'],'culture lively'],[['banska stiavnica'],'culture quiet'],[['nitra'],'culture quiet'],[['presov'],'culture lively'],[['martin'],'culture quiet'],[['piestany'],'quiet'],[['komarno'],'culture quiet'],[['vienna','wien'],'culture lively'],[['prague','praha'],'culture lively'],[['budapest'],'culture lively'],[['breclav'],'quiet'],[['brno'],'culture lively'],[['zvolen'],'culture quiet'],[['levice'],'quiet'],[['bardejov'],'culture quiet'],[['snina','stakcin','telgart','dobsinska'],'nature quiet']
];
function cityKey(x){const n=normal(x?.name);return [...attrs.flatMap(([keys])=>keys)].find(k=>n===k||n.startsWith(k+' ')||n.startsWith(k+'-'))||n;}
function nearby(a,b){
 if(a.country===b.country&&cityKey(a)===cityKey(b))return true;
 if([a.lat,a.lon,b.lat,b.lon].some(x=>!Number.isFinite(x)))return false;
 const k=Math.PI/180, y=(b.lat-a.lat)*k,z=(b.lon-a.lon)*k;
 return 12742*Math.asin(Math.min(1,Math.sqrt(Math.sin(y/2)**2+Math.cos(a.lat*k)*Math.cos(b.lat*k)*Math.sin(z/2)**2)))<12;
}
export function tags(stop){const n=normal(stop?.name);return (attrs.find(([names])=>names.some(s=>n.startsWith(s)))?.[1]||'').split(' ').filter(Boolean);}
function servicesFor(store,day){
 if(!validDate(day))return new Set();
 const dow=new Date(day+'T00:00:00Z').getUTCDay();
 return new Set(store.services.filter(s=>!(s.removed||[]).includes(day)&&((s.added||[]).includes(day)||(day>=s.start&&day<=s.end&&s.days.includes(dow)))).map(s=>s.id));
}
export function inCoverage(store,date){return validDate(date)&&date>=store.source.validFrom&&date<=store.source.validThrough;}
export function arriveAndDepart(store,origin,day){
 const out=new Map(), back=new Map();
 for(const serviceDay of [addDays(day,-1),day]) {
  const offset=serviceDay===day?0:-1440;
  const active=servicesFor(store,serviceDay);
  for(const trip of store.trips){
   if(!active.has(trip.service))continue;
   const calls=trip.calls;
   for(let idx=0;idx<calls.length;idx++){
    const home=calls[idx];
    if(home[0]!==origin)continue;
    const departure=home[2]+offset, arrivalHome=home[1]+offset;
    if(home[2]>=0&&home[3]!==1&&departure>=0&&departure<1440){
     for(let j=idx+1;j<calls.length;j++){
      const c=calls[j], at=c[1]+offset;
      if(c[0]===origin||c[4]===1||c[1]<0||at<=departure||at>=1440)continue;
      const list=out.get(c[0])||[];list.push({depart:departure,arrive:at,route:trip.routeName||trip.route});out.set(c[0],list);
     }
    }
    if(home[1]>=0&&home[4]!==1&&arrivalHome>=0&&arrivalHome<1440){
     for(let j=0;j<idx;j++){
      const c=calls[j], at=c[2]+offset;
      if(c[0]===origin||c[3]===1||c[2]<0||at<0||at>=arrivalHome)continue;
      const list=back.get(c[0])||[];list.push({depart:at,arrive:arrivalHome,route:trip.routeName||trip.route});back.set(c[0],list);
     }
    }
   }
  }
 }
 return {out,back};
}
export function budgetStatus({budget, fare, lodging, nights}){
 const complete=Number.isFinite(fare)&&(nights===0||Number.isFinite(lodging));
 const known=(Number.isFinite(fare)?fare:0)+(nights&&Number.isFinite(lodging)?nights*lodging:0);
 return {complete,known,over:Number.isFinite(budget)&&known>budget,remaining:complete&&Number.isFinite(budget)?Math.round((budget-known)*100)/100:null};
}
function planWith(store,p,cache=new Map()){
 const stops=new Map(store.stops.map(s=>[s.id,s])),home=stops.get(p.origin);
 if(!home||!validDate(p.date)||![0,1,2].includes(p.nights)||!Number.isFinite(p.outAfter)||!Number.isFinite(p.backBy)||!Number.isFinite(p.minStay))return {reason:'input',results:[]};
 const returnDate=addDays(p.date,p.nights);
 if(!inCoverage(store,p.date)||!inCoverage(store,returnDate))return {reason:'coverage',results:[]};
 const cost=budgetStatus(p);if(cost.over)return {reason:'over',results:[],cost};
 const idx=day=>{const key=p.origin+'@'+day;if(!cache.has(key))cache.set(key,arriveAndDepart(store,p.origin,day));return cache.get(key);};
 const o=idx(p.date),b=p.nights?idx(returnDate):o,picks=[], destination=normal(p.destination).slice(0,100);
 const counts={outbound:0,return:0,vibe:0,deadline:0,departure:0};

 for(const [id,legs] of o.out){
  const stop=stops.get(id),ret=b.back.get(id);if(!stop||!stop.country||nearby(home,stop))continue;
  const name=normal(stop.name);if(destination&&name!==destination&&![' ',',','-'].some(separator=>name.startsWith(destination+separator)))continue;
  if(p.scope==='domestic'&&stop.country!==home.country||p.scope==='abroad'&&stop.country===home.country)continue;
  counts.outbound++;if(!ret?.length)continue;
  counts.return++;
  const options=tags(stop);if(p.vibe&&!options.includes(p.vibe))continue;
  counts.vibe++;
  const good=ret.filter(x=>x.arrive<=p.backBy).sort((x,y)=>y.depart-x.depart||x.arrive-y.arrive);
  const back=good[0];if(!back)continue;
  counts.deadline++;if(!legs.some(x=>x.depart>=p.outAfter))continue;
  counts.departure++;
  const from=legs.filter(x=>x.depart>=p.outAfter&&back.depart+p.nights*1440-x.arrive>=p.minStay);
  if(!from.length)continue;
  const score=leg=>{const time=back.depart+p.nights*1440-leg.arrive,travel=leg.arrive-leg.depart+back.arrive-back.depart;return Math.min(time,660)*.46-travel*.55;};
  const outward=from.sort((x,y)=>score(y)-score(x)||x.arrive-y.arrive)[0];
  picks.push({stop,tags:options,outward,back,stay:back.depart+p.nights*1440-outward.arrive,score:score(outward)+(options.length?95:0),returnDate,cost});
 }
 const seen=new Set();
 const blocker=Object.keys(counts).find(k=>!counts[k])||'stay';
 return {reason:picks.length?'found':'empty',blocker:picks.length?null:blocker,results:picks.sort((x,y)=>y.score-x.score||x.stop.name.localeCompare(y.stop.name)).filter(x=>{const key=x.stop.country+':'+cityKey(x.stop);if(seen.has(key))return false;seen.add(key);return true;}).slice(0,16),cost,returnDate};
}
export function plan(store,p){return planWith(store,p);}
export function explainPlan(store,p){
 const cache=new Map(), run=changes=>planWith(store,{...p,...changes},cache);
 const result=run({});if(result.reason!=='empty')return result;
 const alternatives=[];
 const nearest=(key,bound,step)=>{
  const start=p[key], dir=Math.sign(bound-start), steps=Math.floor(Math.abs(bound-start)/step);
  if(!steps||!dir)return;
  const resultAt=i=>run({[key]:start+dir*i*step});
  if(resultAt(steps).reason!=='found')return;
  let lo=1,hi=steps;
  while(lo<hi){const mid=Math.floor((lo+hi)/2);if(resultAt(mid).reason==='found')hi=mid;else lo=mid+1;}
  const value=start+dir*lo*step;
  alternatives.push({key,value,trip:resultAt(lo).results[0]});
 };
 nearest('backBy',1439,1);nearest('outAfter',0,1);
 nearest('minStay',60,60); // UI accepts whole hours, at least one hour.
 if(p.vibe){const r=run({vibe:''});if(r.reason==='found')alternatives.push({key:'vibe',value:'',trip:r.results[0]});}
 const best=result.blocker==='deadline'?'backBy':result.blocker==='departure'?'outAfter':result.blocker==='stay'?'minStay':'vibe';
 alternatives.sort((a,b)=>Number(b.key===best)-Number(a.key===best));
 return {...result,alternatives};
}
const digits=s=>s.replace(/[٠-٩]/g,x=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(x))).replace(/[۰-۹]/g,x=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(x)));
const arabicStops=[['براتيسلافا','bratislava hl'],['براتيس','bratislava hl'],['كوشيتسه','kosice'],['زيلينا','zilina'],['بوبراد','poprad'],['ترنافا','trnava'],['نيترا','nitra'],['ترينتشين','trencin'],['بريشوف','presov']];
const days=[
 ['sunday','nedela','الأحد','الاحد'],['monday','pondelok','الإثنين','الاثنين'],['tuesday','utorok','الثلاثاء','التلات'],['wednesday','streda','الأربعاء','الاربعاء'],['thursday','stvrtok','الخميس'],['friday','piatok','الجمعة'],['saturday','sobota','السبت']
];
export function parseWords(raw,base,stops=[]){
 const s=normal(digits(String(raw||''))).slice(0,300), original=digits(String(raw||'')).normalize('NFC'), f={};
 const money=s.match(/(?:€\s*(\d+(?:[.,]\d{1,2})?)|(\d+(?:[.,]\d{1,2})?)\s*(?:€|eur\b|euros?\b|يورو))/iu);
 if(money){const n=Number((money[1]||money[2]).replace(',','.'));if(n>0&&n<=10000)f.budget=n;}
 if(/هاد[يئ]|quiet|tich|pokojn/i.test(s))f.vibe='quiet';
 else if(/صاخب|دوشة|lively|ziv|nightlife/i.test(s))f.vibe='lively';
 else if(/طبيع|جبال|nature|hike|turistik/i.test(s))f.vibe='nature';
 else if(/ثقاف|culture|museum|muzeum|متحف/i.test(s))f.vibe='culture';
 if(/outside|abroad|foreign|border|zahranic|برا البلد|بره البلد|خارج سلوفاكيا/i.test(s))f.scope='abroad';
 else if(/inside|domestic|within slovakia|na slovensku|جوه البلد|داخل سلوفاكيا/i.test(s))f.scope='domestic';
 if(/day trip|no overnight|jednodnov|من غير مبيت|يوم واحد/i.test(s))f.nights=0;
 else if(/two nights|2 nights|dve noci|ليلتين/i.test(s))f.nights=2;
 else if(/one night|1 night|overnight|jednu noc|ليلة واحدة|هبات|مبيت/i.test(s))f.nights=1;
 const d=s.match(/\b\d{4}-\d\d-\d\d\b/)?.[0];if(validDate(d))f.date=d;
 else if(validDate(base)){
  if(/tomorrow|zajtra|بكره|بكرة|غدا/i.test(s))f.date=addDays(base,1);
  else {
   const i=days.findIndex(d=>d.some(x=>s.includes(normal(x))));if(i>=0){const wd=new Date(base+'T00:00:00Z').getUTCDay();f.date=addDays(base,(i-wd+7)%7);}
  }
 }
 const timePhrase=/(?:back by|return by|before|navrat do|pred|أرجع قبل|ارجع قبل|قبل(?: الساعة)?)[^\d]{0,8}(\d{1,2})(?::([0-5]\d))?\s*(pm|am|مساء|بالليل|الصبح)?/iu;
 const tm=original.match(timePhrase)||s.match(timePhrase);
 if(tm){let hr=Number(tm[1]);const suffix=(tm[3]||'').toLowerCase(),min=Number(tm[2]||0);
  if(/pm|مساء|بالليل/.test(suffix)&&hr<12)hr+=12;else if(/am|الصبح/.test(suffix)&&hr===12)hr=0;
  if(hr<24&&(suffix||hr>=13||!!tm[2]&&tm[1].length===2))f.backBy=clock(hr*60+min);
 }
 const loc=arabicStops.find(([a])=>s.includes(a))?.[1];let found=loc?stops.find(x=>normal(x.name).startsWith(loc)):null;
 if(!found){const from=s.match(/(?:\bfrom\s+|\bz\s+|من\s+)([^,،.!]+?)(?=\s(?:to|on|this|depart|do|v piatok|الجمعة|السبت|يوم)\b|[,،.!]|$)/iu)?.[1];
 if(from){const n=normal(from);found=stops.filter(x=>x.country==='SK').find(x=>normal(x.name)===n)||stops.filter(x=>x.country==='SK').find(x=>normal(x.name).startsWith(n+' '));}
 }
 if(found)f.origin=found.name;
 return f;
}
