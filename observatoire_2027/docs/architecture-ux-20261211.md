# Architecture UX – observatoire présidentiel 2027

Mise à jour : 11 décembre 2026.

## Hiérarchie de lecture

L'interface privilégie les contenus déjà **qualifiés, synthétisés et associés à leurs sources** :

1. **Accueil** : une analyse principale visible immédiatement, trois autres analyses accessibles dans un panneau éditorial, puis les dernières expressions vérifiées. En dessous : deux portes d'entrée (« Par thématique », « Par force politique ») et les outils transversaux.
2. **Par thématique** : analyses documentées, comparaison politique, axes de lecture et expressions sourcées.
3. **Par force politique** : analyses, expressions, profils de personnalités s'étant effectivement exprimées, puis matrice thématique.
4. **Outils transversaux** : comparateur, réseau d'influence, chronologie hebdomadaire, signaux faibles, bibliothèque des analyses.

## Header et retour à l'accueil

Le menu horizontal du haut a été supprimé. L'en-tête contient le **titre principal centré** et un lien **« Retour à l'accueil »** bien visible. Le lien reste accessible sur les petits écrans et n'empiète pas sur le titre.

Les URL profondes conservées (`#theme/…`, `#party/…`, `#actor/…`, `#analysis/…`, etc.) continuent de fonctionner. L'ancienne adresse `#actors` redirige vers `#parties` et n'est plus annoncée dans l'interface.

## Personnalités

Les profils se consultent depuis **les fiches des partis**, dans un accordéon dédié. Les liens depuis la cartographie d'influence affichent les noms mais ne proposent plus de navigation directe vers une fiche de personnalité ; l'ancienne URL profonde d'une fiche demeure compatible avec les anciens favoris.

**Règle d'affichage** : une personne doit appartenir à la formation ouverte, ne pas être un nœud d'organisation, et être associée à au moins une expression documentée par `actor_id` ou `actor_ids` dans le corpus actif. Il s'agit d'un filtre **calculé à l'affichage**, non d'une suppression : les autres fiches restent intégralement stockées dans `data/actors.json` et dans les mises à jour.

Les coalitions LFI–Écologistes et PS–Place publique conservent leurs organisations d'origine au niveau des personnes.

## Réseaux d'influence : accordéons à deux niveaux

Conservation des cartes existantes et des relations sourcées, dans des groupes **tous repliés** au chargement :

- **Niveau 1** : forces politiques (10 panneaux).
- **Niveau 2** : catégories empilées verticalement, sous le parti : « Candidat principal et équipe », « Parti et instances », « Alliance et coopération », « Collaborations et expertises », lorsqu'elles contiennent des liens.
- **Niveau 3, facultatif** : sources associées à chaque relation, repliées elles aussi.

Les catégories sont dérivées du type de relation et de l'acteur émetteur ; l'absence de catégorie signifie qu'aucun lien de cette nature n'a encore été documenté. Les 104 liens vérifiés restent consultables ; les pistes à confirmer ne sont pas présentées comme établies.

## Analyses : lecture rapide sans altération des données

Les analyses sont présentées comme des **constats éditoriaux à parcourir**, non comme une succession de métadonnées :

- Les rubriques documentaires sont séparées (constats, lecture politique, compléments, dates).
- Les phrases et propositions distinctes sont présentées en **puces** ; certaines expressions-clés déjà présentes dans le texte original sont mises en **gras** (sans enrichissement factuel automatique).
- Les paragraphes restent justifiés, avec la dernière ligne alignée à gauche.
- Les titres des analyses sont affichés en entier, avec retour automatique à la ligne et sans troncature forcée.
- Les métadonnées générales du type « date · Observatoire · Analyse documentée » ne sont plus affichées au début de la fiche.
- Les expressions associées précèdent les références, qui sont **repliées par défaut**.

**Important** : seule la présentation HTML change. Aucun texte source ni aucune qualification historique n'est supprimé du référentiel ; les rubriques « implications RTE » et « méthode » restent conservées dans les données, conformément à la consigne précédente, sans être mises en avant dans les analyses.

## Vérifications conseillées après chaque mise à jour

- Vérifier l'accès `#home`, `#parties`, `#party/lfi`, `#network`, `#analyses`, `#analysis/…` et `#timeline`.
- Contrôler que les 10 sections d'influence et leurs sous-catégories sont initialement fermées.
- Vérifier qu'aucun lien vérifié ne disparaît des sous-catégories.
- Vérifier que les personnalités sans prise de parole restent stockées, mais masquées dans les fiches publiques.
- Contrôler les retours à la ligne et l'absence de métadonnées éditoriales génériques sur la totalité des 50 analyses.
- Vérifier les vues mobile et ordinateur après publication sur GitHub Pages.

Ces changements n'augmentent ni ne réduisent le nombre de prises de position ou le corpus de ressources.
