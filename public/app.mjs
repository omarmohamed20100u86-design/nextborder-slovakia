import {addDays,validDate,normal,toMinutes,clock,explainPlan,parseWords} from './engine.mjs?v=4';
const $=s=>document.querySelector(s);
const messages={
skip:['Skip to planner','Preskočiť na plánovač','انتقل للمخطط'],nav:['Plan a trip','Naplánovať cestu','خطّط لرحلة'],sources:['Sources','Zdroje','المصادر'],kicker:['SLOVAKIA FIRST / RAIL TRIP PLANNER','SLOVENSKO / ŽELEZNIČNÝ PLÁNOVAČ','سلوفاكيا / مخطط رحلات القطار'],headline:['Go somewhere. Get home on time.','Vyrazte na cestu. Vráťte sa načas.','اطلع رحلة. وارجع في معادك.'],intro:['Pick a day, a budget and a time to be back. Compare direct rail options inside Slovakia or across the border, when the timetable covers them.','Vyberte deň, rozpočet a čas návratu. Porovnajte priame vlakové spojenia na Slovensku aj za hranicami, ak ich pokrýva grafikón.','اختار يوم وميزانية ومعاد للرجوع. وقارن القطارات المباشرة جوّه سلوفاكيا أو برّه حسب تغطية الجدول.'],
s1:['01 / PLAN','01 / PLÁN','٠١ / خطّط'],plan:['Your trip','Vaša cesta','رحلتك'],plain:['Describe your trip','Opíšte cestu','اوصف رحلتك'],decode:['Fill filters','Vyplniť filtre','املأ الفلاتر'],country:['Departure country','Krajina odchodu','بلد الانطلاق'],origin:['Departure station','Východisková stanica','محطة الانطلاق'],tripDate:['Depart on','Dátum odchodu','يوم السفر'],scope:['Travel scope','Oblasť cesty','نطاق الرحلة'],domestic:['Inside Slovakia','Na Slovensku','جوّه سلوفاكيا'],abroad:['Outside Slovakia','Za hranice','برّه سلوفاكيا'],anywhere:['Either','Oboje','الاختيارين'],
duration:['Trip duration','Dĺžka cesty','مدة الرحلة'],dayTrip:['Day trip','Jednodňový výlet','رحلة يوم واحد'],night1:['One night','Jedna noc','ليلة واحدة'],night2:['Two nights','Dve noci','ليلتين'],mood:['Vibe','Atmosféra','جو المكان'],all:['Any','Ľubovoľná','أي مكان'],quiet:['Quiet','Pokojná','هادي'],lively:['Lively','Živá','حيوي'],nature:['Nature','Príroda','طبيعة'],culture:['Culture','Kultúra','ثقافة'],
outAfter:['Leave after','Odchod po','اتحرك بعد'],backBy:['Back by (return day)','Príchod do (deň návratu)','ارجع قبل (يوم العودة)'],dwell:['Minimum time there (hours)','Minimálny čas na mieste (hod.)','أقل وقت هناك بالساعات'],budget:['Total budget (€), optional','Celkový rozpočet (€), nepovinné','الميزانية الإجمالية (€)، اختياري'],lodging:['Your lodging quote / night (€)','Vaša cena ubytovania / noc (€)','سعر إقامتك لليلة (€)'],fare:['Your return fare quote (€)','Vaša cena spiatočného lístka (€)','سعر تذكرتك ذهاب وعودة (€)'],quoteNote:['Optional quotes let us test the budget. Prices and availability are not fetched or verified here.','Pomocou zadaných cien porovnáme rozpočet. Ceny ani dostupnosť tu neoverujeme.','الأسعار اللي تدخلها تساعدنا نقارن الميزانية. الموقع مش بيجيب أو يتحقق من الأسعار والتوافر.'],search:['Find return trips','Nájsť spiatočné výlety','دوّر على رحلات بعودة'],
s2:['02 / COMPARE','02 / POROVNAŤ','٠٢ / قارن'],options:['Trips with a way back','Výlety s návratom','رحلات ليها رجوع'],clockTitle:['Can I still catch it?','Stihnem to ešte?','لسه ألحق؟'],clockIntro:['Estimate the last time to leave for the selected return train. This uses scheduled departure, not a live train position.','Odhadnite, kedy vyraziť na vybraný spiatočný vlak. Používa sa plánovaný odchod, nie poloha vlaku naživo.','قدّر آخر وقت تتحرك فيه للقطار. الحساب بالمواعيد المقررة، مش بمكان القطار دلوقتي.'],atTime:['Time in Slovakia on return date','Čas na Slovensku v deň návratu','وقت سلوفاكيا في يوم الرجوع'],walk:['Minutes to station','Minúty na stanicu','دقايق للمحطة'],
s3:['03 / VERIFY','03 / OVERIŤ','٠٣ / تأكد'],limits:['Scheduled direct trains only. Some stations, routes and dates are not covered. No live delays, tickets, hotel availability or reservation. Confirm with the operator before leaving.','Len plánované priame vlaky. Nie všetky stanice, trasy ani dátumy sú pokryté. Bez živých meškaní, lístkov alebo dostupnosti ubytovania. Pred cestou si overte spoj u dopravcu.','قطارات مباشرة حسب الجدول فقط. مش كل المحطات والمسارات والأيام متغطية. مفيش تأخيرات مباشرة أو تذاكر أو توافر سكن أو حجز. تأكد مع شركة النقل قبل ما تسافر.'],foot:['Independent planning demo. No personal data stored.','Nezávislý plánovací projekt. Bez ukladania osobných údajov.','مشروع تخطيط مستقل. مفيش تخزين للبيانات الشخصية.'],
load:['Loading stations and timetable…','Načítavajú sa stanice a grafikón…','بيحمّل المحطات والجداول…'],bad:['Could not load the verified timetable. Do not rely on this page to travel.','Overený grafikón sa nepodarilo načítať. Na cestu sa na túto stránku nespoliehajte.','مقدرناش نحمّل الجدول المتحقق منه. ما تعتمدش على الصفحة للسفر دلوقتي.'],
welcome:['Choose a station and date to get started.','Začnite výberom stanice a dátumu.','اختار محطة وتاريخ عشان تبدأ.'],stationError:['Choose a station from the list.','Vyberte stanicu zo zoznamu.','اختار محطة من القائمة.'],coverageError:['This date is outside the timetable we can verify.','Tento dátum nie je v overenom grafikóne.','التاريخ ده برّه الجدول اللي نقدر نتحقق منه.'],over:['Entered transport and/or lodging alone exceed the budget.','Už zadaná doprava alebo ubytovanie presahujú rozpočet.','المواصلات أو السكن اللي دخلتهم لوحدهم عَدّوا الميزانية.'],empty:['No matching direct return trip in the available timetable. Try another date, station, or travel scope.','V dostupnom grafikóne sa nenašiel priamy spiatočný výlet. Skúste iný dátum, stanicu alebo oblasť.','مفيش رحلة مباشرة بعودة مطابقة في الجدول المتاح. جرّب تاريخ أو محطة أو نطاق مختلف.'],
found:['matching destinations','vyhovujúcich cieľov','وجهة مطابقة'],updated:['Timetable release','Vydanie grafikónu','إصدار الجدول'],through:['Covered dates','Pokryté dátumy','الأيام المغطاة'],originCount:['Slovak departure stations','slovenských staníc odchodu','محطة انطلاق في سلوفاكيا'],inputOnly:['Fill in the remaining fields, then search.','Doplňte polia a spustite vyhľadávanie.','كمّل الخانات الناقصة وبعدها ابحث.'],parsed:['Filters filled. Check them before searching.','Filtre boli vyplnené. Pred vyhľadaním ich skontrolujte.','الفلاتر اتملت. راجعها قبل البحث.'],notParsed:['Could not read enough detail. Fill the filters manually.','Nenašlo sa dosť údajov. Vyplňte filtre ručne.','مفهمناش تفاصيل كفاية. املأ الفلاتر بإيدك.'],
go:['Outward','Tam','الذهاب'],return:['Return','Späť','العودة'],stay:['Time at destination','Čas v cieli','الوقت في المكان'],direct:['Direct, scheduled','Priamy, plánovaný spoj','مباشر، حسب الجدول'],transport:['Transport','Doprava','المواصلات'],stayCost:['Lodging','Ubytovanie','السكن'],total:['Entered subtotal (same quotes across results)','إجمالي الأسعار المدخلة (نفس الأرقام لكل النتائج)','إجمالي الأسعار المدخلة (نفس الأرقام لكل النتائج)'],unknown:['Price not verified','Cena nie je overená','السعر مش متحقق'],excludes:['Excludes meals and attractions.','Bez jedla a atrakcií.','الأكل والأنشطة مش محسوبين.'],findStay:['Search for accommodation','Vyhľadať ubytovanie','دور على سكن'],verify:['Check with operator','Overiť u dopravcu','تأكد مع شركة النقل'],clockButton:['Check when to leave','Kedy vyraziť','احسب آخر وقت تتحرك'],latest:['Leave by','Vyrazte do','اتحرك قبل'],margin:['minutes to spare','minút rezervy','دقيقة احتياطي'],late:['Buffer exceeded by','Rezerva prekročená o','عدّيت هامش الأمان بـ'],buffer:['Includes a 12-minute station buffer.','Zahŕňa 12 minút rezervy na stanici.','فيه هامش ١٢ دقيقة عند المحطة.'],sameDay:['Use the time on the shown return date.','Zadajte čas v zobrazený deň návratu.','استخدم الوقت في يوم الرجوع المعروض.']
};
messages.total[1]='Zadaný medzisúčet (rovnaké ceny vo výsledkoch)';
Object.assign(messages,{weather:['Check forecast','Skontrolovať počasie','شوف توقعات الطقس'],weatherLoading:['Loading forecast…','Načítava sa predpoveď…','بيحمّل الطقس…'],weatherNo:['Forecast unavailable for this date or station.','Pre tento termín alebo stanicu nie je predpoveď dostupná.','الطقس مش متاح للتاريخ أو المحطة دي.'],rain:['max. chance of precipitation','max. pravdepodobnosť zrážok','أقصى احتمال للهطول'],fromMeta:['Times use Slovakia’s timetable clock. For international travel, verify with the carrier.','Časy podľa slovenského grafikónu. Pri zahraničnej ceste overte čas u dopravcu.','الأوقات حسب توقيت جدول سلوفاكيا. للسفر الدولي اتأكد من شركة النقل.']});
Object.assign(messages,{
 destination:['Destination (optional)','Cieľ (nepovinné)','الوجهة (اختياري)'],
 altTitle:['One change can make it work','Stačí jedna zmena','تغيير واحد ممكن يخلّي الرحلة تنفع'],
 altInfo:['Each option changes only one filter. Nothing changes until you choose.','Každá možnosť mení iba jeden filter. Zmena sa uplatní až po výbere.','كل اقتراح بيغيّر فلتر واحد بس. مفيش حاجة هتتغيّر إلا لما تختار.'],
 applyAlt:['Try this change','Vyskúšať zmenu','جرّب التعديل ده'],
 altBack:['Get back by','Prísť späť do','ارجع قبل'],
 altOut:['Leave after','Odísť po','اتحرك بعد'],
 altStay:['Minimum time there','Minimálny čas v cieli','أقل وقت هناك'],
 altVibe:['Allow any vibe','Povoliť ľubovoľnú atmosféru','اسمح بأي جو للمكان'],
 noOut:['No direct outbound train matches the destination or travel area on that date.','V daný deň nie je priamy vlak do tohto cieľa alebo oblasti.','مفيش قطار ذهاب مباشر للوجهة أو النطاق ده في التاريخ ده.'],
 noReturn:['The timetable has an outbound train, but no direct return on your return date.','Grafikón má spoj tam, ale v deň návratu nemá priamy spoj späť.','فيه قطار ذهاب، بس مفيش رجوع مباشر في يوم العودة.'],
 noVibe:['The destinations with a direct return do not match the selected vibe.','Ciele s priamym návratom nezodpovedajú vybranej atmosfére.','الوجهات اللي ليها رجوع مباشر مش مطابقة للجو اللي اخترته.'],
 noDeadline:['A direct return is scheduled, but it gets back after your deadline.','Priamy spiatočný vlak prichádza po zadanom čase.','فيه قطار عودة مباشر، بس بيوصل بعد الوقت اللي حددته.'],
 noDeparture:['No usable outbound train leaves at or after your chosen departure time.','Po zadanom čase už nie je vhodný vlak smerom tam.','مفيش قطار ذهاب مناسب بيتحرك من الوقت اللي اخترته أو بعده.'],
 noStay:['There is a way back, but not enough time at the destination.','Návrat je možný, ale v cieli nie je dosť času.','فيه رجوع، بس الوقت اللي هتقضيه في الوجهة أقل من اللي طلبته.']
});
Object.assign(messages,{
 hero1title:['Go somewhere. Get home on time.','Vyrazte na cestu. Vráťte sa načas.','اطلع رحلة. وارجع في معادك.'],
 windowKicker:['01 / FROM WINDOW TO ROUTE','01 / Z OKNA NA TRASU','٠١ / من الشباك للخريطة'],
 windowTitle:['From the window to the way home.','Od výhľadu z okna až po cestu domov.','من شباك القطر لطريق الرجوع.'],
 windowCopy:['Look out over Slovakia, then follow a sample ride from Košice to Prešov. Plan your own trip below.','Pozrite sa na Slovensko z okna vlaku a sledujte ukážkovú trasu z Košíc do Prešova. Naplánujte si vlastnú cestu nižšie.','بص على سلوفاكيا من الشباك، وتابع مثال رحلة من كوشيتسه لبريشوف. وخطّط رحلتك تحت.'],
 windowExample:['Illustrated route','Ilustračná trasa','رسم توضيحي للمسار'],
 defTitle:['What is Next Border?','Čo je Next Border?','إيه هو Next Border؟'],
 defCopy:['A return-trip planner for Slovak trains. Tell it when you must be home and it shows only trips where the way there and the way back both work.','Plánovač ciest vlakom so spiatočnou cestou. Zadáte, kedy musíte byť doma, a ukáže len cesty, kde vyjdú oba smery.','مخطط رحلات بالقطر في سلوفاكيا. تقوله لازم ترجع امتى، فيوريك بس الرحلات اللي الذهاب والرجوع فيها مظبوطين.'],
 hero1copy:['Find real scheduled trains for both legs before you commit to the trip.','Pred cestou si nájdite spoje podľa grafikónu v oboch smeroch.','شوف القطارات المقررة للذهاب والرجوع قبل ما تقرر تسافر.'],
 hero2title:['Start with the ride home.','Začnite cestou domov.','ابدأ بقطار الرجوع.'],
 hero2copy:['Set the time you need to be back. See which destinations still leave you enough time to explore.','Nastavte čas návratu a zistite, v ktorých cieľoch máte dosť času.','حدد آخر معاد للرجوع وشوف أنهي وجهات هتديك وقت كفاية هناك.'],
 hero3title:['No match? Know why.','Nič sa nenašlo? Zistite prečo.','مفيش نتيجة؟ اعرف السبب.'],
 hero3copy:['See what stopped the search and, when possible, try one change that makes a trip fit.','Zistite, čo bráni výsledku, a ak sa dá, skúste zmeniť jediný filter.','شوف إيه اللي مانع الرحلة، ولو فيه حل، جرّب تغيّر شرط واحد بس.'],
 heroDemo:['Try the Prešov example','Skúsiť príklad: Prešov','جرّب مثال بريشوف'],
 railExample:['ILLUSTRATIVE TRIP','UKÁŽKOVÁ CESTA','رحلة توضيحية'],
 railTimetable:['Example times · verify with the operator','Vzorové časy · overte u dopravcu','مواعيد كمثال · اتأكد مع شركة النقل'],
 railOne:['Plan','Plán','خطّط'],railTwo:['Return','Návrat','ارجع'],railThree:['Find a fix','Riešenie','شوف الحل'],
 railPause:['Pause motion','Pozastaviť pohyb','وقّف الحركة'],railPlay:['Play motion','Zapnúť pohyb','شغّل الحركة'],
 railArt:['AI illustration','Ilustrácia AI','صورة مولّدة بالذكاء الاصطناعي'],
 railFact1:['Slovak departure stations','Slovenských staníc odchodu','محطة انطلاق في سلوفاكيا'],
 railFact2:['Official timetable data','Údaje z oficiálneho grafikónu','بيانات الجدول الرسمي'],
 railFact3a:['Both ways','Oba smery','رايح راجع'],
 railFact3:['Direct journeys with a return','Priame cesty s návratom','رحلات مباشرة ليها رجوع']
});
const blockers={outbound:'noOut',return:'noReturn',vibe:'noVibe',deadline:'noDeadline',departure:'noDeparture',stay:'noStay'};
let language='en', store=null, state=null, chosen=null, statusKey='load';
try{const l=localStorage.getItem('nextborder-lang');if(['en','sk','ar'].includes(l))language=l;}catch{}
const t=key=>messages[key]?.[['en','sk','ar'].indexOf(language)]??key;
const el=(n,txt,p,props={})=>{const x=document.createElement(n);if(txt!==null)x.textContent=txt;for(const [k,v] of Object.entries(props))x.setAttribute(k,v);p?.append(x);return x;};
const quote=id=>{const v=$('#'+id).value;return v===''?null:Number(v);};
const dateLabel=iso=>new Intl.DateTimeFormat(language,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(iso+'T12:00:00Z'));
const regionName=id=>{try{return new Intl.DisplayNames([language],{type:'region'}).of(id);}catch{return id||'';}};
const euro=n=>new Intl.NumberFormat(language,{style:'currency',currency:'EUR'}).format(n);
const today=()=>{const p=new Intl.DateTimeFormat('en',{timeZone:'Europe/Bratislava',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-');};
const stationName=s=>s.name;
function setStatus(key){statusKey=key;$('#resultStatus').textContent=t(key);}
function sources(){
 if(!store)return;
 const names=store.stops.filter(x=>x.country==='SK').length;
 const from=store.source.validFrom,through=store.source.validThrough;
 $('#coverage').textContent=names+' '+t('originCount')+' · '+t('through')+': '+dateLabel(from)+' – '+dateLabel(through);
 const p=$('#sourceInfo');p.replaceChildren();el('span',t('updated')+': ',p);
 el('a',store.source.name,p,{href:store.source.url,target:'_blank',rel:'noopener noreferrer'});
 if(store.source.checked)el('span',' · '+store.source.checked,p);
 if(store.source.license){el('span',' · ',p);el('a',store.source.license,p,{href:store.source.licenseUrl,target:'_blank',rel:'noopener noreferrer'});}
 if(store.source.adaptation)el('span',' · '+store.source.adaptation,p);
 el('span',' · ',p);el('a','ŽSR',p,{href:'https://www.zsr.sk/sluzby-verejnosti/pre-cestujucich/vyhladavanie-vlakovych-spojov/',target:'_blank',rel:'noopener'});
}
function display(){
 document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';
 $('#language').value=language;for(const x of document.querySelectorAll('[data-t]'))x.textContent=t(x.dataset.t);
 $('#words').setAttribute('placeholder',language==='ar'?'من كوشيتسه السبت، مكان هادي بـ٤٠ يورو':'From Košice on Saturday, quiet, €40');
 sources();
 state?render():setStatus(statusKey);
}
function seconds(minutes){return Math.floor(minutes/60)+'h '+String(minutes%60).padStart(2,'0')+'m';}
function matchingOrigin(){
 const raw=$('#origin').value, n=normal(raw);
 const sk=store.stops.filter(x=>x.country==='SK');
 return sk.find(x=>normal(x.name)===n)||sk.find(x=>normal(x.name+' · '+x.id)===n)||null;
}
function params(){
 const station=matchingOrigin();
 return {origin:station?.id,destination:$('#destination').value,date:$('#date').value,scope:$('#scope').value,nights:Number($('#nights').value),vibe:$('#vibe').value,outAfter:toMinutes($('#outAfter').value),backBy:toMinutes($('#backBy').value),minStay:Math.round(Number($('#dwell').value)*60),budget:quote('budget'),fare:quote('fare'),lodging:quote('lodging')};
}
function retLink(station,returnDate){
 const p=new URLSearchParams({ss:station.name,checkin:state.params.date,checkout:returnDate});
 return 'https://www.booking.com/searchresults.html?'+p;
}
function displayClock(){
 const p=$('#catchResult');
 if(!chosen)return;
 const when=toMinutes($('#when').value), walk=Number($('#walk').value);if(when===null||!Number.isFinite(walk)||walk<0||walk>180){p.textContent=t('sameDay');return;}
 const leave=chosen.back.depart-Math.round(walk)-12, delta=leave-when;
 p.textContent=(leave>=0?t('latest')+' '+clock(leave)+' · ':'')+(delta>=0?delta+' '+t('margin'):t('late')+' '+Math.abs(delta)+' min')+'. '+t('buffer');
}
function renderAlternatives(){
 const root=$('#alternatives'), list=$('#alternativeOptions');
 list.replaceChildren();root.hidden=!state.alternatives?.length;
 for(const {key,value,trip} of state.alternatives??[]){
  const card=el('article',null,list,{class:'alternative'}), prefix={backBy:'altBack',outAfter:'altOut',minStay:'altStay',vibe:'altVibe'}[key];
  const label=t(prefix)+(key==='vibe'?'':': '+(key==='minStay'?seconds(value):clock(value)));
  el('strong',label,card);
  el('p',trip.stop.name+' · '+t('go')+' '+clock(trip.outward.depart)+' · '+t('return')+' '+clock(trip.back.arrive),card,{class:'small'});
  const button=el('button',t('applyAlt'),card,{type:'button',class:'secondary'});
  button.addEventListener('click',()=>{
   const field=key==='minStay'?'dwell':key;
   $('#'+field).value=key==='vibe'?'':key==='minStay'?String(value/60):clock(value);
   $('#tripForm').requestSubmit();$('#resultStatus').focus();
  });
 }
}
function render(){
 const a=$('#results');a.replaceChildren();renderAlternatives();
 if(state.reason!=='found'){setStatus(state.reason==='coverage'?'coverageError':state.reason==='over'?'over':state.reason==='empty'?(blockers[state.blocker]??'empty'):'stationError');$('#clockCard').hidden=true;return;}
 $('#resultStatus').textContent=state.results.length+' '+t('found');
 for(const found of state.results){
  const {stop,outward,back,stay,cost,returnDate}=found;
  const div=el('article',null,a,{class:'panel trip'}), row=el('div',null,div,{class:'row'}), title=el('div',null,row);
  el('h3',stop.name,title,{dir:'auto'});el('span',regionName(stop.country),row,{class:'tag'});
  el('div',[t('direct'),...found.tags.map(t)].join(' · '),title,{class:'small'});
  const times=el('div',null,div,{class:'times'});
  for(const [k,l,d] of [['go',outward,state.params.date],['return',back,returnDate]]){
   const casebox=el('div',null,times);el('span',t(k)+' · '+dateLabel(d),casebox,{class:'small'});el('strong',clock(l.depart)+' → '+clock(l.arrive),casebox,{dir:'ltr'});
   if(l.route)el('span',String(l.route).slice(0,100),casebox,{class:'small',dir:'auto'});
  }
  el('p',t('stay')+': '+seconds(stay),div,{class:'small'});
  const parts=[t('transport')+': '+(Number.isFinite(state.params.fare)?euro(state.params.fare):t('unknown'))];
  if(state.params.nights)parts.push(t('stayCost')+': '+(Number.isFinite(state.params.lodging)?euro(state.params.nights*state.params.lodging):t('unknown')));
  if(cost.complete)parts.push(t('total')+': '+euro(cost.known)+'. '+t('excludes'));
  el('p',parts.join(' · '),div,{class:'small'});
  const action=el('div',null,div,{class:'actions'});
  const b=el('button',t('clockButton'),action,{type:'button',class:'secondary'});
  b.addEventListener('click',()=>{
   chosen=found;$('#clockCard').hidden=false;$('#clockRoute').textContent=stop.name+' · '+dateLabel(returnDate)+' · '+clock(back.depart);displayClock();$('#clockCard').scrollIntoView();
  });
  if(Number.isFinite(stop.lat)&&Number.isFinite(stop.lon)){
   const wx=el('p','',div,{class:'small',role:'status'}), w=el('button',t('weather'),action,{type:'button',class:'secondary'});
   w.addEventListener('click',async()=>{
    w.disabled=true;wx.textContent=t('weatherLoading');
    try{const q=new URLSearchParams({lat:stop.lat,lon:stop.lon,date:state.params.date});const r=await fetch('/api/weather?'+q,{signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('weather');const v=await r.json();wx.textContent=v.min+'–'+v.max+' °C'+(Number.isFinite(v.rain)?' · '+v.rain+'% '+t('rain'):'')+' · Open-Meteo';}
    catch{wx.textContent=t('weatherNo');}finally{w.disabled=false;}
   });
  }
  el('a',t('verify'),action,{href:'https://www.zsr.sk/sluzby-verejnosti/pre-cestujucich/vyhladavanie-vlakovych-spojov/',target:'_blank',rel:'noopener'});
  if(state.params.nights)el('a',t('findStay'),action,{href:retLink(stop,returnDate),target:'_blank',rel:'noopener noreferrer'});
 }
}
$('#language').addEventListener('change',()=>{language=$('#language').value;try{localStorage.setItem('nextborder-lang',language);}catch{}display();if(chosen)displayClock();});
$('#nights').addEventListener('change',()=>{$('#lodging').disabled=$('#nights').value==='0';});
$('#decode').addEventListener('click',()=>{
 const p=parseWords($('#words').value,today(),store?.stops||[]), values=Object.entries(p);
 for(const [key,val] of values)$('#'+key).value=String(val);
 $('#lodging').disabled=$('#nights').value==='0';
 $('#parseMessage').textContent=values.length?t('parsed')+' '+t('inputOnly'):t('notParsed');
});
$('#tripForm').addEventListener('submit',e=>{e.preventDefault();if(!store||!$('#tripForm').reportValidity())return;
 const p=params();state={...explainPlan(store,p),params:p};chosen=null;$('#clockCard').hidden=true;render();
});
for(const id of ['when','walk'])$('#'+id).addEventListener('input',displayClock);
const railDemo=$('#railDemo');
railDemo?.addEventListener('click',()=>{
 if(!store)return;
 const sample='2026-12-19', start=$('#date').min, end=$('#date').max;
 const day=sample>=start&&sample<=end?sample:start;
 const origin=store.stops.find(x=>x.country==='SK'&&x.name==='Košice');if(!origin)return;
 const fields={origin:origin.name,destination:'Prešov',date:day,scope:'domestic',nights:'0',vibe:'',outAfter:'07:30',backBy:'10:00',dwell:'3',budget:'',fare:'',lodging:''};
 for(const [key,value] of Object.entries(fields))$('#'+key).value=value;
 $('#lodging').disabled=true;
 $('#tripForm').requestSubmit();$('#resultStatus').focus({preventScroll:true});$('#resultStatus').scrollIntoView({block:'center'});
});
async function init(){
 display();$('#tripForm button[type=submit]').disabled=true;
 try{
  const r=await fetch('/timetable.json.gz',{cache:'no-cache'});if(!r.ok||!r.body)throw Error('missing');
  const bytes=new Uint8Array(await r.arrayBuffer());
  const d=bytes[0]===31&&bytes[1]===139?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json():JSON.parse(new TextDecoder().decode(bytes));if(!d?.source?.url||!validDate(d.source.validFrom)||!validDate(d.source.validThrough)||!Array.isArray(d.stops)||!d.stops.length||!Array.isArray(d.services)||!Array.isArray(d.trips)||!d.trips.length)throw Error('invalid');
  store=d;const hints=$('#destinationStations');for(const x of [...new Set(store.stops.map(s=>s.name))].sort((a,b)=>a.localeCompare(b,'sk')))el('option',null,hints,{value:x});const stations=$('#stations');const sk=store.stops.filter(s=>s.country==='SK').sort((a,b)=>a.name.localeCompare(b.name,'sk'));
  const duplicates=new Set(sk.filter((x,i)=>i>0&&x.name===sk[i-1].name).map(x=>x.name));
  for(const x of sk)el('option',null,stations,{value:duplicates.has(x.name)?x.name+' · '+x.id:x.name});
  const now=today(),from=store.source.validFrom,through=store.source.validThrough;
  $('#date').min=now>from?now:from;$('#date').max=through;$('#date').value=now>from?now:from;
  const defaultStation=sk.find(s=>normal(s.name)==='bratislava hlavna stanica')||sk.find(s=>normal(s.name).startsWith('bratislava hl'))||sk[0];
  if(defaultStation)$('#origin').value=defaultStation.name;
  if(now>through){sources();setStatus('coverageError');return;}
  $('#tripForm button[type=submit]').disabled=false;if(railDemo)railDemo.disabled=false;setStatus('welcome');sources();
 }catch{setStatus('bad');}
}
init();
