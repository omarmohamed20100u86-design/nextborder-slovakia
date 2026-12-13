'use strict';
function numeric(v,max){if(typeof v!=='string'||!/^[-+]?\d+(?:\.\d+)?$/.test(v))return null;const n=Number(v);return Number.isFinite(n)&&Math.abs(n)<=max?Number(n.toFixed(3)):null;}
module.exports=async function(req,res){
 if(req.method!=='GET')return res.status(405).json({error:'Method not allowed'});
 const {lat,lon,date}=req.query||{}, a=numeric(lat,90),b=numeric(lon,180);
 if(a===null||b===null||typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date))return res.status(400).json({error:'Invalid input'});
 const d=new Date(date+'T12:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==date)return res.status(400).json({error:'Invalid date'});
 const now=new Date();now.setUTCHours(0,0,0,0);if(+d<+now-86400000||+d>+now+15*86400000)return res.status(422).json({error:'Outside forecast window'});
 const q=new URLSearchParams({latitude:a,longitude:b,timezone:'auto',daily:'temperature_2m_min,temperature_2m_max,precipitation_probability_max',start_date:date,end_date:date});
 try{const r=await fetch('https://api.open-meteo.com/v1/forecast?'+q,{signal:AbortSignal.timeout(8000)});if(!r.ok)return res.status(502).json({error:'Forecast unavailable'});
 const h=(await r.json()).daily||{};const temps=[h.temperature_2m_min?.[0],h.temperature_2m_max?.[0]];
 if(!temps.every(Number.isFinite))return res.status(502).json({error:'Forecast unavailable'});
 res.setHeader('Cache-Control','public, s-maxage=2700, stale-while-revalidate=1800');
 return res.status(200).json({min:temps[0],max:temps[1],rain:Number.isFinite(h.precipitation_probability_max?.[0])?h.precipitation_probability_max[0]:null});
 }catch{return res.status(502).json({error:'Forecast unavailable'});}
};
