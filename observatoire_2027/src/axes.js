/* Axes de comparaison : repérage conservateur à partir de déclarations déjà documentées.
 * Les correspondances lexicales ne valent pas validation éditoriale.
 * Pour un rattachement définitif, renseigner des axis_ids explicites après vérification humaine.
 */
const normalize = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").toLowerCase();
const patterns = {
  'objectifs': /\b(?:objectif|vise|visent|atteindre|atteint|cible|trajectoire|ambition|capacite|gw|twh|mw|pourcentage|%|100 %)\b/,
  'mesures': /\b(?:propos|prevo|souhait|demande|instaur|mettr|interdi|autoris|modifi|supprim|renforc|reform|relanc|creer|lanc|adopt|soutien|aide)\w*/,
  'calendrier': /\b(?:20[2-5]\d|d'ici|a l'horizon|avant la fin|echeance|sur [0-9]+ ans?|court terme|long terme)\b/,
  'financement': /\b(?:financ|invest|subvention|credit|budget|fonds|cout|tarif|prix|tax|milliard|million|aide publique|soutien public)\w*/,
  'nouveaux reacteurs': /\b(?:epr2?|smr|reacteur|nouvelle centrale|construction nucleaire|astrid)\w*/,
  'prolongation': /\b(?:prolong|duree de vie|fermeture|maintien en service|exploitation des centrales|parc existant)\w*/,
  'moratoires': /\b(?:moratoire|gel|suspend|arret des nouveaux|interdiction temporaire)\w*/,
  'acceptabilite': /\b(?:concertation|riverain|opposant|acceptabilit|territoire|impact local|enquete publique)\w*/,
  'raccordement': /\b(?:raccord|reseau|poste electrique|ligne electrique|transport d'electricite|capacite du reseau)\w*/,
  'implantation': /\b(?:implant|localis|emplac|site|foncier|commune|territoire|installation|urbanisme)\w*/,
  'consommation': /\b(?:consomm|demande electr|electricite|twh|gwh|mw|gw|puissance|besoin energetique)\w*/,
  'souverainete': /\b(?:souverain|dependanc|europ|francais|independan|controle des donnees)\w*/,
  'restrictions': /\b(?:moratoire|interd|restrict|reglement|condition|autorisation|limiter|encadr)\w*/,
  'batiments et chaleur': /\b(?:batiment|chaleur|canicul|renov|isolation|climatisa|pompe a chaleur)\w*/,
  'fonds publics': /\b(?:fonds vert|fonds public|aide publique|subvention|budget public|dotation)\w*/,
  'resilience territoriale': /\b(?:resilien|territoire|canicul|risque climatique|adaptation locale)\w*/,
  'equipements de sante': /\b(?:hopital|hopitaux|ehpad|sante|etablissement de soins|creche|ecole)\w*/,
  'climatisation ciblee ou generalisee': /\b(?:climatisa|refroidi|rafraichi|generalisation du froid)\w*/,
  'pic electrique estival': /\b(?:pointe estival|pic estival|pic electrique|ete|estivale|demande de froid)\w*/,
  'renovation et sobriete': /\b(?:renov|isolation|sobriet|efficacite energetique)\w*/,
  'cout et financement': /\b(?:cout|invest|financ|subvention|budget|prix|aide|fonds)\w*/,
  'investissements': /\b(?:invest|financ|budget|capitaux|montant|milliard)\w*/,
  'reseaux de chaleur': /\b(?:reseau de chaleur|chaleur urbaine|chaleur renouvelable)\w*/,
  'applications locales': /\b(?:geotherm|chaleur locale|collectivit|territoire|commune)\w*/,
  'electricite et chaleur': /\b(?:electricit|chaleur|cogeneration|geotherm)\w*/,
  'taxes et soutien': /\b(?:taxe|tva|accise|soutien|aide|subvention|carburant)\w*/,
  'electrification': /\b(?:electrif|vehicule electrique|batterie|borne|mobilite)\w*/,
  'industrie et transports': /\b(?:industr|transport|automobil|entreprise|usine|logistique)\w*/,
  'menages': /\b(?:menage|foyer|famill|pouvoir d'achat|particulier)\w*/,
  'gouvernance des donnees et capacites de calcul': /\b(?:donnee|calcul|cloud|gpu|intelligence artificielle|modele d'ia)\w*/,
  'souverainete industrielle': /\b(?:souverain|industr|production europeenne|dependance technologique)\w*/,
  "cout et financement de l'ia": /\b(?:invest|financ|milliard|budget|cout|fonds|agence)\w*/,
  'sobriete et demande electrique': /\b(?:sobriet|consommation|electricit|demande de calcul|besoin en calcul)\w*/,
  "capacites d'electrolyse": /\b(?:electrolys|hydrogene|capacite de production)\w*/,
  'raccordement des projets': /\b(?:raccord|poste electrique|ligne|reseau de transport)\w*/,
  'flexibilite industrielle': /\b(?:flexib|modul|effacement|stockage|pilotage|intermittence)\w*/,
  'economie et soutiens publics': /\b(?:aide|subvention|soutien|budget|cout|fonds|hydrogene)\w*/,
  "conflits d'usage": /\b(?:conflit|usage de l'eau|ressource en eau|stress hydrique|prelevement)\w*/,
  'consommation des data centers': /\b(?:data cent|centre de donnees|consommation d'eau|prelevement d'eau|refroidissement)\w*/,
  'refroidissement et recuperation de chaleur': /\b(?:refroid|chaleur fatale|recuperation de chaleur|reutilisation de chaleur)\w*/,
  'adaptation territoriale': /\b(?:territoire|local|commune|adaptation|bassin)\w*/,
  'projets du reseau de transport rte': /\b(?:rte|fos.jonqu|liaison electrique|ligne a haute tension|poste electrique|interconnexion)\w*/,
  'sites de data centers et raccordements': /\b(?:data cent|centre de donnees|raccord|fouju|implantation numerique)\w*/,
  'declarations nommant explicitement le projet': /\b(?:fos.jonqu|gascogne|celtic|gila|eguzon|marmagne|amiens|petit.caux|golfe de gascogne|chaingy|dambron)\w*/,
  "enjeux de concertation et d'acceptabilite": /\b(?:concertation|riverain|opposition locale|enquete publique|acceptabilite|consultation)\w*/,
  'propositions et calendriers : distinguer projet et politique generale': /\b(?:20[2-5]\d|d'ici|echeance|projet de loi|programmation|planification)\b/,
};
const specialMetadataAxis='origine politique et date de chaque prise de position';
export function axisRuleType(axis) {
 const key=normalize(axis);
 if(key===specialMetadataAxis)return 'metadata';
 return patterns[key]?'lexical':'manual';
}
export function axisMatches(data,themeId,axis){
 const kind=axisRuleType(axis),rule=patterns[normalize(axis)];
 if(kind==='manual')return {kind,positions:[]};
 const positions=data.positions.filter(p=>{
  if(!['verified','pending'].includes(p.status)||!(p.source_ids||[]).length||!(p.theme_ids||[]).includes(themeId))return false;
  if(kind==='metadata')return Boolean(p.party_id&&p.date);
  return rule.test(normalize([p.proposal,p.quote].filter(Boolean).join(' ')));
 }).sort((a,b)=>(a.status==='verified'?0:1)-(b.status==='verified'?0:1)||String(b.date||'').localeCompare(String(a.date||'')));
 return {kind,positions,verifiedCount:positions.filter(p=>p.status==='verified').length};
}
