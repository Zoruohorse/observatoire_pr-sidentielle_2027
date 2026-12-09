/* Histogramme chronologique interactif : les sources médiatiques ne sont jamais des observations. */
export function timelinePage(D,e){
const parties=D.parties.map(p=>`<option value="${e(p.id)}">${e(p.name)}</option>`).join('');
const themes=D.themes.map(t=>`<option value="${e(t.id)}">${e(t.name)}</option>`).join('');
return `<h1>Chronologie des expressions politiques</h1>
<p class="timeline-method"><strong>Unité de mesure : une expression politique distincte.</strong> Une même déclaration reprise dans plusieurs articles ne crée pas de points supplémentaires. En mode thématiques, chaque expression est affectée à une seule thématique parmi ses thèmes documentés. Les dates déduites de l’extraction restent signalées et peuvent être exclues.</p>
<div class="timeline-controls">
<label>Découpage des barres<select id="timelineGroup"><option value="party">Par formation politique</option><option value="theme">Par thématique</option></select></label>
<label>Granularité<select id="timelinePeriod"><option value="quarter">Trimestre</option><option value="month">Mois</option></select></label>
<label>Filtrer un parti<select id="timeparty"><option value="">Tous les partis</option>${parties}</select></label>
<label>Filtrer une thématique<select id="timetheme"><option value="">Toutes les thématiques</option>${themes}</select></label>
<label class="timeline-switch"><input id="timelineDates" type="checkbox"> Dates explicites uniquement</label>
</div>
<section class="timeline-dashboard" aria-labelledby="timeline-chart-title"><div class="timeline-dashboard-head"><div><h2 id="timeline-chart-title">Volume d’expressions dans le temps</h2><p id="timelineCount" aria-live="polite"></p></div></div><div class="timeline-chart-scroll" id="timelineChart" role="region" aria-label="Histogramme chronologique, défilement horizontal possible"></div><div id="timelineLegend" class="timeline-legend" aria-label="Légende des couleurs"></div></section>
<section class="timeline-drilldown"><h2>Expressions associées</h2><div id="timelineDetail" aria-live="polite"><p class="muted">Sélectionnez un segment de barre pour consulter les expressions correspondantes.</p></div></section>`;
}

function timelineKey(date,grain){
if(grain==='month')return date.slice(0,7);
return date.slice(0,4)+'-T'+Math.ceil(Number(date.slice(5,7))/3);
}

function timelineBuckets(data,filters){
const re=/^\d{4}-\d{2}-\d{2}$/;
const items=[...new Map(data.positions.filter(p=>p.party_id&&re.test(p.date)&&data.parties.some(x=>x.id===p.party_id)).map(p=>[p.canonical_expression_id||p.expression_key||p.id,p])).values()]
.filter(p=>(!filters.party||p.party_id===filters.party)&&(!filters.theme||p.theme_ids?.includes(filters.theme))&&(!filters.explicit||!p.date_inferred));
const grouped=new Map();const series=new Map();const months=[];
const groupKey=p=>filters.group==='party'?p.party_id:(filters.theme||p.theme_ids?.[0]||'sans-theme');
for(const p of items){const period=timelineKey(p.date,filters.period),key=groupKey(p);if(!grouped.has(period))grouped.set(period,new Map());if(!grouped.get(period).has(key))grouped.get(period).set(key,[]);grouped.get(period).get(key).push(p);series.set(key,(series.get(key)||0)+1);}
if(items.length){const mm=items.map(p=>p.date.slice(0,7)).sort();const start=Number(mm[0].slice(0,4))*12+Number(mm[0].slice(5,7))-1,end=Number(mm[mm.length-1].slice(0,4))*12+Number(mm[mm.length-1].slice(5,7))-1;for(let i=start;i<=end;i+=(filters.period==='month'?1:3)){const year=Math.floor(i/12),month=i%12+1;months.push(timelineKey(year+'-'+String(month).padStart(2,'0')+'-01',filters.period));}}
const periods=[...new Set(months)];
return {items,grouped,series,periods,groupKey};
}

function timelineGraphic(data,model,filters,e){
const groups=[...model.series.keys()].sort((a,b)=>(model.series.get(b)||0)-(model.series.get(a)||0));const partyColors={rn:'#183f67',renaissance:'#aa7520',ps:'#c23d61',lfi:'#7545a5',lr:'#2754a0',pcf:'#aa272b',reconquete:'#803a57',horizons:'#32758c','la-france-humaniste':'#49758a','nouvelle-energie':'#3478ac'};
const themeColor={};data.themes.forEach((t,i)=>{themeColor[t.id]=`hsl(${Math.round((i*137.508+178)%360)} 55% 40%)`;});
const color=k=>filters.group==='party'?(partyColors[k]||'#62778a'):(themeColor[k]||'#62778a');
const label=k=>filters.group==='party'?(data.parties.find(p=>p.id===k)?.name||k):(data.themes.find(t=>t.id===k)?.name||k);
const totalByPeriod=model.periods.map(p=>[...model.grouped.get(p)?.values()||[]].reduce((n,a)=>n+a.length,0));
const mx=Math.max(1,...totalByPeriod),step=mx<=8?2:mx<=20?5:mx<=40?10:Math.ceil(mx/5/10)*10,maxY=Math.max(step,Math.ceil(mx/step)*step);
const width=Math.max(760,model.periods.length*63+110),height=377,left=63,top=28,base=292,plot=base-top;
const barBand=(width-left-20)/Math.max(1,model.periods.length),barW=Math.min(48,barBand*.68);
const ticks=[];for(let v=0;v<=maxY;v+=step){const y=base-v/maxY*plot;ticks.push(`<line x1="${left}" y1="${y.toFixed(2)}" x2="${width-20}" y2="${y.toFixed(2)}" stroke="#dbe5e9" stroke-dasharray="${v?'3 5':'0'}"/><text x="${left-10}" y="${(y+4).toFixed(2)}" text-anchor="end" fill="#59717e" font-size="12">${v}</text>`);}
const bars=model.periods.map((period,i)=>{let cum=0;const cx=left+(i+.5)*barBand;const seg=groups.map(k=>{const ps=model.grouped.get(period)?.get(k)||[];if(!ps.length)return '';const h=ps.length/maxY*plot,y=base-(cum+ps.length)/maxY*plot;cum+=ps.length;return `<rect class="timeline-segment" x="${(cx-barW/2).toFixed(2)}" y="${y.toFixed(2)}" width="${barW.toFixed(2)}" height="${Math.max(.5,h).toFixed(2)}" fill="${color(k)}" rx="1" tabindex="0" role="button" data-period="${e(period)}" data-group="${e(k)}" aria-label="${e(period+' — '+label(k)+' : '+ps.length+' expressions')}"><title>${e(label(k)+' · '+period+' : '+ps.length+' expression(s)')}</title></rect>`}).join('');
const short=filters.period==='quarter'?period.replace('-', ' '):period.slice(5)+'/'+period.slice(2,4);
return `${seg}<text x="${cx.toFixed(2)}" y="${base+18}" text-anchor="middle" fill="#425b6a" font-size="11">${e(short)}</text>${cum?`<text x="${cx.toFixed(2)}" y="${(base-cum/maxY*plot-7).toFixed(2)}" text-anchor="middle" fill="#284457" font-weight="700" font-size="12">${cum}</text>`:''}`;}).join('');
const svg=`<svg class="timeline-svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Histogramme empilé : nombre d’expressions politiques distinctes par période">${ticks.join('')}<text x="12" y="18" fill="#526879" font-size="12">Expressions</text>${bars}<text x="${width/2}" y="${height-12}" text-anchor="middle" fill="#526879" font-size="12">Temps (${filters.period==='quarter'?'trimestres':'mois'})</text></svg>`;
const legend=groups.map(k=>`<span class="timeline-key"><i aria-hidden="true" style="background:${color(k)}"></i>${e(label(k))} <small>(${model.series.get(k)})</small></span>`).join('');
return {svg,legend,groups};
}
export function wireTimeline(D,e,drawPositions){
const container=document.querySelector('#timelineChart');if(!container)return;
const filters=()=>({group:document.querySelector('#timelineGroup').value,period:document.querySelector('#timelinePeriod').value,party:document.querySelector('#timeparty').value,theme:document.querySelector('#timetheme').value,explicit:document.querySelector('#timelineDates').checked});
let model,criteria;const detail=document.querySelector('#timelineDetail');
function select(period,group){const entries=model.grouped.get(period)?.get(group)||[];const title=criteria.period==='month'?period:period.replace('-',' ');detail.innerHTML=`<h3>${e(title)} · ${entries.length} expression(s)</h3>`+drawPositions(entries);document.querySelector('.timeline-drilldown')?.scrollIntoView?.({behavior:'smooth',block:'nearest'});}
function draw(){criteria=filters();model=timelineBuckets(D,criteria);const count=document.querySelector('#timelineCount');const inferred=model.items.filter(x=>x.date_inferred).length;count.textContent=model.items.length+' expression(s) distincte(s), dont '+inferred+' datées par extraction présumée. Sources reprises non recomptées.';if(!model.items.length){container.innerHTML='<p class="muted">Aucune expression documentée avec ces filtres.</p>';document.querySelector('#timelineLegend').innerHTML='';detail.innerHTML='<p class="muted">Modifiez les filtres pour afficher des expressions.</p>';return;}
const graphic=timelineGraphic(D,model,criteria,e);container.innerHTML=graphic.svg;document.querySelector('#timelineLegend').innerHTML=graphic.legend;detail.innerHTML='<p class="muted">Cliquez sur un segment de barre, ou activez-le au clavier, pour voir les expressions et leurs sources.</p>';container.querySelectorAll('.timeline-segment').forEach(el=>{const fn=()=>select(el.dataset.period,el.dataset.group);el.addEventListener('click',fn);el.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();fn();}});});}
for(const id of ['timelineGroup','timelinePeriod','timeparty','timetheme','timelineDates'])document.querySelector('#'+id)?.addEventListener('change',draw);
draw();
}
