import {actorSummaries} from './actor-summaries.js?v=20261218-renaissance';
import {load,esc as e,safeUrl} from './data.js?v=20261218-renaissance';
import {axisMatches} from './axes.js?v=20261214-axes2';
import {timelinePage,wireTimeline} from './timeline.js?v=20261211-ux2';
const app=document.querySelector('#app');let D;const nav=[['home','Accueil'],['themes','Thématiques'],['parties','Partis'],['compare','Comparateur'],['network','Influence'],['timeline','Chronologie'],['signals','Signaux faibles'],['analyses','Analyses']];
const themeIcons={"nucleaire":"⚛️","eolien-en-mer":"🌊","eolien-terrestre":"🌬️","photovoltaique":"☀️","hydraulique":"💧","reseaux-electriques-et-grt":"⚡","grands-projets":"🏗️","interconnexions":"🌐","raccordement":"🔌","data-centers-et-ia":"🖥️","reindustrialisation":"🏭","electrification":"🔋","mobilite-electrique":"🚗","prix-de-lelectricite":"💶","marche-europeen":"🇪🇺","financement":"📊","souverainete-energetique":"🛡️","gouvernance-des-operateurs":"🏛️","ppe-et-snbc":"📅","sobriete":"🌱","flexibilite":"🔄","zan":"🌳"};Object.assign(themeIcons,{"adaptation-climatique":"🌡️","climatisation-et-froid":"❄️","geoenergie-geothermie":"♨️","prix-des-carburants":"⛽","ia-et-souverainete-numerique":"🤖","hydrogene-et-electrolyse":"🫧","ressources-en-eau":"💧"});const familyNames={production:'Production électrique',reseaux:'Réseaux et infrastructures',demande:'Demande électrique',economie:'Économie de l’énergie',gouvernance:'Gouvernance et souveraineté',transition:'Transition et planification'};const routeIcons={themes:'🧭',parties:'🏛️',actors:'👥',compare:'⚖️',network:'🕸️',timeline:'🗓️',signals:'📡',analyses:'📝',impacts:'⚡',sources:'📚'};

/* Titres éditoriaux : reformulation de la présentation uniquement.
 * Les verbatims, dates et sources du corpus restent inchangés. */
const revisedAnalysisTitles={
 "analyse-20261209-fracture-nucleaire":"Nucléaire : des positions opposées et des divergences au sein des partis",
 "analyse-20261209-enr-offshore":"Éolien terrestre et en mer : oppositions et incertitudes sur les appels d’offres",
 "analyse-20261209-prix-electricite":"Prix de l’électricité : un objectif commun, des solutions différentes",
 "analyse-20261209-lfi-terranova":"Terra Nova et LFI : distinguer les critiques, les réponses et les faits établis",
 "analyse-20261209-gouvernance-renationalisation":"Nationalisation et gouvernance : que prévoient les propositions ?",
 "analyse-20261209-energie-vs-alliance":"Alliances électorales : des rapprochements qui ne gomment pas les différences",
 "analyse-20261209-planification-electricite":"Planification énergétique : des objectifs proches, des méthodes différentes",
 "analyse-20261209-dc-souverainete":"Data centers : souveraineté numérique et demande croissante d’électricité",
 "analyse-20261209-financement-enr-nucleaire":"Financement de l’énergie : chiffres avancés, politiques publiques et filières",
 "analyse-20261209-etat-major-energie":"Énergie : qui prépare les programmes des partis ?",
 "analyse-20261209-offshore-territorial":"Éolien en mer : distinguer les oppositions locales des choix nationaux",
 "cb2-an-lr-contradiction":"LR : entre critiques des aides nationales et investissements régionaux",
 "cb2-an-glucksmann-souverainete":"Place publique : souveraineté énergétique, industrielle et technologique",
 "cb3-analysis-01":"LFI et Écologistes : accord énergétique annoncé, sans fusion des partis",
 "cb3-analysis-03":"Éolien en mer : des positions divergentes entre les principales formations politiques",
 "cb3-analysis-07":"IA et électricité : quelle place les partis donnent-ils à la sobriété ?",
 "cb3-analysis-10":"Fos-sur-Mer : une même controverse reprise dans trois publications",
 "cb3-analysis-11":"RN : distinguer les positions sur le nucléaire, la loi Hulot et la climatisation",
 "cb3-analysis-12":"Équipes énergie : distinguer les nominations publiques des rattachements supposés",
 "cb4-an-electrification-demande":"Électrification : véhicules ruraux, pompes à chaleur et récupération de chaleur"
};
const analysisTitle=x=>x?(revisedAnalysisTitles[x.id]||x.title||'Analyse'):'Analyse';
const expressionTitle=p=>{if(!p)return 'Déclaration';const detail=String(p.proposal||'').trim();const speaker=String(p.actor_label||'').trim();return detail?(speaker&&!detail.toLocaleLowerCase('fr').startsWith(speaker.toLocaleLowerCase('fr'))?speaker+' — '+detail:detail):(p.title||'Déclaration');};
const partyLabels={"rn":"RN","renaissance":"REN","ps":"PS–PP","lfi":"LFI–ÉCO","lr":"LR","pcf":"PCF","reconquete":"REC","horizons":"HOR","la-france-humaniste":"LFH","nouvelle-energie":"NE"};
const partyClass=function partyClass(pid,origin=''){if(!partyLabels[pid])return '';const src=String(origin||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return 'party-color'+(pid==='lfi'&&src.includes('ecologiste')?' origin-ecologistes':'')+(pid==='ps'&&src.includes('place publique')?' origin-place-publique':'');};
const partyInfo=function partyInfo(r,id){const x=r==='party'?D.parties.find(x=>x.id===id):r==='position'?D.positions.find(x=>x.id===id):r==='actor'?D.actors.find(x=>x.id===id):null;const pid=r==='party'?id:x?.party_id;const origin=r==='position'?x?.origin_organization:r==='actor'?(x?.appointments?.[0]?.organization||x?.origin_organization||''):'';return {x,pid,origin,acronym:partyLabels[pid]||''};};
const link=function link(r,id){return '#'+r+(id?'/'+encodeURIComponent(id):'');};
const a=function a(r,id,t){return `<a href="${link(r,id)}">${e(t)}</a>`;};
const citationLinks=function citationLinks(ids=[]){const sources=[...new Set(ids)].map(id=>D.sources.find(x=>x.id===id)).filter(Boolean);return sources.length?sources.map(x=>{const url=safeUrl(x.url);const title=e(x.publisher||x.title||'Source');return url?`<a href="${e(url)}" target="_blank" rel="noopener noreferrer" title="${e(x.title)}">↗ ${title}</a>`:`<a href="${link('source',x.id)}" title="${e(x.title)}">📄 ${title}</a>`}).join(''):'<small class="source-unverified">Source publique à confirmer</small>';};
const card=function card(r,id,t,subtitle=''){const theme=r==='theme'?D.themes.find(x=>x.id===id):null;const {x,pid,origin,acronym}=partyInfo(r,id);const icon=theme?themeIcons[id]||'⚡':routeIcons[r];const partyTheme=pid?partyClass(pid,origin):'';const badge=acronym?`<span class="party-badge" aria-label="Force politique : ${e(name('parties',pid))}">${e(acronym)}</span>`:'';const partiesClass=pid?` ${partyTheme} ${r==='position'?'expression-card':r==='actor'?'actor-card':'political-card'}`:'';const analysisCard=r==='analysis'?' analysis-card':'';t=r==='analysis'?analysisTitle(D.analyses.find(z=>z.id===id)):r==='position'?expressionTitle(D.positions.find(z=>z.id===id)):t;if(r==='position'){const dateMeta=x?.date?`<span class="expression-date">${e(x.date)}</span>`:'<span class="expression-date">Date à confirmer</span>';return `<article class="card ${partyTheme} expression-card" data-party="${e(pid||'')}"><div class="expression-top">${badge}${dateMeta}</div><h3><a class="expression-title" href="${link(r,id)}">${e(t)}</a><span class="arrow" aria-hidden="true">→</span></h3><small class="expression-description">${actorLink(x?.actor_id,x?.actor_label||actor(x))}${subtitle?' · '+e(subtitle):''}</small><div class="expression-citations">${citationLinks(x?.source_ids)}</div></article>`;}return `<a class="card ${theme?'theme-card family-'+e(theme.family):''} ${['themes','parties'].includes(r)&&!id?'entry-card':''}${partiesClass}${analysisCard}" ${pid?`data-party="${e(pid)}"`:''} href="${link(r,id)}">${acronym?`<span class="party-card-label">${badge}</span>`:''}${icon?`<span class="tile-icon" aria-hidden="true">${icon}</span>`:''}<h3>${e(t)} <span class="arrow" aria-hidden="true">→</span></h3><small>${e(theme?familyNames[theme.family]||subtitle:subtitle)}</small></a>`;};

const displayLabel=v=>{const t=String(v??'');const labels={'a-suivre':'À suivre','signal-a-surveiller':'À surveiller','analyse-documentee':'Analyse documentée','pending':'À confirmer','verified':'Vérifié','à vérifier':'À vérifier','a suivre':'À suivre','rn':'RN','lr':'LR','lfi':'LFI','pcf':'PCF','ps':'PS','hypothese':'Hypothèse','hypothese-a-tester':'Hypothèse à tester'};return labels[t.toLowerCase()]||t.replace(/^(.)/u,c=>c.toLocaleUpperCase('fr'));};
const disclosure=(title,body,cls='',open=false)=>'<details class="disclosure '+cls+'"'+(open?' open':'')+'><summary>'+e(title)+'</summary><div class="disclosure-content">'+body+'</div></details>';
function editorialBody(x,r){
 const raw=String(x.body||x.summary||'');
 if(r==='source'||r==='impact')return '<p class="document-text">'+e(raw)+'</p>';
 const labelMap=[[/^(CONSTATS DOCUMENTÉS|CONSTATS SOURCÉS|FAITS EXTRAITS DES SOURCES)$/i,'Constats documentés'],[/^LECTURE POLITIQUE$/i,'Lecture politique'],[/^À SUIVRE$/i,'À suivre'],[/^DATES$/i,'Dates à distinguer'],[/^COMPLÉMENT DOCUMENTÉ$/i,'Complément documenté']];
 const skip=/^(?:IMPLICATIONS(?:\s*\/\s*HYPOTHÈSES)?(?:\s+POUR RTE|\s+RTE)?|MÉTHODE|METHODE|LIMITES ET SUIVI(?:\s*\/\s*CONSÉQUENCES POSSIBLES POUR RTE)?)$/i;
 const important=/(?<![\p{L}\p{N}])(énergies? renouvelables?|nucléaire|éolien en mer|photovoltaïque|raccordement|data centers?|intelligence artificielle|décarbonation|électrification|moratoire|RTE|négaWatt|PPE3?|SNBC|EPR2?|souveraineté|sobriété|Rassemblement national|Les Écologistes|Place publique|LFI|RN|PS|PCF|LR)(?![\p{L}\p{N}])/giu;
 const emphasize=(txt)=>{
  important.lastIndex=0;
  let m,last=0,parts='',n=0;
  while((m=important.exec(txt))!==null){
   if(n>=2)break;
   parts+=e(txt.slice(last,m.index))+'<strong>'+e(m[0])+'</strong>';
   last=m.index+m[0].length;n++;
  }
  return parts+e(txt.slice(last));
 };
 const blocks=raw.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
 const result=[];
 for(const rawBlock of blocks){
  const found=rawBlock.match(/^([A-ZÉÈÀÂÊÎÔÙÛÇŒ/][A-ZÉÈÀÂÊÎÔÙÛÇŒ/\s-]{2,100})\s*[—–]\s*([\s\S]*)$/u);
  const title=found?found[1].trim():'',body=found?found[2].trim():rawBlock;
  if(skip.test(title)||/^(IMPLICATIONS|MÉTHODE|METHODE|LIMITES ET SUIVI)/i.test(title))continue;
  const heading=labelMap.find(([rx])=>rx.test(title))?.[1]||((title&&title.length<70)?title[0]+title.slice(1).toLocaleLowerCase('fr'):'');
  const phrases=body.split(/(?:\n(?=\s*(?:[-•]|\d+[.)]))|(?<=[.!?])\s+(?=[A-ZÀÂÉÈÊÎÏÔÙÛÇŒ«])|(?<=;)\s+(?=[A-Za-zÀÂÉÈÊÎÏÔÙÛÇŒàâéèêîïôùûçœ]))/u).map(v=>v.replace(/^\s*(?:[-•]|\d+[.)])\s*/,'').trim()).filter(Boolean);
  if(!phrases.length)continue;
  const content=phrases.length>1?'<ul class="editorial-points">'+phrases.map(p=>'<li>'+emphasize(p)+'</li>').join('')+'</ul>':'<p class="editorial-single">'+emphasize(phrases[0])+'</p>';
  result.push('<section class="editorial-block">'+(heading?'<h2>'+e(heading)+'</h2>':'')+content+'</section>');
 }
 return result.join('')||'<p class="document-text">'+e(raw)+'</p>';
}

const grid=x=>`<div class="grid">${x.join('')}</div>`;const empty=(s='Aucune information capitalisée à ce stade.')=>`<div class="empty">${e(s)}</div>`;const section=(t,x)=>`<h2>${e(t)}</h2>${x}`;const get=(k,id)=>D[k].find(x=>x.id===id);const name=(k,id)=>get(k,id)?.name||get(k,id)?.title||id||'Non renseigné';const actor=p=>p.actor_id?name('actors',p.actor_id):p.actor_label||name('parties',p.party_id);const actorLink=(id,label)=>{const x=id&&get('actors',id);return x&&x.actor_kind!=='organisation'?a('actor',id,label||x.name):e(label||x?.name||'Acteur non renseigné');};const positionActorLink=p=>actorLink(p.actor_id,p.actor_label||actor(p));const sort=xs=>[...xs].sort((a,b)=>(b.date||'').localeCompare(a.date||''));const pos=function pos(xs){return xs.length?grid(sort(xs).map(p=>card('position',p.id,p.title||p.proposal,`${p.origin_organization?p.origin_organization+' · ':''}${displayLabel(p.orientation)||'À qualifier'} · ${p.status==='verified'?'Verbatim contrôlé':'À confirmer'}`))):empty();};
const docs=function docs(ids=[]){const valid=ids.filter(id=>get('sources',id));return valid.length?'<div class="citation-list">'+valid.map(id=>a('source',id,name('sources',id))).join(' · ')+'</div>':empty('Source publique à confirmer pour cette information.');};
const related=(k,field,id)=>D[k].filter(x=>(x[field]||[]).includes(id));const verified=p=>p.status==='verified'&&p.source_ids?.length;const official=p=>verified(p)&&['programme','institutionnelle'].includes(p.scope);const partyPositions=(party,theme)=>D.positions.filter(p=>p.party_id===party&&p.theme_ids?.includes(theme));
const matrixPartyHeading=function matrixPartyHeading(p){return `<th class="party-table-heading party-color" data-party="${e(p.id)}"><span class="party-badge">${e(partyLabels[p.id]||'')}</span>${a('party',p.id,p.name)}</th>`;};
const partyCheckbox=function partyCheckbox(p){return `<label class="party-choice party-color" data-party="${e(p.id)}"><input type="checkbox" data-party="${e(p.id)}" checked> <span class="party-choice-text">${e(p.name)}</span></label>`;};
function matrix(parties,themes){return `<div class="scroll"><table><thead><tr><th>Thématique</th>${parties.map(p=>matrixPartyHeading(p)).join('')}</tr></thead><tbody>${themes.map(t=>`<tr><th>${a('theme',t.id,(themeIcons[t.id]||'⚡')+' '+t.name)}</th>${parties.map(p=>{const all=partyPositions(p.id,t.id),off=sort(all.filter(official)),groups=new Set(all.map(x=>x.origin_organization).filter(Boolean));const label=off.length?(displayLabel(off[0].orientation)||'À qualifier'):!all.length?'Non documentée':groups.size>1?'Expressions multiples à comparer':all.some(x=>x.scope==='programme'||x.scope==='institutionnelle')?'Proposition à vérifier':'Prises de parole individuelles';return `<td>${a('cross',p.id+'~'+t.id,label)}<small>${all.length} ${all.length===1?'prise de parole':'prises de parole'}</small></td>`}).join('')}</tr>`).join('')}</tbody></table></div>`}

function axisEntry(p){
 const origin=p.origin_organization||'';
 return `<li><div class="axis-entry-head"><span class="scope-origin ${partyClass(p.party_id,origin)}" data-party="${e(p.party_id||'')}"><span class="party-badge">${e(partyLabels[p.party_id]||'—')}</span></span><strong>${positionActorLink(p)}</strong><time>${e(p.date||'Date non renseignée')}</time></div><span class="axis-verification" data-status="${e(p.status)}">${p.status==='verified'?'Expression vérifiée':'À confirmer'}</span>${a('position',p.id,p.proposal||p.title||'Prise de parole documentée')}</li>`;
}
function axesBrowser(theme){
 const cards=(theme.axes||[]).map(axis=>{
  const result=axisMatches(D,theme.id,axis),xs=result.positions;
  const count=xs.length,confirmed=result.verifiedCount||0;
  const status=result.kind==='manual'?'Règle de repérage non définie':result.kind==='metadata'?'Repérage par les métadonnées':'Rapprochement lexical à confirmer';
  return `<article class="card axis-card"><div class="axis-card-head"><h3>${e(axis)}</h3><span class="axis-count">${count} ${count===1?'prise de parole repérée':'prises de parole repérées'}</span></div><p class="axis-status">${e(status)} · ${confirmed} ${confirmed===1?'déclaration vérifiée':'déclarations vérifiées'} ; ${count-confirmed} à confirmer</p>${count?`<ul class="axis-items">${xs.slice(0,2).map(axisEntry).join('')}</ul>${count>2?`<details class="axis-extra"><summary>Voir les ${count-2} autres prises de parole</summary><ul class="axis-items">${xs.slice(2).map(axisEntry).join('')}</ul></details>`:''}`:`<p class="axis-empty">Aucune correspondance répertoriée par la méthode actuelle ; cela ne signifie pas qu'aucune position n'existe.</p>`}</article>`;
 });
 return `<div class="axis-intro"><p>Les axes ci-dessous sont définis pour cette thématique et rapprochés des prises de parole disposant de références. Chaque expression conserve son statut « vérifiée » ou « à confirmer ». Les correspondances automatiques ne sont pas des classifications éditoriales validées.</p></div><div class="grid axis-grid">${cards.join('')}</div>
 <details class="axis-method"><summary>Comment ces axes sont-ils alimentés ?</summary><div><p><strong>1.</strong> L'axe est défini dans le référentiel thématique.</p><p><strong>2.</strong> Les prises de parole liées à cette thématique et disposant d'au moins une référence sont examinées, y compris celles dont l'attribution reste à confirmer ; leur statut est toujours indiqué.</p><p><strong>3.</strong> Une règle spécifique rapproche les mots des propositions et verbatims de l'axe. L'axe sur l'origine politique et la date utilise les métadonnées. Aucun rapprochement n'est inventé lorsqu'une règle manque.</p><p><strong>4.</strong> Pour un classement définitif, la correspondance doit être contrôlée à la source, puis enregistrée explicitement dans les données (identifiants d'axes). Une simple mention ne suffit pas à établir le soutien ou l'opposition.</p></div></details>`;
}
function analysisPreview(x){
 const first=String(x.body||x.summary||'').split(/\n\s*\n/)[0].replace(/^\s*[A-ZÉÈÀÊÙÂÎÔÛÇŒ /-]{3,110}\s*[—–]\s*/,'').trim();
 const cut=first.slice(0,175).replace(/\s+\S*$/,'');
 return first.length>175?(cut||first.slice(0,175))+'…':first;
}
const records=function records(k,xs=D[k]){return xs.length?grid(sort(xs).map(x=>card(({parties:'party',analyses:'analysis',sources:'source',actors:'actor',signals:'signal',impacts:'impact'})[k]||k,x.id,x.title||x.name||x.id,k==='actors'?x.role||'Fonction à préciser':k==='analyses'?analysisPreview(x):`${x.date||''} ${displayLabel(x.status)}`))):empty();};
const partyHeading=function partyHeading(pid,title,description='',origin=''){const name=partyLabels[pid]||'';return `<div class="party-heading ${partyClass(pid,origin)}" data-party="${e(pid||'')}">${name?`<span class="party-badge">${e(name)}</span>`:''}<h1>${e(title)}</h1>${description?`<p>${e(description)}</p>`:''}</div>`;};
function partyRoster(pid){
 const positions=D.positions.filter(p=>p.party_id===pid);
 const actorIds=new Set(positions.flatMap(p=>[p.actor_id,...(p.actor_ids||[])].filter(Boolean)));
 const actors=D.actors.filter(a=>a.party_id===pid&&a.actor_kind!=='organisation'&&actorIds.has(a.id)).sort((a,b)=>a.name.localeCompare(b.name,'fr'));
 return `<div class="party-people">${actors.length?`<p class="muted">${actors.length} personnalités ayant une expression documentée dans l’observatoire. Les autres profils restent conservés dans la base.</p>${grid(actors.map(a=>card('actor',a.id,a.name,a.role)))}`:empty('Aucune personnalité associée à une expression documentée pour cette formation.')}</div>`;
}

/* Une analyse multi-thématique n'est affichée dans une sélection qu'avec les
 * expressions explicitement rattachées à cette sélection, jamais avec son
 * commentaire transversal complet. */
/* Un auteur explicitement nommé peut être relié à sa fiche si le nom ET la formation
 * coïncident exactement, en l'absence de tout identifiant d'auteur conflictuel. */
const normalizePersonName=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').replace(/[’‘]/g,"'").replace(/[\s._–—-]+/g,' ').trim();
const positionMentionsActor=(p,id)=>{
 if(!id||!p)return false;
 if(p.actor_id===id||(p.actor_ids||[]).includes(id))return true;
 if(p.actor_id||(p.actor_ids||[]).length)return false;
 const a=get('actors',id);
 return Boolean(a&&a.actor_kind!=='organisation'&&a.party_id===p.party_id&&
 normalizePersonName(a.name).split(' ').length>=2&&
 normalizePersonName(a.name)===normalizePersonName(p.actor_label));
};
function scopedEvidence(x,context,first,second=''){
 if(!x||!first||!Array.isArray(x.position_ids))return [];
 if(context==='theme'&&!(x.theme_ids||[]).includes(first))return [];
 if(context==='party'&&!(x.party_ids||[]).includes(first))return [];
 if(context==='cross'&&(!(x.party_ids||[]).includes(first)||!(x.theme_ids||[]).includes(second)))return [];
 const ps=x.position_ids.map(id=>get('positions',id)).filter(Boolean);
 return ps.filter(p=>context==='theme'?(p.theme_ids||[]).includes(first):
  context==='party'?p.party_id===first:
  context==='actor'?positionMentionsActor(p,first):
  context==='cross'?p.party_id===first&&(p.theme_ids||[]).includes(second):false);
}
function scopedAnalysisCards(context,first,second=''){
 const values=D.analyses.map(x=>({x,positions:scopedEvidence(x,context,first,second)})).filter(v=>v.positions.length);
 if(!values.length)return '';
 return grid(values.map(({x,positions})=>{
  const scope=context==='cross'?['cross',first,second,x.id]:[context,first,x.id];
  const count=[...new Set(positions.flatMap(p=>p.source_ids||[]))].length;
  return `<a href="${link('analysis-scope',scope.join('~'))}" class="card analysis-card analysis-scope-card"><span class="analysis-scope-label">Analyse</span><h3>${e(analysisTitle(x))} <span class="arrow" aria-hidden="true">→</span></h3><small>${positions.length} expression(s) directement associée(s) · ${count} référence(s) dans ces expressions</small></a>`;
 }));
}
function analysisCategories(ids=[]){
 const names=[...new Set(ids)].map(id=>D.themes.find(t=>t.id===id)?.name).filter(Boolean);
 return `<p class="analysis-categories"><strong>Catégories concernées :</strong> ${names.length?e(names.join(' – ')):'Non renseignées'}</p>`;
}
function sourceAttribution(p){
 const pid=p.party_id||'',origin=p.origin_organization||'';
 const label=origin||name('parties',pid);
 return `<span class="scope-origin ${partyClass(pid,origin)}" data-party="${e(pid)}"><span class="party-badge" title="${e(label)}">${e(partyLabels[pid]||'—')}</span><span class="scope-party-name">${e(label)}</span></span>`;
}
function scopedAnalysisDetail(id){
 const [context,first,part3,part4]=id.split('~');
 const second=context==='cross'?part3:'';
 const x=get('analyses',context==='cross'?part4:part3);
 if(!x||!['theme','party','actor','cross'].includes(context))return '';
 const positions=scopedEvidence(x,context,first,second);
 if(!positions.length)return '';
 const label=context==='theme'?name('themes',first):context==='party'?name('parties',first):context==='actor'?name('actors',first):name('parties',first)+' · '+name('themes',second);
 const ids=[...new Set(positions.flatMap(p=>p.source_ids||[]))];
 const categories=context==='theme'?[first]:context==='cross'?[second]:[...new Set(positions.flatMap(p=>p.theme_ids||[]))].filter(t=>(x.theme_ids||[]).includes(t));
 return `<h1>${e(analysisTitle(x))}</h1><p class="scope-context">Sélection : <strong>${e(label)}</strong></p>${analysisCategories(categories)}<p class="muted">Cette vue n'affiche que les expressions directement reliées à la sélection. Les autres partis et thématiques traités dans l'analyse globale sont exclus de ce périmètre.</p>
 ${section('Éléments documentés dans cette sélection',`<div class="panel"><ul class="scope-observations">${sort(positions).map(p=>`<li class="scope-observation"><div class="scope-observation-meta">${sourceAttribution(p)}<strong class="scope-actor">${positionActorLink(p)}</strong><time class="scope-date">${e(p.date||'Date non renseignée')}</time></div><p>${a('position',p.id,p.proposal||p.title||'Expression documentée')}</p><div class="scope-source-links">${citationLinks(p.source_ids)}</div></li>`).join('')}</ul></div>`)}
 ${section('Expressions et sources du périmètre',pos(positions))}
 ${ids.length?disclosure('Références mobilisées ('+ids.length+')',citationLinks(ids),'associated-sources'):''}
 <p class="scope-global-link">L'analyse complète contient d'autres périmètres : ${a('analysis',x.id,'consulter la version transversale')}.</p>`;
}
function featuredAnalyses(xs){
 const [lead]=xs;
 if(!lead)return '<p class="muted">Aucune analyse disponible à ce stade.</p>';
 const sourceCount=(lead.source_ids||[]).length,positionCount=(lead.position_ids||[]).length;
 return `<div class="home-editorial-layout home-editorial-single"><a href="${link('analysis',lead.id)}" class="home-feature"><span class="home-feature-label">ANALYSE DOCUMENTÉE</span><h3>${e(analysisTitle(lead))}</h3><p>${e(analysisPreview(lead))}</p><span class="home-feature-proof">${positionCount} expression(s) reliée(s) · ${sourceCount} source(s) associée(s)</span><span class="home-feature-read">Explorer les constats et les preuves <span aria-hidden="true">→</span></span></a></div><p class="home-all-analyses"><a href="${link('analyses')}">Voir toutes les analyses →</a></p>`;
}
function changeFeed(){
 const items=sort(D.positions.filter(p=>verified(p)&&p.date&&!p.date_inferred)).slice(0,6);
 if(!items.length)return empty('Aucune déclaration vérifiée et précisément datée disponible.');
 return `<p class="home-method">Dernières expressions vérifiées, classées par date de déclaration. Une nouvelle expression ne constitue pas nécessairement un changement de doctrine.</p><div class="grid changes-feed">${items.map(p=>{const before=D.positions.filter(x=>x.id!==p.id&&x.party_id===p.party_id&&x.date&&x.date<p.date&&x.status==='verified'&&(x.theme_ids||[]).some(t=>(p.theme_ids||[]).includes(t))).length;return `<article class="card party-color ${partyClass(p.party_id,p.origin_organization)} change-card" data-party="${e(p.party_id||'')}"><div class="change-top"><span class="party-badge">${e(partyLabels[p.party_id]||name('parties',p.party_id))}</span><time class="change-date">${e(p.date)}</time></div><div class="change-icon" aria-hidden="true">📰</div><span class="change-tag">Expression vérifiée</span><h3><a href="${link('position',p.id)}">${e(p.title||p.proposal)} <span class="arrow" aria-hidden="true">→</span></a></h3><p class="change-actor">${positionActorLink(p)}</p><div class="change-evidence">${citationLinks(p.source_ids)}${before?`<a href="${link('party',p.party_id)}" class="change-previous">Comparer avec ${before} expression(s) antérieure(s) ↗</a>`:''}</div></article>`}).join('')}</div><p class="home-all-analyses"><a href="${link('timeline')}">Consulter la chronologie complète →</a></p>`;
}
function searchPanel(){
 return `<section class="search-panel" aria-label="Recherche transversale"><h2>Rechercher dans l'observatoire</h2><p>Retrouvez directement une déclaration, une analyse, un acteur, un parti, une thématique ou une source.</p><div class="search-controls"><label for="globalSearch">Mots-clés</label><input id="globalSearch" type="search" autocomplete="off" placeholder="Ex. nucléaire, raccordement, RN…" aria-controls="globalResults"><label for="globalType">Type</label><select id="globalType"><option value="">Tous les contenus</option><option value="positions">Expressions</option><option value="analyses">Analyses</option><option value="actors">Acteurs</option><option value="parties">Partis</option><option value="themes">Thématiques</option><option value="sources">Sources</option></select></div><div id="globalResults" aria-live="polite"><p class="muted">Saisissez un terme pour afficher les résultats.</p></div></section>`;
}
function wireSearch(){
 const input=document.querySelector('#globalSearch'),type=document.querySelector('#globalType'),out=document.querySelector('#globalResults');
 if(!input||!type||!out)return;
 const types={positions:['position','Expression'],analyses:['analysis','Analyse'],actors:['actor','Acteur'],parties:['party','Parti'],themes:['theme','Thématique'],sources:['source','Source']};
 const normalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const update=()=>{
  const q=normalize(input.value).trim(),terms=q.split(/\s+/).filter(Boolean);
  if(!terms.length){out.innerHTML='<p class="muted">Saisissez un terme pour afficher les résultats.</p>';return;}
  const results=[];
  for(const [kind,[route,label]] of Object.entries(types)){
   if(type.value&&type.value!==kind)continue;
   for(const x of D[kind]){
    const text=[x.title,x.name,x.proposal,x.summary,x.body,x.arguments,x.quote,x.actor_label,x.publisher,x.role,x.description,(x.theme_ids||[]).map(id=>name('themes',id)).join(' '),x.party_id?name('parties',x.party_id):''].filter(Boolean).join(' ');
    const title=kind==='analyses'?analysisTitle(x):kind==='positions'?expressionTitle(x):(x.title||x.name||x.proposal||x.id);
    if(terms.every(t=>normalize(text).includes(t)))results.push({kind,route,label,x,title,priority:normalize(title).includes(q)?0:1});
   }
  }
  results.sort((a,b)=>a.priority-b.priority||String(b.x.date||'').localeCompare(String(a.x.date||'')));
  const visible=results.slice(0,25);
  out.innerHTML=`<p class="search-count">${results.length} résultat(s)${results.length>25?' · 25 premiers affichés':''}</p>`+(visible.length?`<div class="search-results">${visible.map(v=>`<a href="${link(v.route,v.x.id)}" class="search-hit"><span class="search-kind">${v.label}</span><strong>${e(v.title)}</strong><small>${e(v.x.date||v.x.publisher||'')}</small></a>`).join('')}</div>`:'<p class="muted">Aucun résultat : essayez un autre terme ou retirez le filtre.</p>');
 };
 input.addEventListener('input',update);type.addEventListener('change',update);
}
function analysisEvidence(x){
 const positions=(x.position_ids||[]).map(id=>get('positions',id)).filter(Boolean);
 const sources=(x.source_ids||[]).map(id=>get('sources',id)).filter(Boolean);
 return `<details class="analysis-evidence"><summary>Vérifier les éléments d'analyse (${sources.length} source(s), ${positions.length} expression(s))</summary><div class="analysis-evidence-content"><p>Les références permettent de consulter les documents à l'origine de la synthèse, sans présumer que toutes les interprétations sont établies.</p>${sources.length?`<div class="evidence-links">${citationLinks(sources.map(v=>v.id))}</div>`:'<p class="muted">Aucune source associée dans les données.</p>'}</div></details>`;
}
function home(){
 const top=[...D.analyses].filter(x=>x.source_ids?.length).slice(-4).reverse();
 return `<div class="hero"><small>PRÉSIDENTIELLE 2027 · VEILLE STRATÉGIQUE</small><h1>Comprendre l’essentiel, explorer les preuves</h1><p>Parcourez les partis, les thématiques et les outils d'analyse, puis consultez les synthèses et les sources vérifiables.</p></div>
 ${section('Explorer l’observatoire',grid([card('themes',null,'Par thématique','Comprendre et comparer les positions sur un enjeu'),card('parties',null,'Par force politique','Analyses, déclarations et personnalités ayant pris position')]))}
 ${section('Accès transversaux',grid(nav.filter(([r])=>['compare','network','timeline','signals','analyses'].includes(r)).map(([r,t])=>card(r,null,t))))}
 ${searchPanel()}
 ${section('Ce qui a changé · Dernières expressions documentées',changeFeed())}
 ${section('À la une · Analyses documentées',featuredAnalyses(top))}`;
}
function compare(){return `<h1>Comparateur politique</h1><p>La matrice affiche la dernière expression officielle vérifiée disponible, et non une doctrine consolidée automatiquement.</p><div class="compare-filters"><details class="disclosure filter-panel" open><summary>Forces politiques</summary><div class="disclosure-content checks">${D.parties.map(p=>partyCheckbox(p)).join('')}</div></details><details class="disclosure filter-panel" open><summary>Thématiques</summary><div class="disclosure-content checks">${D.themes.map((t,i)=>`<label><input type="checkbox" data-theme="${e(t.id)}" ${i<5?'checked':''}> ${e(t.name)}</label>`).join('')}</div></details></div><div id="matrix"></div>`}
function sourceBrowser(){
 const sources=[...D.sources].sort((a,b)=>(b.date||b.found_at||'').localeCompare(a.date||a.found_at||''));
 const categories=[...new Set(sources.map(x=>x.kind).filter(Boolean))].sort();
 const kinds=categories.map(t=>'<option value="'+e(t)+'">'+e(t)+'</option>').join('');
 const rows=sources.map(x=>'<a class="card source-result" data-kind="'+e(x.kind||'')+'" href="'+link('source',x.id)+'"><h3>'+e(x.title)+'</h3><small>'+e(x.publisher||'Éditeur non renseigné')+' · '+e(x.kind||'Référence documentaire')+' · '+(x.date?'Publication : '+e(x.date):x.found_at?'Collecte : '+e(x.found_at.slice(0,10)):'Date inconnue')+'</small></a>').join('');
 return '<p>'+D.audit.length+' ressources de veille examinées ligne par ligne, tous lots confondus, avec les références historiques et leurs justificatifs. Les dates de collecte ne sont pas assimilées aux dates de publication.</p><div class="toolbar"><input id="sourceSearch" type="search" placeholder="Rechercher une source, un éditeur ou un événement…" aria-label="Rechercher une source"><select id="sourceKind"><option value="">Tous les types</option>'+kinds+'</select></div><p class="muted" id="sourceCount">'+sources.length+' sources</p><div id="sourceResults" class="grid">'+rows+'</div><details class="panel"><summary>Consulter les décisions de qualification et de dédoublonnage des ressources</summary><div class="scroll"><table><thead><tr><th>Lot</th><th>Ligne</th><th>Catégorie</th><th>Ensemble</th><th>Décision</th></tr></thead><tbody>'+D.audit.map(x=>'<tr><td>'+e(x.batch_label||'Lot 1')+'</td><td>'+e(x.row)+'</td><td>'+e(x.category)+'</td><td>'+e(x.event_group)+'</td><td>'+a('source',x.source_id,x.decision)+'</td></tr>').join('')+'</tbody></table></div></details>';
}
function network(){
 const good=D.relations.filter(r=>r.status==='verified'&&r.source_ids?.length&&get('actors',r.from_id)&&get('actors',r.to_id));
 if(!good.length)return '<h1>Réseaux d’influence</h1>'+empty('Aucun lien suffisamment documenté à ce stade.');
 const parties=[...D.parties].sort((a,b)=>{const preferred=['lfi','ps'];const ai=preferred.indexOf(a.id),bi=preferred.indexOf(b.id);return (ai>=0?ai:-1)===(bi>=0?bi:-1)?a.name.localeCompare(b.name,'fr'):ai>=0?bi>=0?ai-bi:-1:1;});
 const byParty=new Map();
 for(const r of good){const a=get('actors',r.from_id),b=get('actors',r.to_id),pid=a.party_id||b.party_id;if(!byParty.has(pid))byParty.set(pid,[]);byParty.get(pid).push(r);}
 const originsToShow=new Set(['lfi','ps']);
 const relation=(r,pid)=>{
  const target=get('actors',r.to_id);
  const from=get('actors',r.from_id);
  const d=r.date||r.source_date||'';
  const origin=originsToShow.has(pid)?target.origin_organization||'':'';
  const typeLabel=r.relationship_kind==='alliance-annoncee'?'Accord annoncé':r.relationship_kind==='campagne-commune'?'Campagne commune':'';
  const detailTitle=(r.source_ids?.length||0)>1?'Sources ('+r.source_ids.length+')':'Source';
  return `<article class="influence-edge"><div class="influence-arrow" aria-hidden="true">↓</div><div class="influence-person">${actorLink(target.id,target.name)}</div>${origin&&from.origin_organization!==origin?`<small class="influence-origin">${e(origin)}</small>`:''}<p class="influence-type">${typeLabel?`<strong>${e(typeLabel)} · </strong>`:''}${e(r.type)}</p>${d?`<p class="influence-date">${e(d)}</p>`:''}<details class="influence-source-toggle"><summary>${detailTitle}</summary><div class="influence-evidence">${citationLinks(r.source_ids)}</div></details></article>`;
 };
 const actorCard=(from,links,pid)=>{
  const x=get('actors',from);
  return `<section class="influence-group ${partyClass(pid,x.origin_organization||'')}" data-party="${e(pid)}"><div class="influence-head">${partyLabels[pid]?`<span class="party-badge">${e(partyLabels[pid])}</span>`:''}<h2>${actorLink(x.id,x.name)}</h2></div><div class="influence-relations">${links.map(r=>relation(r,pid)).join('')}</div></section>`;
 };

 const candidateIds=new Set(['lfi-jean-luc-melenchon','lfi-marine-tondelier','ps-raphael-glucksmann','renaissance-gabriel-attal','horizons-edouard-philippe','lr-bruno-retailleau','rn-marine-le-pen','rn-julien-sanchez','pcf-fabien-roussel','nouvelle-energie-david-lisnard','reconquete-eric-zemmour','la-france-humaniste-dominique-de-villepin']);
 const labels={alliances:'Alliance et coopération',candidat:'Candidat principal et équipe',parti:'Parti et instances',autres:'Collaborations et expertises'};
 const categoryOf=r=>{
  if(['alliance-annoncee','campagne-commune'].includes(r.relationship_kind))return 'alliances';
  const from=get('actors',r.from_id);
  if(from.actor_kind==='organisation')return 'parti';
  if(candidateIds.has(r.from_id))return 'candidat';
  return 'autres';
 };
 const panels=parties.map(p=>{
  const links=byParty.get(p.id)||[];
  if(!links.length)return '';
  const categories=new Map();
  for(const key of ['candidat','parti','alliances','autres'])categories.set(key,[]);
  for(const r of links)categories.get(categoryOf(r)).push(r);
  const secondary=[...categories].filter(([,xs])=>xs.length).map(([category,relatedLinks])=>{
   const grouped=new Map();
   for(const r of relatedLinks){if(!grouped.has(r.from_id))grouped.set(r.from_id,[]);grouped.get(r.from_id).push(r);}
   const cards=[...grouped].sort(([ia],[ib])=>get('actors',ia).name.localeCompare(get('actors',ib).name,'fr')).map(([id,arr])=>actorCard(id,arr,p.id));
   return `<details class="influence-subfold"><summary><span>${e(labels[category])}</span><small>${relatedLinks.length} liens</small></summary><div class="influence-grid">${cards.join('')}</div></details>`;
  }).join('');
  return `<details class="influence-fold ${partyClass(p.id)}" data-party="${e(p.id)}"><summary><span class="influence-fold-heading">${partyLabels[p.id]?`<span class="party-badge">${e(partyLabels[p.id])}</span>`:''}<strong>${e(p.name)}</strong></span><small>${links.length} liens</small></summary><div class="influence-subsections">${secondary}</div></details>`;
 }).join('');
 const doc=D.analyses.find(x=>x.id==='cb4-an-rte-negawatt');
 return `<h1>Réseaux d’influence</h1><p class="influence-simple-intro"><strong>${good.length} relations sourcées.</strong> Ouvrez un parti, puis une catégorie pour consulter les liens. Les nominations et collaborations ne prouvent pas à elles seules une influence sur les programmes.</p>${panels}${doc?`<p class="influence-further">${a('analysis',doc.id,'Références intellectuelles et inspirations revendiquées')}</p>`:''}`;
}

/* Sources propres à une fiche projet : ne pas les transformer en expressions politiques. */

/* Une fiche doit lire comme une analyse : proposition d'abord, statut et sources
 * consultables à la demande. Les expressions originales ne sont pas enrichies
 * par des interprétations non étayées. */
function positionStatementPoints(p){
 const raw=String(p.proposal||p.title||'').trim();
 if(!raw)return [];
 const pieces=raw.split(/;\s+|\s+et\s+(?=(?:conteste|réaffirme|refuse|demande|défend|soutient|propose|souhaite|appelle|préconise|critique|rejette|annonce|réclame|privilégie|conditionne)\b)/iu).map(v=>v.trim()).filter(Boolean);
 return (pieces.length>1&&pieces.length<5?pieces:[raw]).map(t=>t.charAt(0).toLocaleUpperCase('fr')+t.slice(1));
}
function profilePointText(raw){
 const t=String(raw||'');
 const pattern=/(?<![\p{L}\p{N}])(nucléaire|énergies? renouvelables?|éolien en mer|data centers?|IA|intelligence artificielle|raccordement|souveraineté|sobriété|moratoire|RTE|EPR2?|PPE|SNBC|LFI|RN|PS|PCF|LR)(?![\p{L}\p{N}])/giu;
 let out='',last=0,count=0,match;
 while((match=pattern.exec(t))&&count<2){out+=e(t.slice(last,match.index))+'<strong>'+e(match[0])+'</strong>';last=match.index+match[0].length;count++;}
 return out+e(t.slice(last));
}
function positionDetailTitle(p){
 return String(p.proposal||p.title||'Prise de position').trim();
}
function positionEvidence(p){
 const ids=(p.source_ids||[]).filter(id=>get('sources',id));
 return `<details class="analysis-evidence detail-evidence"><summary>Consulter les sources (${ids.length})</summary><div class="analysis-evidence-content"><div class="detail-source-list"><div class="evidence-links">${citationLinks(ids)}</div></div></div></details>`;
}
function positionEditorialPage(p){
 const verified=p.status==='verified';
 const speaker=String(p.actor_label||actor(p)||'Auteur non renseigné');
 const org=p.origin_organization||'';
 const items=positionStatementPoints(p);
 const tags=(p.theme_ids||[]).map(t=>get('themes',t)).filter(Boolean);
 const badge=`<span class="scope-origin ${partyClass(p.party_id,org)}" data-party="${e(p.party_id||'')}"><span class="party-badge">${e(partyLabels[p.party_id]||(p.scope==='collective parlementaire'?'COLL.':'IND.'))}</span><span class="scope-party-name">${e(org||name('parties',p.party_id))}</span></span>`;
 const speakerLink=actorLink(p.actor_id,speaker);
 const cosigners=[...new Set(p.actor_ids||[])].map(id=>get('actors',id)).filter(Boolean);
 const cosignersHtml=cosigners.length?`<div class="detail-cosigners"><strong>${p.scope==='collective parlementaire'?'Signataires suivis dans l’observatoire':'Signature identifiée'} :</strong> ${cosigners.map(x=>a('actor',x.id,x.name)).join(' · ')}</div>`:'';
 const meta=`<div class="detail-attribution">${badge}<strong class="detail-speaker">${speakerLink}</strong><span class="detail-status" data-status="${e(p.status||'pending')}">${verified?'Expression vérifiée':'À confirmer'}</span><span class="detail-date">${p.date_display?e(p.date_display):(p.date?e(p.date):'Date non renseignée')}${p.date_inferred&&!p.date_display?' · date de publication à préciser':''}</span></div>`;
 const points=items.length?`<ul class="editorial-points">${items.map(t=>`<li>${profilePointText(t)}</li>`).join('')}</ul>`:'<p class="muted">Aucune proposition renseignée dans le corpus.</p>';
 const chronology=p.source_note?`<p class="detail-chronology-note"><strong>Précision de qualification :</strong> ${e(p.source_note)}</p>`:'';
 const quote=p.quote?`<section class="editorial-block detail-quote-block"><h2>${verified?'Verbatim documenté':'Extrait retranscrit dans le corpus'}</h2><blockquote>${e(p.quote)}</blockquote>${!verified?'<p class="detail-caution">Formulation non encore recoupée avec la source primaire.</p>':''}</section>`:'';
 const analyses=D.analyses.filter(x=>(x.position_ids||[]).includes(p.id));
 return `<h1 class="detail-editorial-title">${e(positionDetailTitle(p))}</h1>
 <article class="panel editorial-panel documented-profile position-editorial-panel">
 ${meta}${cosignersHtml}${analysisCategories(p.theme_ids||[])}
 <section class="editorial-block"><h2>${verified?'Constats documentés':'Position rapportée dans le corpus'}</h2>${points}</section>
 ${chronology}
 ${quote}
 ${positionEvidence(p)}
 </article>
 ${analyses.length?section('Analyses associées à cette expression',records('analyses',analyses)):''}`;
}
function actorTopics(expressions){
 return [...new Set(expressions.flatMap(p=>p.theme_ids||[]))].map(id=>get('themes',id)?.name).filter(Boolean).slice(0,3);
}
function actorIdentity(x,expressions){
 const appointments=x.appointments||[];
 const org=x.origin_organization||appointments.find(a=>a.organization&&a.organization!==x.party_id)?.organization;
 const label=org||({rn:'Rassemblement national',lr:'Les Républicains',pcf:'Parti communiste français'})[x.party_id]||(x.party_id?name('parties',x.party_id):'');
 const badge=partyLabels[x.party_id];
 const affiliation=label&& !['lfi-hendrik-davi','lfi-lisa-belluco','lfi-hendrik-davi-et-lisa-belluco'].includes(x.id)?`<span class="scope-origin ${partyClass(x.party_id,org||'')}" data-party="${e(x.party_id||'')}">${badge&&badge!==label?`<span class="party-badge">${e(badge)}</span>`:''}<span class="scope-party-name">${e(label)}</span></span>`:'';
 let role=/^Intervenant (politique — expression sectorielle|extérieur aux forces politiques suivies)$/.test(x.role)?'':x.role;
 if(appointments.length&&x.status==='à vérifier'){
  const roles=appointments.filter(a=>a.scope!=='Mention dans la cartographie'&&a.role);
  if(roles.length)role=[...new Set(roles.map(a=>[a.scope,a.role].filter(Boolean).join(' — ')))].slice(0,2).join(' · ');
  if(role)role+=' (à confirmer)';
 }
 const themes=actorTopics(expressions);
 if(campaignRoles[x.id])role=campaignRoles[x.id];
 if(role==='Expression sectorielle documentée')role='';
 if(!role&&label&&expressions.some(p=>p.status==='verified'))return `<div class="detail-attribution">${affiliation}</div>`;
 const summary=role||(themes.length?'Sujets abordés : '+themes.join(' · '):'Fonction non renseignée');
 return `<div class="detail-attribution">${affiliation}<span class="detail-speaker">${e(summary)}</span></div>`;
}
const campaignRoles={
 'rn-jean-philippe-tanguy':'Responsable du pôle économie et finances de la campagne · Énergie (à confirmer)',
 'lfi-cyrielle-chatelain':'Les Écologistes · Cosignataire de la proposition de résolution n° 3293',
 'lfi-manuel-bompard':'Coordonnateur de LFI et directeur de campagne de Jean-Luc Mélenchon',
 'lfi-matthias-tavel':'Chef de file parlementaire sur la programmation énergétique et l’éolien en mer en 2025',
 'renaissance-sandrine-le-feur':'Responsable du pôle Production et transformation écologique auprès de Gabriel Attal',
 'renaissance-jean-luc-fugit':'Ambassadeur thématique Énergie auprès de Gabriel Attal',
 'horizons-anne-cecile-violland':'Membre de l’équipe « Grandes transitions » d’Édouard Philippe',
 'rn-alexandre-loubet':'Coordinateur du pôle Industrie et Énergie de la campagne de Marine Le Pen',
 'ps-boris-vallaud':'Conseiller spécial de Raphaël Glucksmann',
 'ps-aurore-lalucq':'Coprésidente de Place publique et porte-parole de la campagne de Raphaël Glucksmann',
 'ps-olivier-faure':'Premier secrétaire du PS et membre du comité politique de campagne de Raphaël Glucksmann',
 'lfi-marine-tondelier':'Secrétaire nationale des Écologistes, chargée des négociations de l’accord annoncé avec LFI',
 'ps-raphael-glucksmann':'Coprésident de Place publique et candidat à la présidentielle pour le PS et Place publique',
 'renaissance-agnes-pannier-runacher':'Copilote avec Paul Midy le projet de campagne de Gabriel Attal (annonce de septembre 2026)',
 'horizons-agnes-firmin-le-bodo':'Intervient pour l’équipe d’Édouard Philippe sur les questions maritimes',
 'lr-daniel-fesquel':'Intervient pour l’équipe de Bruno Retailleau sur les questions maritimes',
 'rn-herve-de-lepinau':'Intervient pour l’équipe de Marine Le Pen sur les questions maritimes'
};
const bregeonProfiles=['renaissance-maud-bregeon','horizons-maud-bregeon','independant-maud-bregeon'];
function actorEditorialPage(x){
 const ids=bregeonProfiles.includes(x.id)?bregeonProfiles:[x.id];
 const expressions=sort(D.positions.filter(p=>ids.some(id=>positionMentionsActor(p,id))));
 const linked=new Map(expressions.map(p=>[p.id,p]));
 const identity=ids.length>1?{...x,party_id:null,origin_organization:'',appointments:[],role:'',status:''}:x;
 const relations=D.relations.filter(r=>ids.includes(r.to_id)&&r.status==='verified');
 const sourceIds=[...new Set([...expressions,...relations,...ids.map(id=>get('actors',id)).filter(Boolean)].flatMap(p=>p.source_ids||[]))].filter(id=>get('sources',id));
 const refs=ps=>[...new Set(ps.flatMap(p=>p.source_ids||[]))].filter(id=>sourceIds.includes(id)).map(id=>{
  const n=sourceIds.indexOf(id)+1;
  return `<button type="button" data-reference="${n}" aria-label="Source ${n}" title="${e(get('sources',id).title)}">[${n}]</button>`;
 }).join(' ');
 const groups=[[],[],[]];
 const covered=new Set();
 for(const entry of actorSummaries){
  const ps=entry.ids.map(id=>linked.get(id));
  if(!ps.every(Boolean))continue;
  entry.ids.forEach(id=>covered.add(id));
  const group=ps.every(p=>p.status==='verified')?(entry.collective?1:0):2;
  const prefix=entry.collective&&group===2?'Position collective · ':'';
  groups[group].push(`<div class="actor-line"><dt>${e(entry.topic)}</dt><dd>${prefix}${e(entry.text)} ${refs(ps)}</dd></div>`);
 }
 // Une nouvelle expression reste accessible avant la prochaine synthèse éditoriale.
 for(const p of expressions.filter(p=>!covered.has(p.id))){
  const collective=p.scope?.includes('collective')||p.actor_id!==x.id&&!ids.includes(p.actor_id);
  const group=p.status==='verified'?(collective?1:0):2;
  groups[group].push(`<div class="actor-line"><dt>${e(name('themes',p.theme_ids?.[0]))}</dt><dd>${a('position',p.id,(collective?(p.actor_label||'Position collective')+' · ':'')+(p.proposal||p.title))} ${refs([p])}</dd></div>`);
 }
 const block=(i,title)=>groups[i].length?`<section class="actor-topics"><h2>${title}</h2><dl>${groups[i].join('')}</dl></section>`:'';
 const onlyPending=groups[2].length&&!groups[0].length&&!groups[1].length;
 const topics=onlyPending&&(campaignRoles[x.id]||(identity.role&&!identity.role.startsWith('Intervenant ')&&identity.role!=='Expression sectorielle documentée'))?actorTopics(expressions):[];
 const pending=groups[2].length?`<details class="analysis-evidence actor-pending"><summary>À confirmer</summary><div class="analysis-evidence-content"><p>Ces éléments restent à vérifier auprès des sources originales.</p><dl>${groups[2].join('')}</dl></div></details>`:'';
 const sources=sourceIds.map((id,i)=>{
  const s=get('sources',id),url=safeUrl(s.url);
  return `<li id="actor-ref-${i+1}" tabindex="-1">${url?`<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(s.title||s.publisher||'Source')} ↗</a>`:a('source',id,s.title||s.publisher||'Source')}</li>`;
 }).join('');
 const evidence=`<details class="analysis-evidence detail-evidence actor-refs"><summary>Consulter les sources (${sourceIds.length})</summary><div class="analysis-evidence-content">${sources?'<ol>'+sources+'</ol>':citationLinks([])}</div></details>`;
 return `<h1 class="detail-editorial-title">${e(x.name)}</h1>
 <article class="panel editorial-panel documented-profile actor-editorial-panel">
 ${actorIdentity(identity,expressions)}
 ${topics.length?'<p class="actor-preview">Sujets abordés : '+e(topics.join(' · '))+'</p>':''}
 ${block(0,'Expressions vérifiées')}${block(1,'Positions collectives')}${pending}${evidence}
 </article>`;
}
app.addEventListener('click',event=>{
 const ref=event.target.closest('.actor-line [data-reference]');
 if(!ref)return;
 event.preventDefault();
 const details=app.querySelector('.actor-refs');
 details.open=true;
 const item=details.querySelector('#actor-ref-'+ref.dataset.reference);
 item.focus({preventScroll:true});
 item.scrollIntoView({block:'center'});
});
function projectReferenceLinks(refs=[]){
 const links=refs.map(ref=>{const url=safeUrl(ref.url);return url?`<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(ref.label||'Source')} ↗</a>`:''}).filter(Boolean);
 return links.length?`<div class="project-research-sources">${links.join('')}</div>`:'';
}
function projectDocumentaryContext(p){
 const c=p.documentary_context;
 if(!c)return '';
 const facts=(c.facts||[]).map(x=>`<article class="project-research-fact"><span class="project-research-label">${e(x.label)}</span><strong>${e(x.value)}</strong><p>${e(x.detail)}</p>${projectReferenceLinks(x.references)}</article>`).join('');
 const points=(c.watchpoints||[]).map(x=>`<article class="project-research-vigilance"><h3>${e(x.title)}</h3><p>${e(x.description)}</p>${projectReferenceLinks(x.references)}</article>`).join('');
 const origin=safeUrl(c.origin_url);
 return `<section class="project-research" aria-label="Repères documentés issus de la cartographie Golfe de Gascogne">
  <div class="project-research-heading"><div><h2>Repères documentés sur le projet</h2><p class="project-research-date">État du corpus source : ${e(c.as_of||'date non précisée')}</p></div>${origin?`<a href="${e(origin)}" target="_blank" rel="noopener noreferrer" class="project-research-link">Consulter la cartographie source ↗</a>`:''}</div>
  <p class="project-research-intro">${e(c.introduction||'')}</p>
  <div class="project-research-grid">${facts}</div>
  ${points?`<details class="project-research-fold"><summary>Oppositions locales, contentieux et points de vigilance (${(c.watchpoints||[]).length})</summary><div class="project-research-watchpoints">${points}</div></details>`:''}
  ${c.caveat?`<p class="project-research-caveat">${e(c.caveat)}</p>`:''}
 </section>`;
}
function projectBrowser(){
const rows=(type)=>D.projects.filter(p=>p.type===type).map(p=>{const n=(p.position_ids||[]).filter(id=>get('positions',id)).length;return `<a class="project-card" href="${link('project',p.id)}"><span class="project-card-top"><span class="project-kind">${p.type==='reseau-rte'?'Projet de réseau RTE':'Site de data center'}</span><span class="project-evidence ${n?'has-evidence':''}">${n?n+' expression(s) explicitement liées':'Aucune expression nominative'}</span></span>${p.documentary_context?'<span class="project-research-available">Repères documentaires complémentaires</span>':''}<h3>${e(p.name)} <span aria-hidden="true">→</span></h3><p>${e(p.area||'')}</p><small>${e(p.description||'')}</small></a>`}).join('');
return `<p class="project-intro">Suivi des prises de position des candidats, équipes de campagne et formations sur des projets nommément identifiés. <strong>Une déclaration générale sur le nucléaire, les data centers ou les lignes électriques n'est pas assimilée à une position sur un projet particulier.</strong></p><div class="project-heading"><h2>Projets du réseau de transport RTE</h2><span>8 projets</span></div><div class="projects-grid">${rows('reseau-rte')}</div><div class="project-heading"><h2>Sites de data centers</h2><span>7 entrées territoriales</span></div><div class="projects-grid">${rows('data-center')}</div><p class="muted project-note">Dunkerque et Loon-Plage sont deux sites distincts regroupés ici pour la navigation territoriale. Landes de Gascogne et Golfe de Gascogne sont deux projets différents. Les fiches sans expression nominative restent ouvertes à la veille.</p>`;
}
function projectDetail(p){
const posIds=(p.position_ids||[]).filter(id=>get('positions',id));
const availableSources=(p.source_ids||[]).filter(id=>get('sources',id));
const official=safeUrl(p.official_url);
return `<nav class="project-back">${a('theme','grands-projets','← Tous les grands projets')}</nav><div class="project-profile"><span class="project-kind">${p.type==='reseau-rte'?'Réseau de transport RTE':'Site de data center'}</span><h1>${e(p.name)}</h1><p class="project-area">${e(p.area||'Localisation à préciser')}</p><p>${e(p.description||'')}</p>${official?`<a href="${e(official)}" target="_blank" rel="noopener noreferrer" class="project-official">Consulter la référence institutionnelle ↗</a>`:''}</div>${section('Expressions politiques concernant ce projet',posIds.length?pos(posIds.map(id=>get('positions',id))):empty('Aucune expression politique directement attribuable à ce projet dans les sources intégrées. Cela ne signifie ni soutien ni opposition des formations politiques.'))}${projectDocumentaryContext(p)}${availableSources.length?disclosure('Sources associées ('+availableSources.length+')',docs(availableSources),'associated-sources'):''}<div class="project-tip">Les positions générales sur les infrastructures restent consultables dans les autres thématiques, sans attribution automatique à ce projet.</div>`;
}

/* Navigation interne : les clics créent de vraies entrées d'historique.
 * Un accès direct sans page antérieure dans l'observatoire revient à l'accueil. */
const navIndex=()=>Number(window.history.state?.observatoireIndex)||0;
function updateBackNavigation(){
 const btn=document.querySelector('#navBack');if(!btn)return;
 const canBack=navIndex()>0,atHome=!location.hash||location.hash==='#home';
 btn.disabled=!canBack&&atHome;
 btn.setAttribute('aria-label',canBack?'Retour à la page précédente':'Retour à l’accueil');
 btn.title=canBack?'Revenir à la page précédente':'Revenir à l’accueil';
 btn.innerHTML=canBack?'<span aria-hidden="true">←</span> Retour':'<span aria-hidden="true">⌂</span> Accueil';
}
function configureNavigation(){
 const existing=window.history.state||{};
 window.history.replaceState({...existing,observatoireIndex:navIndex()},'',location.href);
 document.addEventListener('click',ev=>{
  if(ev.defaultPrevented||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
  const target=ev.target instanceof Element?ev.target:null;
  const anchor=target?.closest('a[href^="#"]');
  if(!anchor||anchor.target&&anchor.target!=='_self')return;
  const dest=anchor.getAttribute('href');
  if(!dest||dest==='#'||dest===location.hash)return;
  ev.preventDefault();
  window.history.pushState({observatoireIndex:navIndex()+1},'',dest);
  render();window.scrollTo(0,0);
 });
 document.querySelector('#navBack')?.addEventListener('click',()=>{
  if(navIndex()>0){window.history.back();return;}
  if(location.hash!=='#home'){
   window.history.replaceState({observatoireIndex:0},'','#home');
   render();window.scrollTo(0,0);
  }
 });
}
function render(){const [r='home',id='']=location.hash.slice(1).split('/').map(decodeURIComponent);let html='';const heading=t=>`<h1>${e(t)}</h1>`;const analysesFor=(field,id)=>records('analyses',related('analyses',field,id));if(r==='home'||!r)html=home();else if(r==='themes')html=heading('Entrée thématique')+Object.entries(Object.groupBy?Object.groupBy(D.themes,t=>t.family):D.themes.reduce((o,t)=>((o[t.family]??=[]).push(t),o),{})).map(([f,ts])=>section(familyNames[f]||f,grid(ts.map(t=>card('theme',t.id,t.name))))).join('');else if(r==='parties')html=heading('Forces politiques')+records('parties');else if(r==='actors'){location.hash='#parties';return;}else if(r==='theme'){const t=get('themes',id);if(t){const analyses=scopedAnalysisCards('theme',id);html=heading((themeIcons[t.id]||'⚡')+' '+t.name)+(id==='grands-projets'?projectBrowser():'')+(analyses?section('Synthèses et analyses',analyses):'')+section('Comparaison interpartis',matrix(D.parties,[t]))+section('Axes de comparaison',axesBrowser(t))+section('Expressions documentées',pos(related('positions','theme_ids',id)));}}else if(r==='party'){const p=get('parties',id);if(p){const analyses=scopedAnalysisCards('party',id);html=partyHeading(p.id,p.name,'Expressions vérifiées, analyses explicitement rattachées et acteurs documentés')+section('Expressions documentées',pos(D.positions.filter(x=>x.party_id===id)))+(analyses?section('Doctrine et analyses',analyses):'')+disclosure('Personnalités ayant pris position ('+D.actors.filter(a=>a.party_id===id&&a.actor_kind!=='organisation'&&D.positions.some(p=>p.party_id===id&&(p.actor_id===a.id||p.actor_ids?.includes(a.id)))).length+')',partyRoster(id),'party-people-disclosure')+section('Comparaison par thématique',matrix([p],D.themes));}}else if(r==='cross'){const [p,t]=id.split('~');const xs=partyPositions(p,t);const analyses=scopedAnalysisCards('cross',p,t);html=partyHeading(p,name('parties',p)+' · '+name('themes',t),'Comparaison des expressions et analyses')+section('Expressions officielles vérifiées',pos(xs.filter(official)))+section('Autres expressions et nuances',pos(xs.filter(x=>!official(x))))+(analyses?section('Synthèses et analyses de cette sélection',analyses):'');}else if(r==='actor'){const x=get('actors',id);if(x)html=actorEditorialPage(x);}else if(r==='analysis-scope')html=scopedAnalysisDetail(id);else if(r==='compare')html=compare();else if(r==='network')html=network();else if(r==='timeline')html=timelinePage(D,e);else if(r==='project'){const p=get('projects',id);if(p)html=projectDetail(p);}else if(r==='sources')html=heading('Corpus documentaire et dédoublonnage')+sourceBrowser();else if(['signals','analyses','impacts'].includes(r))html=heading(nav.find(x=>x[0]===r)?.[1]||'Implications RTE')+records(r);else if(r==='position'){const x=get('positions',id);if(x)html=positionEditorialPage(x);}else{const k={analysis:'analyses',signal:'signals',impact:'impacts',source:'sources'}[r];const x=k&&get(k,id);if(x){const url=safeUrl(x.url);html=heading(r==='analysis'?analysisTitle(x):x.title||x.name)+`<div class="panel ${r==='analysis'||r==='signal'?'editorial-panel':''}">${r==='analysis'?'':`<p>${e(x.date||'Date de publication non établie')} · ${e(x.author||x.publisher||'Auteur non renseigné')}${x.status?' · '+e(displayLabel(x.status)):''}</p>`}${r==='source'?'<p class="muted">Catégorie : '+e(x.kind||'non précisée')+' · Provenance : '+e(x.provenance||'à qualifier')+' · Collecte : '+e(x.found_at?.slice(0,10)||'non précisée')+' · Ligne du Smartfolder : '+e(x.source_row||'non applicable')+'</p>':''}${r==='analysis'?analysisCategories(x.theme_ids||[]):''}${editorialBody(x,r)}${r==='analysis'?analysisEvidence(x):''}${r==='source'?'<p class="muted">'+e(D.audit.find(y=>y.source_id===id)?.decision||'')+'</p>':''}${url?`<a href="${e(url)}" target="_blank" rel="noopener noreferrer">Source originale ↗</a>`:''}</div>`+(r==='analysis'?disclosure('Voir les expressions associées',pos(D.positions.filter(p=>x.position_ids?.includes(p.id))),'associated-expressions'):section('Expressions associées',pos(D.positions.filter(p=>x.position_ids?.includes(p.id)||p.source_ids?.includes(id)))))+(r==='analysis'?'':disclosure('Sources associées ('+new Set(x.source_ids||[]).size+')',docs(x.source_ids),'associated-sources'));}}
app.innerHTML=html||empty('Fiche introuvable.');if(r==='home'||!r)wireSearch();const sourceSearch=document.querySelector('#sourceSearch'),sourceKind=document.querySelector('#sourceKind');if(sourceSearch&&sourceKind){const apply=()=>{let q=sourceSearch.value.toLocaleLowerCase('fr'),kind=sourceKind.value,total=0;document.querySelectorAll('.source-result').forEach(el=>{const yes=(!kind||el.dataset.kind===kind)&&el.textContent.toLocaleLowerCase('fr').includes(q);el.hidden=!yes;if(yes)total++});document.querySelector('#sourceCount').textContent=total+' sources affichées';};sourceSearch.addEventListener('input',apply);sourceKind.addEventListener('change',apply)}if(r==='compare'){const update=()=>document.querySelector('#matrix').innerHTML=matrix(D.parties.filter(p=>document.querySelector(`input[data-party="${p.id}"]`).checked),D.themes.filter(t=>document.querySelector(`[data-theme="${t.id}"]`).checked));app.querySelectorAll('input').forEach(x=>x.addEventListener('change',update));update()}if(r==='timeline')wireTimeline(D,e,pos);updateBackNavigation();}

try{D=await load();configureNavigation();window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});window.addEventListener('popstate',()=>{render();window.scrollTo(0,0)});render()}catch(err){app.textContent='Impossible de charger le corpus : '+err.message+' . Utilisez un serveur HTTP local ou un hébergement statique.'}
