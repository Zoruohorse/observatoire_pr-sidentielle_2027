export const names=['themes','parties','actors','positions','sources','analyses','relations','signals','impacts'];
const normalizeName = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const collectiveLabels = new Set(['LFI','Groupe LFI','LFI / équipe Mélenchon','Les Écologistes']);
export async function load(){
  const data=Object.fromEntries(await Promise.all(names.map(async n=>{
    const response=await fetch(new URL('../data/'+n+'.json',import.meta.url),{cache:'no-store'});
    if(!response.ok)throw Error(n+' : '+response.status);
    const rows=await response.json();
    if(!Array.isArray(rows))throw Error(n+' doit être un tableau');
    return [n,rows];
  })));
  const response=await fetch(new URL('../data/updates/corpus_20261209.json',import.meta.url),{cache:'no-store'});
  if(!response.ok)throw Error('Corpus 100 ressources : '+response.status);
  const corpus=await response.json();
  if(!Array.isArray(corpus.audit)||corpus.audit.length!==100 || !Array.isArray(corpus.positions))throw Error('Corpus Curebot incomplet');
  // Replace the initial 28 preliminary expressions rather than adding duplicates.
  const legacy=x=>String(x.id||'').startsWith('curebot-20261209-l');
  data.sources=[...data.sources.filter(x=>!legacy(x)),...corpus.sources];
  data.positions=[...data.positions.filter(x=>!legacy(x)),...corpus.positions];
  for(const kind of ['analyses','signals','impacts'])data[kind]=[...data[kind],...(corpus[kind]||[])];
  const known=new Map(data.actors.map(x=>[(x.party_id||'')+'|'+normalizeName(x.name),x]));
  for(const position of data.positions){
    if(!position.actor_label || collectiveLabels.has(position.actor_label))continue;
    const matchKey=(position.party_id||'')+'|'+normalizeName(position.actor_label);
    let linked=known.get(matchKey);
    if(!linked){
      const actorId=(position.party_id||'independant')+'-'+normalizeName(position.actor_label);
      linked={id:actorId,party_id:position.party_id||null,name:position.actor_label,role:'Intervenant politique — expression sectorielle',bio:'Intervenant documenté dans l’export Curebot. Fonction exacte à confirmer.',source_ids:[]};
      data.actors.push(linked);
      known.set(matchKey,linked);
    }
    position.actor_id=linked.id;
    linked.source_ids=linked.source_ids||[];
    for(const id of position.source_ids||[])if(!linked.source_ids.includes(id))linked.source_ids.push(id);
  }
  data.audit=corpus.audit;
  data.metrics=corpus.metrics;
  return data;
}
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const safeUrl=v=>{try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
