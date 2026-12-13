import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {plan,explainPlan,inCoverage,parseWords,budgetStatus,addDays} from './public/engine.mjs';
const f={source:{validFrom:'2026-12-13',validThrough:'2027-12-11'},stops:[{id:'k',name:'Košice',country:'SK'},{id:'p',name:'Poprad',country:'SK'},{id:'v',name:'Wien',country:'AT'}],services:[{id:'day',start:'2026-12-13',end:'2027-12-11',days:[0,1,2,3,4,5,6],added:[],removed:['2026-12-15']},{id:'extra',start:'2026-12-15',end:'2026-12-15',days:[],added:['2026-12-15'],removed:[]}],trips:[
 {service:'day',route:'Train 1',calls:[['k',480,480],['p',600,601],['v',721,721]]},{service:'day',route:'Train 2',calls:[['v',990,990],['p',1140,1142],['k',1250,1250]]},
 {service:'day',route:'Train 3',calls:[['p',1300,1300],['k',1430,1430]]},{service:'extra',route:'Extra',calls:[['k',480,480],['p',600,600]]}]};
const p={origin:'k',date:'2026-12-13',scope:'domestic',nights:0,outAfter:480,backBy:1260,minStay:150,budget:40,lodging:null,fare:null,vibe:''};
assert.equal(plan(f,p).results.length,1);assert.equal(plan(f,p).results[0].back.arrive,1250);assert.equal(plan(f,{...p,scope:'abroad'}).results[0].stop.country,'AT');assert.equal(plan(f,{...p,backBy:1200}).reason,'empty');assert.equal(plan(f,{...p,nights:1,fare:30,lodging:29}).reason,'over');assert.equal(plan(f,{...p,date:'2026-12-12'}).reason,'coverage');assert.equal(plan(f,{...p,date:'2026-12-15'}).reason,'empty');assert.equal(budgetStatus({nights:1,fare:20,lodging:10,budget:40}).remaining,10);
const miss=explainPlan(f,{...p,destination:'Poprad',backBy:1200});
assert.equal(miss.blocker,'deadline');
const suggestion=miss.alternatives.find(x=>x.key==='backBy');
assert.equal(suggestion.value,1250);
assert.equal(suggestion.trip.stop.name,'Poprad');
assert.equal(plan(f,{...p,destination:'Poprad',backBy:1249}).reason,'empty');
assert.equal(plan(f,{...p,destination:'Poprad',backBy:suggestion.value}).reason,'found');
assert.equal(explainPlan(f,{...p,destination:'Unknown'}).blocker,'outbound');
assert.equal(explainPlan(f,{...p,date:'2026-12-15'}).blocker,'return');
assert.equal(explainPlan(f,{...p,outAfter:600}).alternatives[0].value,480);
assert.equal(explainPlan(f,{...p,minStay:600}).alternatives[0].value,540);
assert(!explainPlan(f,{...p,fare:50,backBy:0}).alternatives);
assert.equal(parseWords('مكان هادي السبت ومعايا ٤٠ يورو وعايز أرجع قبل ٨ مساء',p.date,f.stops).backBy,'20:00');
assert.equal(parseWords('day trip, no overnight',p.date,f.stops).nights,0);assert.equal(parseWords('From Košice on Friday, quiet, €40',p.date,f.stops).origin,'Košice');
const name='public/timetable.json.gz';
if(existsSync(name)){const d=JSON.parse(gunzipSync(readFileSync(name)));assert(inCoverage(d,d.source.validFrom));const starts=d.stops.filter(s=>s.country==='SK');assert(starts.length>=100);
 for(const n of ['bratislava hl','kosice','zilina','poprad-tatry']){const stop=starts.find(s=>s.name.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').startsWith(n));assert(stop,n);const result=plan(d,{...p,origin:stop.id,date:d.source.validFrom,outAfter:420,backBy:1320,vibe:''});console.log(stop.name+': '+result.results.length+' options on '+d.source.validFrom+'; top '+(result.results[0]?.stop.name||'none'));assert(result.results.length>0);}
 console.log(starts.length+' Slovak stations, '+d.trips.length+' trips, coverage '+d.source.validFrom+' – '+d.source.validThrough);
}
console.log('PASS: return constraint, in-/out-country routing, optional-night budget, exceptions, coverage, text-filter fallback.');
