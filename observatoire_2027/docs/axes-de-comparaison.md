# Axes de comparaison — alimentation et qualification

## Constat initial (14 décembre 2026)

Les thèmes disposent d'un tableau `axes` dans `data/themes.json`, mais les expressions ne comportent pas d'identifiant d'axe. Auparavant, la page affichait uniquement ces libellés, sans aucun rapprochement avec les déclarations. Les axes ne se remplissaient donc pas automatiquement.

Dans les quatre lots `corpus_20261209*.json`, il y a **185 expressions**, dont **9 « verified »** et **176 « pending »** dans les données examinées pour cette mise à jour. Ces statuts portent sur les expressions, **pas** sur la justesse des rattachements aux axes.

## Premier niveau : repérage automatique, transparent et réversible

La fonction `axisMatches()` est définie dans `src/axes.js`.

1. Partir d'un **thème donné** et de ses intitulés d'axes.
2. Ne retenir que les expressions ayant l'identifiant du thème dans `theme_ids` et au moins un identifiant dans `source_ids`.
3. Préserver le statut documentaire d'origine de l'expression : `verified` ou `pending`.
4. Repérer des correspondances à l'aide de règles lexicales explicites appliquées uniquement à `proposal` et au verbatim `quote`. Le champ `arguments` n'est pas exploité car il peut contenir des avertissements méthodologiques, sans rapport avec le contenu de la déclaration.
5. Pour l'axe « Origine politique et date », exploiter `party_id` et `date` plutôt qu'un mot-clé.
6. Afficher des liens vers la fiche de la déclaration, ses sources et son statut d'attribution.

**Important :** un mot-clé présent dans une déclaration ne signifie pas que le parti soutient, rejette ou propose une mesure sur cet axe. Les résultats actuels sont des **repérages à vérifier**, pas des rapprochements qualifiés. Aucun résultat n'est affiché comme une position de doctrine consolidée. Une absence de résultat ne signifie pas qu'aucune prise de position n'existe.

## Second niveau souhaitable : rattachement définitif contrôlé

Pour stabiliser les comparaisons lors des prochains imports, prévoir un champ structuré pour chaque expression :

```json
{
  "axis_ids": ["nucleaire::nouveaux-reacteurs"],
  "axis_qualification": "verified",
  "axis_evidence_source_ids": ["identifiant-de-source"]
}
```

Cette structure est **une recommandation**, pas un champ déjà alimenté. Elle suppose une validation humaine de la citation et du lien entre une proposition et l'axe, afin de :
- distinguer faits rapportés, propositions, soutien, rejet et absence de position ;
- conserver la date de la prise de parole plutôt que la seule date de collecte ;
- maintenir une traçabilité source → expression → axe ;
- permettre des comparaisons entre partis sans inférence automatique de doctrine.

## Vérifications conseillées

- Tester les axes génériques (« Objectifs », « Financement », « Calendrier ») et les axes spécifiques (« Nouveaux réacteurs », « Moratoires »).
- Vérifier les résultats contenant une négation ou citant la position d'un opposant.
- Contrôler que les expressions `pending` portent visiblement la mention « À confirmer ».
- Vérifier qu'une thématique n'affiche pas d'expression sans lien `theme_ids`.
- Lorsqu'une règle lexicale manque, afficher l'absence de règle, plutôt que d'inventer une association.

## Titres de présentation

Les titres éditoriaux améliorés figurent dans `src/app.js` (`revisedAnalysisTitles` et `expressionTitle`). Ils ne modifient **ni** les citations, **ni** les propositions originales, **ni** les sources du corpus.
