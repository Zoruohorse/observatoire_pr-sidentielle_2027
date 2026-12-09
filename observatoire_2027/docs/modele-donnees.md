# Modèle de données
Chaque fichier est un tableau JSON. Identifiants uniques, stables, ASCII minuscules, chiffres et tirets. Dates ISO AAAA-MM-JJ. Les exemples ci-dessous sont des gabarits, non des données à publier.

- themes : id, name, family, axes (tableau de chaînes).
- parties : id, name.
- actors : id, name, party_id, role, bio, source_ids. L'affiliation historique d'une expression est conservée dans positions.party_id.
- positions : id, title, party_id, actor_id (facultatif), theme_ids, date, scope, orientation, proposal, arguments, quote, source_ids, status. scope : programme, institutionnelle, candidat, individuelle, vote, expertise. status : verified, pending, disputed. Orientation : texte qualifié relativement à une proposition précise, jamais un score.
- sources : id, title, url, date, publisher, summary.
- analyses : id, title, date, author, status, body, theme_ids, party_ids, actor_ids, position_ids, source_ids.
- relations : id, from_id, to_id (acteurs), type, date, status, source_ids. Ne pas inférer l'influence à partir de la seule proximité.
- signals et impacts : id, title, date, author, status, body, theme_ids, party_ids, position_ids, source_ids.

## Exemple de structure (fictif, à remplacer)
```json
{"id":"expression-001","title":"Titre à renseigner","party_id":"ps","theme_ids":["nucleaire"],"date":"2026-12-01","scope":"individuelle","orientation":"À qualifier","proposal":"","arguments":"","quote":"","source_ids":[],"status":"pending"}
```

Une expression peut avoir plusieurs sources et thèmes. Un article peut documenter plusieurs expressions. Ne pas écraser les positions antérieures. Le comparateur affiche la dernière expression officielle vérifiée, pas une synthèse automatique ; examiner les expressions contradictoires dans la fiche croisée. Une absence de données n'est pas une absence de position. Les analyses de divergence doivent comparer des objets et périodes comparables. Séparer faits, verbatims, interprétations et implications potentielles.
