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
  const paths=['../data/updates/corpus_20261209.json','../data/updates/corpus_20261209_02.json'];
  const batches=await Promise.all(paths.map(async path=>{
    const response=await fetch(new URL(path,import.meta.url),{cache:'no-store'});
    if(!response.ok)throw Error('Corpus documentaire '+path+' : '+response.status);
    return response.json();
  }));
  if(batches[0].audit?.length!==100||batches[1].audit?.length!==33||
     batches[0].positions?.length!==69||batches[1].positions?.length!==39)
       throw Error('Les deux corpus documentaires sont incomplets.');
  const legacy=x=>String(x.id||'').startsWith('curebot-20261209-l');
  data.sources=[...data.sources.filter(x=>!legacy(x)),...batches.flatMap(c=>c.sources)];
  data.positions=[...data.positions.filter(x=>!legacy(x)),...batches.flatMap(c=>c.positions)];
  for(const kind of ['analyses','signals','impacts'])
    data[kind]=[...data[kind],...batches.flatMap(c=>c[kind]||[])];
  const known=new Map(data.actors.map(x=>[(x.party_id||'')+'|'+normalizeName(x.name),x]));
  for(const position of data.positions){
    if(!position.actor_label||collectiveLabels.has(position.actor_label))continue;
    const matchKey=(position.party_id||'')+'|'+normalizeName(position.actor_label);
    let linked=known.get(matchKey);
    if(!linked){
      const actorId=(position.party_id||'independant')+'-'+normalizeName(position.actor_label);
      linked={id:actorId,party_id:position.party_id||null,name:position.actor_label,
        role:position.party_id?'Intervenant politique — expression sectorielle':'Intervenant extérieur aux forces politiques suivies',
        bio:'Intervenant identifié dans la veille documentaire ; fonction exacte à confirmer.',source_ids:[]};
      data.actors.push(linked);
      known.set(matchKey,linked);
    }
    position.actor_id=linked.id;
    linked.source_ids=linked.source_ids||[];
    for(const id of position.source_ids||[])if(!linked.source_ids.includes(id))linked.source_ids.push(id);
  }
  data.audit=batches.flatMap((c,i)=>c.audit.map(item=>({...item,batch_index:i+1,batch_label:'Lot '+(i+1)})));
  data.metrics={
    input_rows:data.audit.length,
    unique_curebot_urls:133,
    political_expressions:data.positions.length,
    verbatim_present:data.positions.filter(p=>p.quote).length,
    analyses:data.analyses.length,
    impacts:data.impacts.length,
    signals:data.signals.length,
    dates_inferred_from_extraction:data.positions.filter(p=>p.date_inferred).length,
    batch_details:batches.map(c=>c.metrics)
  };
  return data;
}
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const safeUrl=v=>{try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
