# Observatoire présidentiel 2027 — énergie

Site statique consacré aux orientations politiques en matière d’énergie, d’électricité et d’infrastructures. Navigation par **thème** ou **force politique**, complétée par comparateur, profils, chronologie, sources, analyses, signaux et implications possibles pour RTE. L'interface n'est ni un document officiel ni une expertise indépendante des chiffres repris par les responsables politiques.

## Corpus disponible (9 décembre 2026)

- **22 thématiques**, **10 entrées politiques** (dont les regroupements éditoriaux PS – Place publique et LFI – Les Écologistes).
- **100 ressources** de l’export Curebot « Présidentielle – Énergie », chacune qualifiée, référencée et documentée dans un audit nominatif.
- **69 expressions politiques** distinctes, classées par proposition et non par article ; **33 extraits textuels littéraux** et **9 expressions recoupées sur des sources primaires publiques**.
- **15 analyses transversales**, **8 hypothèses d'impacts RTE**, **7 signaux de veille**.
- Autres références publiques : sites officiels des mouvements et des équipes politiques. Les références aux documents de travail non citables ont été exclues du catalogue public.

Le corpus consolidé et son journal d'audit sont dans `data/updates/corpus_20261209.json`. Le premier jet de 28 positions et 22 sources provisoires a été retiré pour éviter les doublons. Les données de l'interface sont assemblées dans `src/data.js`, sans dupliquer les positions dans les fichiers de base.

**Chronologie :** en l’absence de date d’expression explicitement identifiée, la date d’extraction de Curebot est utilisée comme **date présumée**, sans être présentée comme une date de déclaration vérifiée. Le champ `date_basis` documente cette règle.

**Statut des preuves :** `verified` signifie qu'un extrait est présent dans une source primaire fournie ; `pending` signifie attribution ou correspondance avec la source originale à confirmer. Un extrait reproduit dans la presse ou une note intermédiaire peut être littéralement exact sans être une déclaration originalement vérifiée. Aucune position personnelle ne devient automatiquement une doctrine commune des organisations regroupées.

## Consulter le site localement

Depuis `observatoire_2027/` :

```bash
python -m http.server 8000
```

Ouvrir http://localhost:8000. Ne pas ouvrir `index.html` directement : les modules et données JSON exigent un serveur HTTP.

## Sources et méthodologie

- `docs/analyse_100_articles_20261209.md` : 15 analyses, convergence/divergence, limites et méthode.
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
