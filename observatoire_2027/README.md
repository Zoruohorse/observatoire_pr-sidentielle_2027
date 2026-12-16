# Observatoire présidentiel 2027 — énergie

Site statique consacré aux orientations politiques en matière d’énergie, d’électricité et d’infrastructures. Navigation priorisant les **analyses et expressions documentées**, puis l'entrée **thématique** ou par **force politique**. Le comparateur, les réseaux d'influence, la chronologie et les signaux restent accessibles depuis l'accueil ; les personnalités sont consultables depuis leur formation politique. Les sources et les implications RTE restent conservées en données. L'interface n'est ni un document officiel ni une expertise indépendante des chiffres repris par les responsables politiques.

## Corpus disponible (11 décembre 2026)

- **29 thématiques**, **10 entrées politiques** (dont les regroupements éditoriaux PS – Place publique et LFI – Les Écologistes).
- **328 ressources** issues de quatre exports Curebot « Présidentielle – Énergie », chacune qualifiée, référencée et documentée dans un audit nominatif.
- **185 expressions politiques** distinctes, classées par proposition et non par article. Les données conservent les extraits littéraux et leurs statuts de vérification respectifs.
- **50 analyses transversales**, **29 hypothèses d'impacts RTE**, **24 signaux de veille**, ainsi que **104 relations d'influence documentées** (les autres pistes non corroborées sont conservées séparément).
- Autres références publiques : sites officiels des mouvements et des équipes politiques. Les références aux documents de travail non citables ont été exclues du catalogue public.

Les quatre corpus et journaux d'audit se trouvent dans `data/updates/corpus_20261209.json` (lot 1), `data/updates/corpus_20261209_02.json` (lot 2), `data/updates/corpus_20261209_03.json` (lot 3) et `data/updates/corpus_20261209_04.json` (lot 4). Le premier jet de 28 positions et 22 sources provisoires a été retiré pour éviter les doublons. Les données de l'interface sont assemblées dans `src/data.js`, sans dupliquer les positions dans les fichiers de base.

**Chronologie :** en l’absence de date d’expression explicitement identifiée, la date d’extraction de Curebot est utilisée comme **date présumée**, sans être présentée comme une date de déclaration vérifiée. Le champ `date_basis` documente cette règle.

**Statut des preuves :** `verified` signifie qu'un extrait est présent dans une source primaire fournie ; `pending` signifie attribution ou correspondance avec la source originale à confirmer. Un extrait reproduit dans la presse ou une note intermédiaire peut être littéralement exact sans être une déclaration originalement vérifiée. Aucune position personnelle ne devient automatiquement une doctrine commune des organisations regroupées.

La refonte UX du 11 décembre 2026 est décrite dans [l'architecture de navigation et de présentation](docs/architecture-ux-20261211.md), notamment les profils dynamiques au sein des partis et les deux niveaux d'accordéon du réseau d'influence.

## Complément UFE : expressions du 23 juin 2026 (intégrées le 16 décembre)

- **9 interventions** de Christophe Béchu, Olivier Faure, Bruno Retailleau, Fabien Roussel, Agnès Pannier-Runacher, Jean-Philippe Tanguy, Marine Tondelier, Aurélie Trouvé et Dominique de Villepin : **42 expressions politiques distinctes**, **2 analyses transversales** et **3 profils d'intervenants** complétant le référentiel.
- L'import dispose d'un [audit exhaustif, ligne par ligne](docs/analyse_ufe_20260623_20261216.md) et d'une [source de données dédiée](data/updates/corpus_ufe_20260623.json), chargée par `src/data.js` sans altérer les quatre lots Smartfolder historiques.
- **Date de la prise de parole : 23 juin 2026** ; **date de collecte : 16 décembre 2026**. L'historique chronologique utilise juin.
- **Statut des preuves :** les verbatims proviennent de transcriptions fournies avec le fichier ; le replay public et la date ont été recoupés auprès de l'UFE mais le contrôle mot à mot de l'audio demeure à effectuer. Les chiffres évoqués par les participants sont des affirmations politiques, non des indicateurs techniques audités.
- **Périmètre :** expressions personnelles conservant leur organisation d'origine ; aucune attribution automatique aux coalitions PS–Place publique ou LFI–Les Écologistes ; aucun lien territorial Grands projets sans projet explicitement nommé ; aucun lien interne Curebot publié.
- **Situation cumulée après import : 337 lignes d'export auditées et 234 expressions** (dont 42 du colloque UFE), 52 analyses documentaires, sous réserve de réussite des tests automatisés.

## Consulter le site localement

Depuis `observatoire_2027/` :

```bash
python -m http.server 8000
```

Ouvrir http://localhost:8000. Ne pas ouvrir `index.html` directement : les modules et données JSON exigent un serveur HTTP.

## Sources et méthodologie

- `docs/analyse_100_articles_20261209.md` : analyses du premier lot de 100 sources.
- `docs/analyse_33_articles_20261209.md` : lecture ligne par ligne et 10 analyses du deuxième lot de 33 sources.
- `docs/analyse_100_articles_lot3_20261209.md` : audit exhaustif du troisième lot de 100 sources, 15 analyses, 9 hypothèses RTE et 7 signaux.
- `data/updates/corpus_20261209.json` : sources, expressions, audit ligne par ligne, analyses et scénarios.
- `docs/modele-donnees.md` : modèles JSON de référence.
- `scripts/validate.py` : contrôle des identifiants, dates, références croisées, extraits et complétude du corpus.
- `.github/workflows/validate.yml` (à la racine du dépôt) : validation automatique sur les modifications de données.

## Importer de nouvelles ressources

1. Lire et qualifier **chaque ligne** du nouvel export, y compris les articles non retenus.
2. Distinguer une source, un événement, une proposition, un verbatim, un commentaire externe et une simple reprise.
3. Dédoublonner sur l’événement et la proposition, **sans fusionner des expressions de dates ou d’auteurs distincts**.
4. Rattacher les sources par URL et identifiant, conserver les dates de publication, d’expression et de collecte séparément.
5. Conserver l’origine organisationnelle de chaque personnalité, spécialement dans les regroupements politiques.
6. Rédiger analyses et impacts possibles pour RTE en séparant explicitement faits, hypothèses et points à vérifier.
7. Actualiser le référentiel commun, conserver les états antérieurs pertinents et exécuter `python observatoire_2027/scripts/validate.py` depuis la racine du dépôt.

## Publication et confidentialité

Le dépôt et les pages GitHub publics **ne constituent pas un hébergement interne authentifié**. N'y intégrer aucune note non autorisée, donnée personnelle non publique ou contenu stratégique confidentiel RTE. Les éléments d'analyse interne nécessitent une validation institutionnelle préalable.

## Nouveautés du deuxième export (9 décembre 2026)

- **33 ressources nouvelles**, sans doublon d’URL avec le premier Smartfolder, dont deux archives historiques (2021 et 2022) conservées exclusivement pour le contexte.
- **39 nouvelles expressions qualifiées** ; plusieurs reprises (AFP/Challenges, canicule et climatisation) ont été regroupées au niveau de la prise de position et rattachées à plusieurs sources.
- **Quatre nouvelles thématiques** : adaptation climatique, climatisation et demande de froid, géothermie et chaleur renouvelable, prix des carburants et substitution électrique.
- Les **28 citations supplémentaires** sont des extraits littéralement présents dans l’export, pas des vérifications indépendantes des discours ou vidéos d’origine.
- Les annonces de lois ou de moratoires sont étiquetées **propositions** ; les plans régionaux ne sont pas assimilés à des programmes de parti, et les interventions d’acteurs économiques ne sont pas des doctrines politiques.
- Les deux exports disposent d’un audit ligne par ligne et d’une validation de références croisées.

## Nouveautés du troisième export (9 décembre 2026)

- **100 ressources** passées en revue ligne par ligne, dont **2 URL déjà présentes dans le premier export** et une note interne remplacée par une citation publique ; **97 références nouvelles issues de l'export** et une référence officielle complémentaire.
- **45 nouvelles expressions politiques**, **37 extraits textuels littéraux**, **15 analyses de fond**, **9 hypothèses RTE**, **7 signaux de veille**. Les huit expressions sans passage exact retrouvé ne sont pas accompagnées d'un verbatim inventé.
- **16 rapprochements documentaires** avec des positions déjà présentes, en conservant l'historique et en évitant les doublons d'affirmation.
- **3 thématiques supplémentaires** : IA et souveraineté numérique, Hydrogène et électrolyse, Ressources en eau.
- **Référents de campagne** : précisions sur les responsabilités RN Industrie/Énergie et Transports, équipe-programme Attal et relais écologiques LR, sous réserve de vérification individuelle si le rôle repose sur une source de presse plutôt qu'une communication officielle.
- **Limite méthodologique** : six cellules étaient au plafond Excel de 32 767 caractères. Les analyses portent sur la totalité des données reçues, mais pas nécessairement sur l'intégralité des publications originales.

## Quatrième Smartfolder (9 décembre 2026)

- **95 lignes lues et qualifiées** ; **49 URL déjà intégrées** à un lot précédent, **42 nouvelles références publiques** issues de l'export, quatre liens internes ou miroirs renvoyant aux originaux déjà catalogués et une source parlementaire primaire complémentaire.
- **32 nouvelles expressions distinctes**, dont 22 extraits littéraux du fichier, **10 analyses**, **6 hypothèses RTE**, **5 signaux**. Total : **328 lignes auditées, 185 expressions et 50 analyses**.
- Le moteur charge `data/updates/corpus_20261209_04.json` sans remplacer les anciens lots. Les reprises d'une même déclaration et les sources préexistantes ne multiplient pas les positions.
- **Influence** : six relations organisationnelles ou de co-signature explicitement sourcées (campagne RN, projet Attal, équipe Retailleau, amendement Davi–Belluco). Elles ne démontrent ni une influence effective ni une adhésion du candidat à chaque mesure.
- **Datation recoupée** : question écrite n°15564 de Clémence Guetté publiée le 2 juin 2026, réponse gouvernementale du 8 décembre 2026 ; amendement CS1239 déposé le 20 mars 2025 et rejeté le 26 mars 2025, sans le présenter comme décision applicable ou expression nouvelle de 2026.
- **Source historique** : l'amendement officiel peut être consulté sur le site de l'Assemblée nationale ; la note d'édition Curebot et le miroir de revue de presse ne sont pas publiés.
- **Limite de lecture** : sept cellules atteignent le plafond de 32 767 caractères d’Excel. Les textes originaux peuvent donc dépasser la matière réellement analysable.
- **Audit complet** : [documentation du quatrième Smartfolder](docs/analyse_95_articles_lot4_20261209.md).

La navigation « Sources » et « Implications RTE » reste masquée mais leurs données sont conservées et accessibles sur les fiches et dans le dépôt. La catégorie Influence présente uniquement des relations dont la source publique est conservée.
