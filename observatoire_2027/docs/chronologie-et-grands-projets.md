# Chronologie des expressions et suivi des grands projets

Mise à jour : 9 décembre 2026.

## Chronologie : unité statistique

Le graphique représente **des expressions politiques distinctes**, non des articles de presse, des URL ou des citations secondaires. L'alimentation s'appuie sur le référentiel consolidé `positions` ; les compléments d'articles rattachés par `source_augmentations` n'ajoutent pas de nouvelles observations.

- L'unité est l'identifiant canonique `canonical_expression_id`, puis `expression_key`, puis `id`. La détection des reprises s'effectue à l'import des lots : des positions distinctes qui expriment réellement deux propositions distinctes restent comptées séparément.
- Les observations sans `party_id` sont exclues de ce **diagramme des expressions des formations politiques** ; elles restent disponibles dans le catalogue et les analyses.
- L'abscisse agrège les expressions **par semaine ISO (défaut, lundi–dimanche)** ; un affichage par mois ou trimestre reste possible. Les semaines sans expression restent visibles (valeur nulle). Les numéros de semaine suivent l'année ISO, y compris au passage de décembre à janvier.
- La fenêtre d'affichage comporte par défaut **26 dernières semaines documentées**, calculées jusqu'à la semaine de la dernière expression correspondant aux filtres. Alternatives : 12 semaines, 52 semaines ou tout l'historique. La vue hebdomadaire est défilable horizontalement et s'ouvre sur les semaines les plus récentes. Le compteur distingue le sous-ensemble affiché de l'ensemble des expressions correspondant aux filtres.
- L'ordonnée correspond au nombre d'expressions distinctes. Les couleurs représentent soit les forces politiques du catalogue, soit la thématique principale du corpus.
- En découpage thématique, une expression multithématique n'est affectée qu'une fois : au **premier thème dans `theme_ids`**, sauf lorsqu'un filtre thématique explicite est sélectionné. Les filtres de thématiques recherchent néanmoins dans toute la liste `theme_ids`.
- Les regroupements PS–Place publique et LFI–Écologistes correspondent aux entrées communes du site : les barres n'établissent ni fusion juridique ni doctrine unifiée. Les organisations d'origine restent renseignées dans les fiches d'expression.
- La date d'extraction est utilisée par défaut comme date **présumée** d'expression si aucun élément de la source ne précise une date. L'option « Dates explicites uniquement » exclut ces enregistrements.
- Au clic ou au clavier, un segment révèle les expressions correspondantes avec accès à leurs références. Le total d'une barre est la somme des groupes, sans recompter les reprises médiatiques.

Le graphique est produit par `src/timeline.js`, sans dépendance de visualisation externe.

## Grands projets : périmètre et méthode

La thématique `grands-projets` présente deux catégories de fiches indépendantes définies dans `data/projects.json` :

**Projets de réseau RTE (8)** : Fos–Jonquières, Landes de Gascogne, Golfe de Gascogne, GiLA, Amiens–Petit-Caux, Éguzon–Marmagne, Chaingy–Dambron et Celtic Interconnector.

**Data centers (7 entrées territoriales)** : Châteauroux / Étrechet, Dunkerque / Loon-Plage, Le Bosquel, Escaudain, Fouju, Poulainville et Montereau. Dunkerque et Loon-Plage sont **deux sites différents** regroupés dans l'interface, pas un site unique. Landes de Gascogne n'est pas le projet Golfe de Gascogne.

Une prise de position est rattachée à une fiche par un `position_id` **seulement lorsqu'elle mentionne explicitement le projet**. Les propos sur le nucléaire, l'éolien, les data centers ou le raccordement en général ne sont pas attribués à un projet local par rapprochement thématique. L'absence de position sur une fiche n'est pas une preuve d'absence de position dans la réalité.

Au lancement de ce module, les associations explicites des corpus sont limitées à :
- Châteauroux / Étrechet : prise de position de Bruno Retailleau `cb4-expr-021-1` ;
- Fouju : prise de position des Écologistes `cb4-expr-089-2`.

Les descriptions des projets RTE renvoient à des pages officielles RTE. Les fiches de data centers fast-track renvoient au portail RTE de raccordement lorsque le site y figure. Les sources propres à chaque déclaration sont conservées dans les lots documentaires ; elles ne sont pas remplacées par ces informations de cadrage.

Pour chaque futur Smartfolder, vérifier la mention nominative de chaque projet et enrichir `data/projects.json` uniquement après examen de l'article, en ajoutant la référence de la position et de sa source. Le script `scripts/validate.py` contrôle les identifiants, les types, les sources et la présence du nom ou d'un alias du projet dans l'expression.

## Lisibilité des analyses

Le texte des analyses a été conservé. Le style `text-align: justify; text-align-last: left;` justifie les paragraphes sans aligner la dernière ligne à droite. Les sources restent dépliables par défaut et situées après les expressions associées.

## Cartographie externe Golfe de Gascogne — sélection documentaire du 14 décembre 2026

La cartographie [Golfe de Gascogne](https://zoruohorse.github.io/cartographies_Gascogne/) fournit un corpus structuré et documenté jusqu'au **7 décembre 2026**. L'examen a couvert les acteurs, les positions, les relations, les preuves, les sources, la chronologie, les faits, les griefs, les mises à jour et les audits de qualification.

**Décision éditoriale :** compléter exclusivement la fiche `golfe-de-gascogne` de `data/projects.json` au moyen du champ `documentary_context`, sans créer de nouvelle expression politique ni rattacher artificiellement un candidat ou un parti à des oppositions de communes ou d'associations. Le champ `position_ids` reste inchangé.

La sélection comporte quatre repères documentaires — capacité et longueur, taux global communiqué le 29 octobre 2026, calendrier prévisionnel, financement régulatoire — et trois sujets de vigilance : opposition au tracé landais, procédures administratives, critiques environnementales. Chaque élément renvoie aux sources citées par la cartographie.

**Précautions de qualification :**
- Avancement de 70 % : communiqué le **29 octobre 2026**, non taux actualisé au 14 décembre.
- Mise en service en 2028 : prévision RTE ; calendrier des stations INELFE distinct de l'exploitation.
- Budget CRE 2023 : estimation régulatoire, et non coût final constaté. Le prêt BEI ne se confond pas avec la subvention européenne.
- Seignosse, Stop THT 40 et les recours locaux : éléments contextuels, sans attribution à un parti présidentiel.
- Avis CNPN d'août 2022 antérieur à la DUP de septembre 2023. Aucune causalité établie dans le corpus entre le chantier et les événements concernant le nématode du pin ou le cétacé échoué.
- Absence d'une nouvelle décision juridictionnelle : constat limité au corpus daté du 7 décembre, non affirmation générale pour les jours suivants.

Aucune autre fiche projet n'a été modifiée. Les repères apparaissent dans une section indépendante ; les oppositions et contentieux sont repliés par défaut. Les expressions politiques restent distinctes et ne sont ajoutées que si des prises de position nominatives sont directement documentées.

## Cartographie externe Fos–Jonquières — sélection du 14 décembre 2026

**Source :** [Zoruohorse/cartographies_Fos](https://github.com/Zoruohorse/cartographies_Fos), corpus consolidé jusqu'au **7 décembre 2026**. L'examen a couvert les acteurs, les expressions, les sources et preuves, les liens, la chronologie, les audits de qualification et les contenus descriptifs. Le référentiel contient des **sources historiques dont la preuve ou l'URL est absente** : ne pas les réutiliser comme éléments établis.

**Décision éditoriale :** compléter exclusivement `data/projects.json`, fiche `fos-jonquieres`, au moyen du champ `documentary_context`, en réutilisant le module d'affichage déjà créé pour Golfe de Gascogne. Les autres projets restent inchangés.

**Cinq repères sourcés :** double circuit aérien 400 kV ; enquête ouverte le 9 novembre et prorogée par arrêté du 3 décembre jusqu'au 23 décembre 2026 à 16h30 ; plus de 6 GW de demandes industrielles exprimées sur Fos–Berre (et non capacité de cette ligne) ; coûts comparatifs de l'aérien et du souterrain estimés par RTE et contestés ; délibération CRE 2026-203 relative à 2 500 MW supplémentaires et 406,1 M€ pour **l'ensemble des ouvrages mutualisés** de Fos-Lavéra, non pour la seule liaison.

**Quatre vigilances documentées :** avis défavorable du Parc de Camargue rapporté au 4 décembre (texte intégral de l'acte non relu dans la cartographie) ; propos d'Édouard Philippe du 6 novembre demandant examen des alternatives au tracé aérien ; divergences de responsables politiques locaux ou nationaux dont Emmanuel Taché, Delphine Batho et François de Canson ; contributions à l'enquête et absence de représentativité statistique ou d'autorisation déjà délivrée.

**Rattachement de deux expressions existantes, sans création d'expressions :** `cb4-expr-083-1` (Nora Mebarek, PS) et `cb4-expr-083-2` (Nicolas Koukas, PCF), rattachées à l'unique source `cb4-60c710ba-0fc0-4299-857b-f0690fbdf23e` qui vise explicitement la ligne THT aérienne en pays d'Arles. Leur statut **`pending` reste inchangé**, la date d'expression étant inférée de la collecte et aucun verbatim direct n'ayant été contrôlé. L'alias `ligne THT aérienne en pays d’Arles` est enregistré pour justifier l'association nominative dans la validation des fiches projets. Ce rattachement ne constitue pas un programme national commun PS–PCF.

**Précautions :** enquête publique ≠ DUP ; avis environnemental et rapports associatifs ≠ autorisation ; opposition au tracé aérien ≠ opposition à la décarbonation ni à tout raccordement ; dates de publication manquantes non reconstruites ; estimation de coût RTE ≠ coût final ; avis et contributions au registre ≠ sondage. Les 16 assertions historiques sans preuve, 120 relations non documentées et 36 extraits anciens sans URL répertoriés dans le journal de lacunes de la cartographie Fos ne sont pas importés dans l'observatoire.

## Cartographies externes Fouju et Châteauroux–Ozans — intégration du 14 décembre 2026

**Corpus source :** [Fouju](https://zoruohorse.github.io/cartographies_Fouju/) et [Châteauroux / Ozans](https://zoruohorse.github.io/cartographies_chateauroux/), chacun mis à jour au **7 décembre 2026** selon son fichier `data/meta.json`.

La sélection s'appuie sur les référentiels complets structurés (acteurs, positions, preuves, sources, relations, chronologie, contenus et audits), ainsi que sur les rapports de relecture et de qualification. Les chiffres suivants sont **états documentaires historiques**, pas des vérifications de l'avancement des chantiers au 14 décembre.

### Campus IA de Fouju

La fiche `dc-fouju` conserve sa prise de position politique existante `cb4-expr-089-2` (Les Écologistes, statut `pending`) et sa source associée, sans création d'expression nouvelle.

Les **cinq repères sourcés** ajoutés dans `documentary_context` couvrent : porteurs et raccordement RTE, dimensionnement à 1,4 GW *envisagé*, puissance contractualisée de 700 MW selon la réponse gouvernementale au Sénat, arrêtés préfectoraux du 29 juillet 2026, et calendrier de premières phases annoncé en 2028.

Les **quatre vigilances** couvrent : les six recours associatifs annoncés contre des actes distincts sans annulation connue, la question sénatoriale de Marianne Margaté sur le fioul et le classement Seveso (sans constat d'infraction établi), les engagements non vérifiés du porteur en matière de gouvernance et de chaleur récupérée, et les interventions distinctes de responsables politiques (Arnaud Saint-Martin, Ersilia Soudais, Cyrielle Chatelain). Un discours critique sur le projet n'est pas assimilé à une position nationale unifiée des partis.

Les surfaces de 70 et 88–90 ha renvoient à des périmètres différents ; la puissance de 1,4 GW est une cible et non de la consommation observée. Le lien officiel du projet renvoie désormais à la fiche **CNDP** plutôt qu'à la page générale de raccordement RTE.

### Google Ozans — Châteauroux / Étrechet

La fiche `dc-chateauroux` conserve sa prise de position `cb4-expr-021-1` (Bruno Retailleau, statut `pending`) et son lien source, sans créer de nouveaux dossiers politiques sur la foi de brèves.

Les **cinq repères sourcés** ajoutés couvrent : porteurs et situation du site, 120 MW à 225 kV pour le premier bâtiment prévu à l'horizon 2030, montée en puissance conditionnelle vers 300 MW puis jusqu'à 1 200 MW sur 400 kV, concertation préalable CNDP programmée du 2 novembre 2026 au 10 janvier 2027, et MoU Google–Engie du 13 novembre concernant des études de solutions énergétiques et de valorisation de chaleur (sans contrat définitif).

Les **quatre vigilances** couvrent : demandes de suspension de la concertation sans recours judiciaire déposé établi au 7 décembre, divergence de positions territoriales et politiques (notamment François Bonneau, Gil Avérous et Bruno Retailleau), controverses sur les hectares, les emplois et l'environnement, et distinction entre Ozans, la ligne RTE Éguzon–Marmagne et l'autre prospection à Villedieu-sur-Indre.

Les 195, ~200 et 212 hectares ne sont pas un chiffre homogène d'artificialisation ; les emplois annoncés ne sont pas des emplois créés. Le lien institutionnel de la fiche renvoie à la présentation du projet sur la plateforme de concertation Google–RTE.

### Règles de qualification conservées

- Les nouveaux éléments sont insérés **uniquement** dans `documentary_context` des deux fiches et ne modifient pas les autres fiches ni les statuts des expressions existantes.
- Chaque fait ou vigilance est relié à une ou plusieurs références **HTTPS** provenant des dépôts sources ; aucun URL n'a été reconstitué.
- L'avis d'une autorité indépendante, l'autorisation préfectorale, la déclaration d'un promoteur, la demande d'un collectif et l'expression politique ne sont pas interchangeables.
- L'absence de jugement, de suspension ou de permis définitif désigne **l'absence d'élément établi dans les corpus au 7 décembre**, non une assertion sur toute l'actualité ultérieure.
- Les cartes et points de vigilance suivent le module de présentation créé pour Golfe de Gascogne, ces derniers étant refermés par défaut.

## Poulainville, Montereau et Escaudain — intégration documentaire du 14 décembre 2026

**Sources examinées :** [cartographie Poulainville](https://zoruohorse.github.io/cartographies_poulainville/), [cartographie Montereau](https://zoruohorse.github.io/cartographies_montereau/) et [cartographie Escaudain](https://zoruohorse.github.io/cartographies_Escaudain/). Leurs référentiels `data/meta.json` indiquent tous une **dernière consolidation du 9 novembre 2026**.

La sélection a été réalisée après examen des tableaux d'acteurs, déclarations, preuves, sources, relations et chronologie ainsi que des contenus éditoriaux et des audits disponibles. Les sources sans URL exploitable, les interprétations non étayées et les reprises nationales non spécifiques au projet ont été exclues.

### Poulainville — `dc-poulainville`

- **Quatre repères :** liquidation de l'ancienne Ÿnsect/ŸnFarm ; pré-réservation RTE de **700 MW depuis le 31 juillet 2026** (neuf mois au maximum, prorogeables sous conditions) ; absence d'exploitant définitivement documenté ; projections de 100–200 emplois initiaux puis 300–400 à terme par Amiens Métropole.
- **Quatre vigilances :** critique du modèle régional des méga-data centers par Les Écologistes Hauts-de-France citant Poulainville le 6 novembre ; avis nuancés de Léon Deffontaines et Rémi Cardon ; interrogations sur le refroidissement, l'eau et l'électricité ; critique de la liquidation Ÿnsect par François Ruffin qui **ne constitue pas** une opposition au futur data center.
- Le lien institutionnel renvoie à la communication **RTE relative au site**, et non à sa page Fast Track générique.
- **Aucun opérateur de data center n'est désigné par inférence :** Mistral AI et Eclairion ne sont que des pistes ou signaux faibles du référentiel ; aucune opposition locale formelle n'y est établie.

### Montereau — `dc-montereau`

- **Cinq repères :** implantation sur l'ex-centrale de **Vernou-la-Celle-sur-Seine et La Grande-Paroisse** ; EDF et OpCore (iliad/InfraVia), environ **4 Md€ envisagés** ; bail signé **début mai 2026 selon une présentation EDF du 29 mai** ; puissance décrite seulement comme « plusieurs centaines de MW » ; première phase annoncée en 2025 pour 2027, sans réalisation constatée au 9 novembre 2026.
- **Quatre vigilances :** le bail ne vaut ni permis ni mise sous tension ; soutien des trois maires assorti d'exigences d'emploi et de concertation ; retombées chaleur, eau, emplois à qualifier ; critiques nationales portant principalement sur Fouju à ne pas attribuer automatiquement au projet Montereau.
- Le lien institutionnel renvoie au **communiqué EDF de novembre 2025**. La référence du bail est la présentation EDF publiée par l'Institut Paris Region.
- La friche de **20,6 ha** est l'emprise de l'appel à manifestation d'intérêt 2025, pas la superficie définitive bâtie. Aucun collectif local opposé nommément au site Montereau n'est identifié dans le corpus.

### Escaudain — `dc-escaudain`

- **Cinq repères :** projet Data4/Brookfield/BT Immo de quatre data centers ; **700 MW bruts à terme** ; annonce Data4 de **5 Md€** contre montant de **10 Md€ évoqué par l'agglomération**, périmètres non conciliés ; surfaces de **33/36/38 ha** selon l'objet mesuré ; enquête publique sur la modification n° 3 du **PLUi programmée du 10 novembre au 10 décembre 2026** dans le corpus du 9 novembre.
- **Quatre vigilances :** performances projetées (eau, PUE, biodiversité) non mesurées ; 2 400 emplois régionaux prévisionnels et projet de formation ; soutien historique de Bruno Saligot lorsqu'il était maire et absence de position personnelle établie de sa successeure Catherine Mercier-Dhennain ; absence de collectif local d'opposition spécifiquement identifié dans le corpus, sans présumer du consensus.
- Le lien institutionnel renvoie à la **page dédiée au campus Data4 de La Porte du Hainaut**, et non à la documentation générique du raccordement RTE.
- La consultation PLUi ne vaut pas autorisation d'exploitation. Les contestations d'autres projets du Douaisis ne sont pas transposées à Escaudain.

### Non-duplication, limites et périmètre

Les trois fiches ont été enrichies exclusivement dans `data/projects.json` via `documentary_context`, déjà interprété par l'application et doté d'un accordéon « Oppositions locales, contentieux et points de vigilance » fermé par défaut. Les **12 autres fiches de projets demeurent inchangées**.

**Aucune nouvelle expression politique ni relation partis/projets n'a été créée :** les prises de position locales, régionales ou générales sont conservées comme contexte sourcé tant que leur qualification dans le corpus présidentiel n'est pas établie. Il serait incorrect de transformer des critiques de l'ancienne Ÿnsect, de Fouju ou d'autres data centers en oppositions formelles à Poulainville, Montereau ou Escaudain.

Les dates d'arrêté documentaire **9 novembre 2026** ne sont pas des validations indépendantes au jour d'intégration, le **14 décembre 2026**. Les dossiers pourront être réexaminés ultérieurement si de nouvelles sources probantes apparaissent.

## Chaingy, Celtic, Dunkerque et Amiens — mise à jour du 15 décembre 2026

**Sources examinées :** [Chaingy–Dambron](https://zoruohorse.github.io/cartographies_chaingy/), [Celtic Interconnector](https://zoruohorse.github.io/cartographies_celtic/), [Dunkerque / Loon-Plage](https://zoruohorse.github.io/cartographies_dunkerque_loon_plage/) et [Amiens–Petit-Caux](https://zoruohorse.github.io/Cartographies_Amiens/). Les quatre référentiels indiquent un dernier état documentaire au **7 décembre 2026**.

L'examen porte sur les référentiels structurés de chaque dépôt (acteurs, positions, preuves, sources, relations, chronologie), les synthèses, les états techniques et juridiques, ainsi que les audits du corpus. Les références reprises dans les fiches sont toutes des URL préexistantes de leurs `data/sources.json`. Les documents juridiques y sont utilisés selon les qualifications textuelles relevées dans ces référentiels.

### Chaingy–Dambron — `chaingy-dambron`

**Cinq repères sourcés :** 26 km de ligne aérienne 400 kV et dépose de deux anciennes lignes 225 kV ; +2 300 MW de capacité de transit annoncée par RTE ; DUP signée le **20 novembre 2026**, publiée le 25 et applicable le 26 (avec mise en compatibilité du PLUi) ; estimation RTE ≈ 50 M€ et PAP 3 M€ sur une autre assiette ; 62 pylônes et travaux prévisionnels 2027–fin 2028.

**Quatre vigilances :** dérogations espèces protégées encore à établir ; servitudes et indemnisations des agriculteurs ; recommandations IGEDD et demandes des riverains d'Ingré ; projet de batteries Enertrag de Dambron distinct et opposition du maire à ce dernier **non transposable** à la ligne RTE. La DUP ne prouve ni mise en œuvre des prescriptions ERC ni autorisation de chantier complète.

### Celtic Interconnector — `celtic-interconnector`

**Cinq repères sourcés :** liaison RTE–EirGrid 700 MW / environ 575 km ; mise sous tension annoncée des stations Ballyadam et Ar Merzher le **3 décembre 2026** ; exploitation commerciale encore attendue au **T4 2028** ; 84 km de câbles ensouillés et protégés en Irlande et 97–98 km posés côté français selon les sources et les étapes ; distinction entre référence régulatoire 2022 à 1,482 Md€, subvention CEF 530,7 M€ et financements bancaires 800 M€.

**Quatre vigilances :** restrictions maritimes et pêche à lever en 2027 ; 229 M€ de moyens temporaires irlandais **non imputables intégralement** à Celtic ; projections critiques de coûts sans décision budgétaire révisée prouvée ; fonds communautaire et CEF distincts. Aucune position de formation candidate française ne peut être déduite des débats irlandais ou des campagnes contre les data centers.

### Dunkerque / Loon-Plage — `dc-dunkerque-loon-plage`

**Cinq repères sourcés :** projet SoftBank et rôle industriel de Schneider Electric ; pré-réservation RTE **1 300 MW** à Loon-Plage depuis le **17 septembre 2026** ; autre pré-réservation **700 MW à Bourbourg** distincte ; annonces régionales de 45 Md€ et 3,1 GW sur plusieurs sites, distinctes des 75 Md€ et 5 GW à l'échelle nationale potentielle ; désignation de deux garants CNDP le 7 octobre 2026.

**Quatre vigilances :** premier rassemblement local rapporté en novembre sans nombre ou organisateur confirmé ; recours associatifs seulement envisagés ; **motion régionale écologiste rejetée** le 12 novembre, sans effet réglementaire ; besoins en eau et en électricité non chiffrés sur le site ; emplois et souveraineté non inférés à partir du programme SoftBank ou de l'usine Schneider.

### Amiens–Petit-Caux — `amiens-petit-caux`

**Cinq repères sourcés :** double circuit aérien 400 kV / environ 80 km, +6 000 MW de transit annoncés, coût prévisionnel 390 M€ ; **DUP ministérielle du 8 juin 2026** ; DUP des postes Dosset et Bresle du 1er juillet, sous d'autres actes et maîtres d'ouvrage ; **deux requêtes déposées contre la DUP de la ligne** (2604120 et 2604119), transmises le 27 août pour attribution de compétence, **sans décision au fond** ; prévisions de travaux 2028–2034 et dépose de 55 km d'une liaison 225 kV distincte.

**Quatre vigilances :** tracé à travers la forêt d'Eu et variante demandée par STOP THT 76-80 ; requête concernant le poste Dosset seulement rapportée dans la presse ; revendications agricoles sur les indemnisations et la « perte de chance » ; discussion des besoins de RTE et convergence ponctuelle des contestations lors du rassemblement au Bosquel (autre projet de data center).

### Règles d'affichage et de qualification

- L'ensemble des **15 fiches « Grands projets »** affiche désormais la section **« Expressions politiques concernant ce projet » avant « Repères documentés sur le projet »**, même lorsque la première est vide.
- Les quatre nouveaux dossiers sont ajoutés exclusivement au champ `documentary_context` des fiches existantes. Les onze autres projets sont conservés sans changement de données.
- **Aucune expression politique nouvelle** n'est créée ni rattachée sans correspondance explicite avec les Smartfolders déjà intégrés à l'observatoire. Les déclarations d'élus territoriaux, les motions et les avis associatifs restent dans les éléments contextuels lorsque leur qualification politique nationale manque.
- Les arrêtés, avis environnementaux, demandes de dérogation, recours déposés, recours envisagés et rapports de presse sont distingués ; les informations de ces quatre cartographies sont datées du **7 décembre 2026**, non vérifiées comme faits plus récents par simple republication.

## Veille externe validée — sept propositions P1 à P8 (15 décembre 2026)

**Validation explicite de l'utilisateur : P1, P2, P4, P5, P6, P7 et P8.** Les propositions P3, P9, P10 et P11 sont **exclues de l'intégration**.

### Périmètre et traçabilité

Les éléments approuvés sont placés dans un complément **indépendant des quatre corpus Curebot** : `data/updates/political_project_positions_20261215.json`. Ce lot contient **8 sources, 6 expressions nouvelles, 4 nouvelles personnalités, 2 rattachements nominatifs à une source déjà capitalisée et 4 ensembles de rattachements projet–expression**. Les données originales du corpus et leur audit (328 lignes) sont inchangés.

Le chargement est prévu dans `src/data.js` ; le fichier `data/projects.json` contient les identifiants des expressions nouvelles pour **Fos–Jonquières, Fouju, Châteauroux–Ozans et Le Bosquel**. Les **11 autres projets** demeurent inchangés. La validation dans `scripts/validate.py` contrôle les identifiants, les sources et le caractère pluripartite de la résolution.

### Traitement de chacune des propositions

- **P1 — Cyrielle Chatelain / Fouju** : pas de nouvelle expression. Le communiqué des Écologistes du **19 août 2026**, déjà associé aux expressions `cb4-expr-089-1` et `cb4-expr-089-2`, nomme Cyrielle Chatelain parmi les signataires. Ces deux fiches institutionnelles sont donc rattachées **à son profil existant** ; leur statut documentaire initial `pending` n'est pas modifié, les textes n'ayant pas été réécrits.
- **P2 — Édouard Philippe / Fos–Jonquières** : **une expression nouvelle, statut `pending`**. Une publication du **8 novembre 2026** cite Patrick de Carolis comme source indirecte d'une demande d'examen des solutions alternatives. Aucune citation directe de Philippe n'est inventée. Il ne faut en inférer ni son opposition à toute ligne THT ni une doctrine nationale d'Horizons.
- **P4 — Proposition de résolution n° 3293 / Fouju, Ozans et Le Bosquel** : **une expression collective `verified`**, datée du **13 octobre 2026**, fondée sur le dépôt officiel. François Ruffin, Cyrielle Chatelain et Charles Fournier sont identifiés parmi les cosignataires ; la proposition comporte **28 signatures** et cite explicitement les trois projets dans ses motifs. Elle appelle à un moratoire de cinq ans sur les centres **non souverains**, n'est **pas adoptée** à ce stade et n'est assignée à **aucun parti unique**.
- **P5 — François Ruffin / Fouju et Ozans** : **une expression individuelle de campagne `verified`**, distincte de P4. Le plan « Data centers » sur `nouspresident.fr` critique l'artificialisation des terres sur ces deux sites et propose de privilégier une friche industrielle adaptée. La date de **15 octobre 2026** provient de la notice du livret ; elle est conservée comme **date inférée**, sans prétendre qu'elle figure dans la page web.
- **P6 — Arnaud Saint-Martin / Fouju** : **une expression parlementaire `verified`** datée de l'intervention en **séance du 13 janvier 2026**. La question n° 501 est parue le **6 janvier** et la réponse au JO le **14 janvier**. Les critiques sur souveraineté, capacité électrique, ressources et concertation sont présentées comme **son appréciation politique**, pas comme une expertise indépendante.
- **P7 — Carole Delga / Fos–Jonquières** : **une expression territoriale `verified`** du **17 septembre 2026**, issue du site institutionnel de la Région Occitanie. Elle rejette le tracé retenu, pas l'objectif de décarbonation industrielle.
- **P8 — Laurent Burgoa / Fos–Jonquières** : **une expression parlementaire `verified`** datée de l'intervention en **séance du 25 mars 2025**. La question initiale n° 0326S est parue le **20 février** (réponse publiée le 26 mars). L'opposition vise le **tracé aérien retenu** et s'accompagne d'une demande d'examen d'alternatives, sans refus du principe de décarbonation.

### Règles d'attribution

Les `party_id` individuels suivent les formations documentées (Horizons, LFI, PS, LR) ; **François Ruffin n'est pas artificiellement rattaché à un parti existant**, et la proposition de résolution pluripartite conserve un `party_id` nul. Les signataires suivis y figurent via des `actor_ids`, non comme trois expressions supplémentaires. Une signature de texte ne signifie pas un refus individuel de chacun des projets cités.

Les statuts `verified` indiquent des **verbatims contrôlés dans des sources primaires** ; `pending` signale une attribution indirecte ou des expressions antérieures dont le texte précis n'a pas été vérifié. **Aucune modification de statut n'est déduite d'une proximité partisane.**

Sources principales : [Les Écologistes — Fouju](https://lesecologistes.fr/posts/HMFHzVb8vhQ56vJ50MiZw/fouju-la-fuite-en-avant-des-data-centers-doit-s-arreter) ; [Assemblée nationale — résolution 3293](https://www.assemblee-nationale.fr/dyn/opendata/PNREANR5L17B3293.html) ; [François Ruffin — plan Data centers](https://nouspresident.fr/plan-data-centers/) ; [Assemblée nationale — Arnaud Saint-Martin](https://questions.assemblee-nationale.fr/dyn/17/comptes-rendus/seance/session-ordinaire-de-2025-2026/premiere-seance-du-mardi-13-janvier-2026) ; [Région Occitanie — Carole Delga](https://www.laregion.fr/Carole-Delga-Les-Gardois-n-ont-pas-a-payer-le-prix-fort-pour-ce-projet-de-THT) ; [Sénat — Laurent Burgoa](https://www.senat.fr/questions/base/2025/qSEQ25020326S.html) ; [Objectif Sud — Édouard Philippe](https://www.objectifsud.fr/gard/arles/arles-patrick-de-carolis-eleve-au-rang-de-commandeur-de-la-legion-dhonneur-par-edouard-philippe-172033.php).

## Compléments du fichier Test - grands projets.xlsx — 15 décembre 2026

**Décision éditoriale validée :** trois corrections ciblées sur **Châteauroux–Étrechet / Ozans**. Les lignes du fichier ont été relues en conservant les distinctions de preuve : **ligne 22** (25 juin, rencontre de François Ruffin avec les opposants), **ligne 11** (12 octobre, opposition de Ruffin rapportée rétrospectivement par France 3), **ligne 4** (aperçu payant relatif à Bruno Retailleau : collecte le 25 novembre et visite annoncée le 27), **ligne 5** (reportage du 21 novembre attribuant à Gil Avérous l'appréciation « indispensable »).

L'intégration est isolée dans `data/updates/corpus_grands_projets_complements_20261215.json` : **quatre nouvelles références**, **un profil territorial**, **une expression individuelle à confirmer**, **un complément de deux références à une expression existante**, et **une rectification d'affichage chronologique**. L'original `corpus_20261209_04.json` et le lot de validation `political_project_positions_20261215.json` restent inchangés.

### François Ruffin — compléter, ne pas dupliquer

L'expression de programme `veille-projets-20261215-ruffin-plan` demeure la seule expression individuelle créée dans le lot précédent pour **Fouju et Ozans**. Deux articles sont désormais ajoutés à **ses sources**, sans générer une seconde déclaration :
- *La Nouvelle République*, **25 juin 2026**, [rencontre avec les opposants d'Ozans](https://www.lanouvellerepublique.fr/chateauroux/la-nullite-de-nos-dirigeants-le-coup-de-gueule-du-candidat-a-la-presidentielle-francois-ruffin-en-deplacement-dans-l-indre-1782400936). La rencontre ne constitue pas à elle seule une citation directe contre le projet.
- *France 3 Centre-Val de Loire*, **12 octobre 2026**, [article sur le projet Google](https://france3-regions.franceinfo.fr/centre-val-de-loire/indre/chateauroux/creation-de-milliers-d-emplois-utilisation-de-l-eau-et-de-l-electricite-le-projet-de-google-pour-installer-son-premier-centre-de-donnees-en-france-3432303.html), attribuant rétrospectivement à Ruffin une opposition à Ozans fondée sur l'électricité, l'eau et le foncier, sans verbatim précis.

**Qualification inchangée : `verified`**, sur la base de son **programme primaire** ; les deux articles sont des compléments de contexte et de corroboration secondaires.

### Bruno Retailleau — corriger la lecture de la date, sans changer l'expression

La source `cb4-29684bf9-192c-4730-9ed2-60b5b0bf70db` est associée à une **date de collecte au 25 novembre 2026**, mais son aperçu annonce une visite le **vendredi 27 novembre 2026**. L'utilisateur ne doit pas interpréter le 25 comme la date attestée d'une déclaration. Le statut de `cb4-expr-021-1` reste **`pending`**, aucun verbatim direct n'ayant été contrôlé. Cette réserve figure sur la fiche de prise de position dans une courte note, **hors de l'accordéon « Consulter les sources »**, conformément aux règles de lisibilité de l'interface.

### Gil Avérous — profil distinct et position individuelle territoriale

Un profil `independant-gil-averous` est créé comme **personnalité territoriale non candidate**. Sa position `complement-projets-20261215-gil-averous-ozans` est explicitement rattachée **au seul projet Ozans** : soutien à l'implantation du centre Google, présenté comme « indispensable » dans un reportage du *Figaro* du **21 novembre 2026**, complété par une dépêche AFP du **21 septembre 2026** qui décrit le projet comme une opportunité économique et reconnaît des interrogations locales.

**Qualification : `pending`** : les propos sont rapportés par des sources secondaires, pas contrôlés sur une intervention primaire de Gil Avérous. **Aucun `party_id` n'est attribué :** *Le Figaro* le présente comme LR, alors que *Le Monde* le qualifie de « divers droite ». L'observatoire ne transforme pas cette variation d'étiquette en prise de position programmatique LR.

### Vérifications attendues

- Passage de **191 à 192 expressions** au total, sans modification des **328 lignes d'audit Curebot** ni des quatre lots initiaux.
- Une seule nouvelle expression territoriale et **aucune nouvelle expression François Ruffin / Bruno Retailleau**.
- Aucune perte de source primaire : pour Ruffin, la source de programme initiale est conservée.
- Seule la fiche `dc-chateauroux` gagne une nouvelle expression ; les **14 autres grands projets** restent identiques.
- Les nouveaux liens et les notes méthodologiques sont contrôlés par `scripts/validate.py` et par le chargeur `src/data.js`.
