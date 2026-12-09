/* Histogramme chronologique interactif : les sources médiatiques ne sont jamais des observations. */
export function timelinePage(D,e){
const parties=D.parties.map(p=>`<option value="${e(p.id)}">${e(p.name)}</option>`).join('');
const themes=D.themes.map(t=>`<option value="${e(t.id)}">${e(t.name)}</option>`).join('');
return `<h1>Chronologie des expressions politiques</h1>
<p class="timeline-method"><strong>Unité de mesure : une expression politique distincte, regroupée par semaine ISO (du lundi au dimanche).</strong> Une même déclaration reprise dans plusieurs articles ne crée pas de points supplémentaires. En mode thématiques, chaque expression est affectée à une seule thématique parmi ses thèmes documentés. Les dates déduites de l’extraction restent signalées et peuvent être exclues.</p>
<div class="timeline-controls">
<label>Découpage des barres<select id="timelineGroup"><option value="party">Par formation politique</option><option value="theme">Par thématique</option></select></label>
<label>Granularité<select id="timelinePeriod"><option value="week" selected>Semaine (lundi–dimanche)</option><option value="month">Mois</option><option value="quarter">Trimestre</option></select></label>
<label>Période affichée<select id="timelineRange"><option value="12">12 dernières semaines</option><option value="26" selected>26 dernières semaines</option><option value="52">52 dernières semaines</option><option value="all">Tout l’historique</option></select></label>
<label>Filtrer un parti<select id="timeparty"><option value="">Tous les partis</option>${parties}</select></label>
<label>Filtrer une thématique<select id="timetheme"><option value="">Toutes les thématiques</option>${themes}</select></label>
<label class="timeline-switch"><input id="timelineDates" type="checkbox"> Dates explicites uniquement</label>
</div>
<section class="timeline-dashboard" aria-labelledby="timeline-chart-title"><div class="timeline-dashboard-head"><div><h2 id="timeline-chart-title">Volume d’expressions dans le temps</h2><p id="timelineCount" aria-live="polite"></p></div></div><div class="timeline-chart-scroll" id="timelineChart" role="region" aria-label="Histogramme chronologique, défilement horizontal possible"></div><div id="timelineLegend" class="timeline-legend" aria-label="Légende des couleurs"></div><p class="muted timeline-scroll-hint">Graphique défilable horizontalement. La vue s’ouvre sur les semaines les plus récentes ; faites défiler vers la gauche pour remonter dans le temps.</p></section>
<section class="timeline-drilldown"><h2>Expressions associées</h2><div id="timelineDetail" aria-live="polite"><p class="muted">Sélectionnez un segment de barre pour consulter les expressions correspondantes.</p></div></section>`;
}


const WEEK_MS=7*24*60*60*1000;
function isoMonday(date){
 const d=new Date(date+'T00:00:00Z');
 if(Number.isNaN(d.getTime()))return null;
 d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
 return d;
}
function isoWeekKey(date){
 const monday=isoMonday(date);if(!monday)return '';
 const thursday=new Date(monday.getTime()+3*24*60*60*1000);
 const year=thursday.getUTCFullYear();
 const jan4=isoMonday(year+'-01-04');
 const week=Math.round((monday-jan4)/WEEK_MS)+1;
 return year+'-S'+String(week).padStart(2,'0');
}
function isoWeekMonday(key){
 const year=Number(key.slice(0,4)),week=Number(key.slice(6));
 const d=isoMonday(year+'-01-04');
 return new Date(d.getTime()+(week-1)*WEEK_MS);
}
function timelineKey(date,grain){
 if(grain==='week')return isoWeekKey(date);
 if(grain==='month')return date.slice(0,7);
 return date.slice(0,4)+'-T'+Math.ceil(Number(date.slice(5,7))/3);
}
function timelinePeriodLabel(period,grain){
 if(grain==='week'){
  const monday=isoWeekMonday(period),sunday=new Date(monday.getTime()+6*24*60*60*1000);
  const dd=d=>String(d.getUTCDate()).padStart(2,'0')+'/'+String(d.getUTCMonth()+1).padStart(2,'0')+'/'+d.getUTCFullYear();
  return 'Semaine '+period.slice(6)+' de '+period.slice(0,4)+' · du '+dd(monday)+' au '+dd(sunday);
 }
 if(grain==='month')return period.slice(5)+'/'+period.slice(0,4);
 return period.replace('-',' ');
}
function timelineBuckets(data,filters){
 const re=/^\d{4}-\d{2}-\d{2}$/;
 const known=new Set(data.parties.map(x=>x.id));
 const candidates=data.positions.filter(p=>p.party_id&&known.has(p.party_id)&&re.test(p.date)&&!Number.isNaN(Date.parse(p.date+'T00:00:00Z')));
 const distinct=[...new Map(candidates.map(p=>[p.canonical_expression_id||p.expression_key||p.id,p])).values()];
 const selected=distinct.filter(p=>(!filters.party||p.party_id===filters.party)&&(!filters.theme||p.theme_ids?.includes(filters.theme))&&(!filters.explicit||!p.date_inferred));
 const dates=selected.map(p=>p.date).sort();
 const latest=dates.length?dates[dates.length-1]:null;
 const range=filters.range==='all'?'all':Number(filters.range)||26;
 let firstDate=null;
 if(latest&&range!=='all'){
  const monday=isoMonday(latest);
  firstDate=new Date(monday.getTime()-(range-1)*WEEK_MS);
 }
 const items=firstDate?selected.filter(p=>Date.parse(p.date+'T00:00:00Z')>=firstDate.getTime()):selected;
 const grouped=new Map(),series=new Map();
 const groupKey=p=>filters.group==='party'?p.party_id:(filters.theme||p.theme_ids?.[0]||'sans-theme');
 for(const p of items){
  const period=timelineKey(p.date,filters.period),key=groupKey(p);
  if(!grouped.has(period))grouped.set(period,new Map());
  if(!grouped.get(period).has(key))grouped.get(period).set(key,[]);
  grouped.get(period).get(key).push(p);
  series.set(key,(series.get(key)||0)+1);
 }
 const periods=[];
 if(items.length){
  const sorted=items.map(p=>p.date).sort(),earliest=sorted[0],last=sorted[sorted.length-1];
  if(filters.period==='week'){
   let d=firstDate?new Date(firstDate):isoMonday(earliest);
   const end=isoMonday(last);
   for(;d.getTime()<=end.getTime();d.setUTCDate(d.getUTCDate()+7)){
    periods.push(isoWeekKey(d.toISOString().slice(0,10)));
   }
  }else{
   const firstMonth=firstDate?firstDate.getUTCFullYear()*12+firstDate.getUTCMonth():Number(earliest.slice(0,4))*12+Number(earliest.slice(5,7))-1;
   const lastMonth=Number(last.slice(0,4))*12+Number(last.slice(5,7))-1;
   const grain=filters.period==='month'?1:3;
   let m=filters.period==='month'?firstMonth:Math.floor(firstMonth/3)*3;
   for(;m<=lastMonth;m+=grain){
    const y=Math.floor(m/12),mo=m%12+1;
    periods.push(timelineKey(y+'-'+String(mo).padStart(2,'0')+'-01',filters.period));
   }
  }
 }
 return {items,grouped,series,periods,groupKey,matchingCount:selected.length,rangeFrom:firstDate?.toISOString().slice(0,10)||null,latest};
}

function timelineGraphic(data,model,filters,e){
const groups=[...model.series.keys()].sort((a,b)=>(model.series.get(b)||0)-(model.series.get(a)||0));const partyColors={rn:'#183f67',renaissance:'#aa7520',ps:'#c23d61',lfi:'#7545a5',lr:'#2754a0',pcf:'#aa272b',reconquete:'#803a57',horizons:'#32758c','la-france-humaniste':'#49758a','nouvelle-energie':'#3478ac'};
const themeColor={};data.themes.forEach((t,i)=>{themeColor[t.id]=`hsl(${Math.round((i*137.508+178)%360)} 55% 40%)`;});
const color=k=>filters.group==='party'?(partyColors[k]||'#62778a'):(themeColor[k]||'#62778a');
const label=k=>filters.group==='party'?(data.parties.find(p=>p.id===k)?.name||k):(data.themes.find(t=>t.id===k)?.name||k);
const totalByPeriod=model.periods.map(p=>[...model.grouped.get(p)?.values()||[]].reduce((n,a)=>n+a.length,0));
const mx=Math.max(1,...totalByPeriod),step=mx<=8?2:mx<=20?5:mx<=40?10:Math.ceil(mx/5/10)*10,maxY=Math.max(step,Math.ceil(mx/step)*step);
const width=Math.max(760,model.periods.length*(filters.period==='week'?54:63)+110),height=377,left=63,top=28,base=292,plot=base-top;
const barBand=(width-left-20)/Math.max(1,model.periods.length),barW=Math.min(48,barBand*.68);
const ticks=[];for(let v=0;v<=maxY;v+=step){const y=base-v/maxY*plot;ticks.push(`<line x1="${left}" y1="${y.toFixed(2)}" x2="${width-20}" y2="${y.toFixed(2)}" stroke="#dbe5e9" stroke-dasharray="${v?'3 5':'0'}"/><text x="${left-10}" y="${(y+4).toFixed(2)}" text-anchor="end" fill="#59717e" font-size="12">${v}</text>`);}
const bars=model.periods.map((period,i)=>{let cum=0;const cx=left+(i+.5)*barBand;const seg=groups.map(k=>{const ps=model.grouped.get(period)?.get(k)||[];if(!ps.length)return '';const h=ps.length/maxY*plot,y=base-(cum+ps.length)/maxY*plot;cum+=ps.length;return `<rect class="timeline-segment" x="${(cx-barW/2).toFixed(2)}" y="${y.toFixed(2)}" width="${barW.toFixed(2)}" height="${Math.max(.5,h).toFixed(2)}" fill="${color(k)}" rx="1" tabindex="0" role="button" data-period="${e(period)}" data-group="${e(k)}" aria-label="${e(timelinePeriodLabel(period,filters.period)+' — '+label(k)+' : '+ps.length+' expressions')}"><title>${e(label(k)+' · '+timelinePeriodLabel(period,filters.period)+' : '+ps.length+' expression(s)')}</title></rect>`}).join('');
const short=filters.period==='week'?period.slice(5)+(period.endsWith('S01')?' '+period.slice(2,4):''):filters.period==='quarter'?period.replace('-', ' '):period.slice(5)+'/'+period.slice(2,4);
return `${seg}<text x="${cx.toFixed(2)}" y="${base+18}" text-anchor="middle" fill="#425b6a" font-size="11">${e(short)}</text>${cum?`<text x="${cx.toFixed(2)}" y="${(base-cum/maxY*plot-7).toFixed(2)}" text-anchor="middle" fill="#284457" font-weight="700" font-size="12">${cum}</text>`:''}`;}).join('');
const svg=`<svg class="timeline-svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Histogramme empilé : nombre d’expressions politiques distinctes par période">${ticks.join('')}<text x="12" y="18" fill="#526879" font-size="12">Expressions</text>${bars}<text x="${width/2}" y="${height-12}" text-anchor="middle" fill="#526879" font-size="12">Temps (${filters.period==='quarter'?'trimestres':filters.period==='month'?'mois':'semaines ISO'})</text></svg>`;
const legend=groups.map(k=>`<span class="timeline-key"><i aria-hidden="true" style="background:${color(k)}"></i>${e(label(k))} <small>(${model.series.get(k)})</small></span>`).join('');
return {svg,legend,groups};
}
export function wireTimeline(D,e,drawPositions){
const container=document.querySelector('#timelineChart');if(!container)return;
const filters=()=>({group:document.querySelector('#timelineGroup').value,period:document.querySelector('#timelinePeriod').value,range:document.querySelector('#timelineRange').value,party:document.querySelector('#timeparty').value,theme:document.querySelector('#timetheme').value,explicit:document.querySelector('#timelineDates').checked});
let model,criteria;const detail=document.querySelector('#timelineDetail');
function select(period,group){const entries=model.grouped.get(period)?.get(group)||[];const title=criteria.period==='month'?period:timelinePeriodLabel(period,criteria.period);detail.innerHTML=`<h3>${e(title)} · ${entries.length} expression(s)</h3>`+drawPositions(entries);document.querySelector('.timeline-drilldown')?.scrollIntoView?.({behavior:'smooth',block:'nearest'});}
function draw(){criteria=filters();model=timelineBuckets(D,criteria);const count=document.querySelector('#timelineCount');const inferred=model.items.filter(x=>x.date_inferred).length;count.textContent=model.items.length+' expression(s) distincte(s) sur la période affichée ('+model.matchingCount+' correspondant aux filtres sur tout l’historique), dont '+inferred+' datées par extraction présumée. Les reprises médiatiques ne sont pas recomptées.';if(!model.items.length){container.innerHTML='<p class="muted">Aucune expression documentée avec ces filtres.</p>';document.querySelector('#timelineLegend').innerHTML='';detail.innerHTML='<p class="muted">Modifiez les filtres pour afficher des expressions.</p>';return;}
const graphic=timelineGraphic(D,model,criteria,e);container.innerHTML=graphic.svg;document.querySelector('#timelineLegend').innerHTML=graphic.legend;if(criteria.period==='week')container.scrollLeft=container.scrollWidth-container.clientWidth;detail.innerHTML='<p class="muted">Cliquez sur un segment de barre, ou activez-le au clavier, pour voir les expressions et leurs sources.</p>';container.querySelectorAll('.timeline-segment').forEach(el=>{const fn=()=>select(el.dataset.period,el.dataset.group);el.addEventListener('click',fn);el.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();fn();}});});}
for(const id of ['timelineGroup','timelinePeriod','timelineRange','timeparty','timetheme','timelineDates'])document.querySelector('#'+id)?.addEventListener('change',draw);
draw();
}
