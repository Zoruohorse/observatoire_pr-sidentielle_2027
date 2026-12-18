export const names=['themes','parties','actors','positions','sources','analyses','relations','signals','impacts','projects'];
const normalizeName = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const collectiveLabels = new Set(['LFI','Groupe LFI','LFI / équipe Mélenchon','Les Écologistes','LFI / programme Mer','Alliance LFI–Les Écologistes','Signataires de la résolution n° 3293']);
export async function load(){
  const data=Object.fromEntries(await Promise.all(names.map(async n=>{
    const response=await fetch(new URL('../data/'+n+'.json',import.meta.url),{cache:'no-store'});
    if(!response.ok)throw Error(n+' : '+response.status);
    const rows=await response.json();
    if(!Array.isArray(rows))throw Error(n+' doit être un tableau');
    return [n,rows];
  })));
  const paths=['../data/updates/corpus_20261209.json','../data/updates/corpus_20261209_02.json','../data/updates/corpus_20261209_03.json','../data/updates/corpus_20261209_04.json'];
  const batches=await Promise.all(paths.map(async path=>{
    const response=await fetch(new URL(path,import.meta.url),{cache:'no-store'});
    if(!response.ok)throw Error('Corpus documentaire '+path+' : '+response.status);
    return response.json();
  }));
  if(batches[0].audit?.length!==100||batches[1].audit?.length!==33||batches[2].audit?.length!==100||batches[3].audit?.length!==95||
     batches[0].positions?.length!==69||batches[1].positions?.length!==39||batches[2].positions?.length!==45||batches[3].positions?.length!==32)
       throw Error('Au moins un des quatre corpus documentaires est incomplet.');
  const influenceResponse=await fetch(new URL('../data/influence_20261210.json',import.meta.url),{cache:'no-store'});
  if(!influenceResponse.ok)throw Error('Mise à jour des réseaux d’influence manquante : '+influenceResponse.status);
  const influence=await influenceResponse.json();
  if(!Array.isArray(influence.sources)||!Array.isArray(influence.actor_updates)||!Array.isArray(influence.relations))throw Error('Réseaux d’influence : format de données invalide');
  const complementResponse=await fetch(new URL('../data/influence_complement_20261210.json',import.meta.url),{cache:'no-store'});
  if(!complementResponse.ok)throw Error('Complément sectoriel du réseau absent : '+complementResponse.status);
  const complement=await complementResponse.json();
  if(!Array.isArray(complement.sources)||!Array.isArray(complement.actor_updates)||!Array.isArray(complement.relations))throw Error('Complément du réseau : format de données invalide');
  const legacy=x=>String(x.id||'').startsWith('curebot-20261209-l');
  data.sources=[...data.sources.filter(x=>!legacy(x)),...batches.flatMap(c=>c.sources),...influence.sources,...complement.sources];
  data.positions=[...data.positions.filter(x=>!legacy(x)),...batches.flatMap(c=>c.positions)];

  // Veille externe validée le 15 décembre : ne modifie pas les lots Smartfolder
  // (leurs métriques et leurs journaux d'audit restent inchangés).
  const projectsResp=await fetch(new URL('../data/updates/political_project_positions_20261215.json',import.meta.url),{cache:'no-store'});
  if(!projectsResp.ok)throw Error('Veille politique des grands projets introuvable : '+projectsResp.status);
  const externalProjects=await projectsResp.json();
  if(!Array.isArray(externalProjects.sources)||!Array.isArray(externalProjects.positions)||
     !Array.isArray(externalProjects.actors)||!Array.isArray(externalProjects.position_links)||
     !Array.isArray(externalProjects.project_links))throw Error('Veille projets : format du complément invalide');
  for(const kind of ['sources','positions','actors']){
    const used=new Set(data[kind].map(x=>x.id));
    for(const entry of externalProjects[kind]){
      if(!entry.id||used.has(entry.id))throw Error('Veille projets : identifiant absent ou dupliqué '+kind+'/'+entry.id);
      used.add(entry.id);
      data[kind].push(entry);
    }
  }
  const externalPosById=new Map(data.positions.map(x=>[x.id,x]));
  for(const patch of externalProjects.position_links){
    const p=externalPosById.get(patch.position_id);
    if(!p)throw Error('Veille projets : expression source introuvable '+patch.position_id);
    p.actor_ids=[...new Set([...(p.actor_ids||[]),...(patch.actor_ids||[])])];
  }
  const externalProjectById=new Map(data.projects.map(p=>[p.id,p]));
  for(const patch of externalProjects.project_links){
    const project=externalProjectById.get(patch.project_id);
    if(!project||patch.position_ids.some(id=>!externalPosById.has(id)))
      throw Error('Veille projets : rattachement inconnu '+patch.project_id);
    project.position_ids=[...new Set([...(project.position_ids||[]),...patch.position_ids])];
    project.source_ids=[...new Set([...(project.source_ids||[]),...patch.position_ids.flatMap(id=>externalPosById.get(id).source_ids||[])])];
  }

  // Compléments du fichier « Test - grands projets.xlsx », validés le 15/12/2026.
  // Les lots Curebot et le premier lot de veille restent intacts ; ajouts séparés.
  const complementResp=await fetch(new URL('../data/updates/corpus_grands_projets_complements_20261215.json',import.meta.url),{cache:'no-store'});
  if(!complementResp.ok)throw Error('Complément documentaire grands projets absent : '+complementResp.status);
  const externalComplement=await complementResp.json();
  if(!Array.isArray(externalComplement.sources)||!Array.isArray(externalComplement.actors)||
     !Array.isArray(externalComplement.positions)||!Array.isArray(externalComplement.source_augmentations)||
     !Array.isArray(externalComplement.position_updates)||!Array.isArray(externalComplement.project_links))
    throw Error('Complément grands projets : format invalide');
  for(const kind of ['sources','actors','positions']){
    const used=new Set(data[kind].map(x=>x.id));
    for(const entry of externalComplement[kind]){
      if(!entry.id||used.has(entry.id))throw Error('Complément grands projets : doublon '+kind+'/'+entry.id);
      data[kind].push(entry);
      used.add(entry.id);
    }
  }
  const posComplement=new Map(data.positions.map(x=>[x.id,x]));
  for(const augmentation of externalComplement.source_augmentations){
    const target=posComplement.get(augmentation.position_id);
    if(!target||augmentation.source_ids.some(id=>!data.sources.some(s=>s.id===id)))
      throw Error('Complément grands projets : source ou expression inconnue '+augmentation.position_id);
    target.source_ids=[...new Set([...(target.source_ids||[]),...augmentation.source_ids])];
  }
  for(const update of externalComplement.position_updates){
    const target=posComplement.get(update.position_id);
    if(!target)throw Error('Complément grands projets : expression non trouvée '+update.position_id);
    const allowed=['source_note','date_display'];
    if(Object.keys(update.changes||{}).some(k=>!allowed.includes(k)))
      throw Error('Complément grands projets : correction non autorisée '+update.position_id);
    Object.assign(target,update.changes);
  }
  for(const link of externalComplement.project_links){
    const project=data.projects.find(p=>p.id===link.project_id);
    if(!project||link.position_ids.some(id=>!posComplement.has(id))||
       link.source_ids.some(id=>!data.sources.some(s=>s.id===id)))
      throw Error('Complément grands projets : liaison invalide '+link.project_id);
    project.position_ids=[...new Set([...(project.position_ids||[]),...link.position_ids])];
    project.source_ids=[...new Set([...(project.source_ids||[]),...link.source_ids])];
  }

  for(const kind of ['analyses','signals','impacts'])
    data[kind]=[...data[kind],...batches.flatMap(c=>c[kind]||[])];

  // Colloque UFE du 23 juin 2026 : 9 transcriptions auditées à la collecte du 16 décembre.
  // Import distinct pour préserver les quatre lots Smartfolder et la chronologie de juin.
  const ufeResp=await fetch(new URL('../data/updates/corpus_ufe_20260623.json',import.meta.url),{cache:'no-store'});
  if(!ufeResp.ok)throw Error('Corpus UFE 2026 introuvable : '+ufeResp.status);
  const ufe=await ufeResp.json();
  if(ufe.audit?.length!==9||ufe.sources?.length!==9||ufe.positions?.length!==42||
     ufe.actors?.length!==3||ufe.analyses?.length!==2)
    throw Error('Corpus UFE 2026 incomplet.');
  for(const kind of ['sources','actors','positions','analyses']){
    const used=new Set(data[kind].map(x=>x.id));
    for(const entry of ufe[kind]){
      if(!entry.id||used.has(entry.id))throw Error('Corpus UFE : identifiant dupliqué '+kind+'/'+entry.id);
      used.add(entry.id);
      data[kind].push(entry);
    }
  }

  // Renaissance : rattacher les documents complémentaires aux expressions existantes.
  const responseRE=await fetch(new URL('../data/updates/renaissance_20261218.json',import.meta.url),{cache:'no-store'});
  if(!responseRE.ok)throw Error('Corpus Renaissance introuvable : '+responseRE.status);
  const re=await responseRE.json();
  if(re.audit?.length!==37||re.sources?.length!==31||re.positions?.length!==32||re.augmentations?.length!==3)
    throw Error('Corpus Renaissance incomplet.');
  for(const kind of ['sources','positions']){
    const used=new Set(data[kind].map(x=>x.id));
    for(const entry of re[kind]){
      if(!entry.id||used.has(entry.id))throw Error('Doublon Renaissance : '+entry.id);
      used.add(entry.id);
      data[kind].push(entry);
    }
  }
  for(const extra of re.augmentations){
    const p=data.positions.find(x=>x.id===extra.position_id);
    if(!p||extra.source_ids.some(id=>!data.sources.some(s=>s.id===id)))
      throw Error('Référence Renaissance inconnue : '+extra.position_id);
    p.source_ids=[...new Set(extra.quote?[...extra.source_ids,...p.source_ids]:[...p.source_ids,...extra.source_ids])];
    if(extra.quote){
      p.quote=extra.quote;
      p.quote_status='exact-extrait-du-fichier-source';
      p.status='verified';
      p.source_note='Proposition confirmée par la fiche de campagne citée en premier, dont provient l’extrait. La date affichée reste celle du relevé initial.';
    }
  }

  // Les compléments liés aux articles déjà capitalisés ne créent pas de nouvelles prises de position.
  const positionsById=new Map(data.positions.map(x=>[x.id,x]));
  for(const supplement of batches.flatMap(c=>c.source_augmentations||[])){
    for(const id of supplement.position_ids||[]){
      const position=positionsById.get(id);
      if(!position)continue;
      position.source_ids=position.source_ids||[];
      if(data.sources.some(x=>x.id===supplement.source_id)&&!position.source_ids.includes(supplement.source_id))
        position.source_ids.push(supplement.source_id);
    }
  }
  // Mettre à jour les référents thématiques nommés publiquement sans créer de doublons de profils.
  const actorByName=new Map(data.actors.map(x=>[(x.party_id||'')+'|'+normalizeName(x.name),x]));
  for(const incoming of [...batches.flatMap(c=>c.actor_updates||[]),...influence.actor_updates,...complement.actor_updates]){
    const key=(incoming.party_id||'')+'|'+normalizeName(incoming.name);
    const existing=actorByName.get(key);
    if(existing){
      existing.role=incoming.role||existing.role;
      existing.bio=incoming.bio||existing.bio;
      existing.status=incoming.status||existing.status;
      existing.origin_organization=incoming.origin_organization||existing.origin_organization;
      existing.actor_kind=incoming.actor_kind||existing.actor_kind;
      existing.source_ids=[...new Set([...(existing.source_ids||[]),...(incoming.source_ids||[])])];
    }else{
      data.actors.push(incoming);
      actorByName.set(key,incoming);
    }
  }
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
  data.relations=[...data.relations,...batches.flatMap(c=>c.relations||[]),...influence.relations,...complement.relations];
  data.audit=batches.flatMap((c,i)=>c.audit.map(item=>({...item,batch_index:i+1,batch_label:'Lot '+(i+1)})));
  if(data.audit.length!==328)throw Error('Journal historique d’audit incomplet : 328 lignes attendues.');
  data.audit.push(...ufe.audit.map(item=>({...item,batch_index:5,batch_label:'Colloque UFE (23 juin 2026)'})));
  if(data.audit.length!==337)throw Error('Journal cumulatif incomplet : 337 lignes attendues.');
  data.audit.push(...re.audit.map(item=>({...item,batch_index:6,batch_label:'Renaissance · 18 décembre 2026'})));
  data.metrics={
    input_rows:data.audit.length,
    unique_curebot_urls:new Set(data.sources.filter(x=>/^https?:/.test(x.url||'')).map(x=>x.url)).size,
    political_expressions:data.positions.length,
    verbatim_present:data.positions.filter(p=>p.quote).length,
    analyses:data.analyses.length,
    impacts:data.impacts.length,
    signals:data.signals.length,
    dates_inferred_from_extraction:data.positions.filter(p=>p.date_inferred).length,
    batch_details:[...batches.map(c=>c.metrics),ufe.metrics,re.metrics],
    unique_source_references:data.sources.length,
    source_merges_across_batches:re.augmentations.length+batches.reduce((n,c)=>n+(c.source_augmentations||[]).length,0),
    cumulative_resource_rows:data.audit.length,
    influence_relations:data.relations.filter(r=>r.status==='verified').length,
    influence_public_sources:influence.sources.length+complement.sources.length,
    influence_sectorial_verified:complement.relations.filter(r=>r.status==='verified').length,
    influence_pending_public_verification:complement.relations.filter(r=>r.status==='pending').length
  };
  return data;
}
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const safeUrl=v=>{try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
