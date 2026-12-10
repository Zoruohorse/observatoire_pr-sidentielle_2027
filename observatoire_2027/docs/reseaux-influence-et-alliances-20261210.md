# Réseaux d’influence et contributeurs sectoriels – 10 décembre 2026

## Objectif et périmètre

Le module « Influence » relie les personnes, instances et équipes qui interviennent publiquement dans la conception, la coordination ou la défense de projets politiques relevant de l’**écologie, de l’énergie, du numérique, de l’IA, de la décarbonation et de l’industrie**.

La nouvelle base `data/influence_20261210.json` apporte **66 relations documentées**, **25 références publiques** et **75 entrées d’acteurs ou d’organisations à fusionner**. Elle complète les 6 relations déjà capitalisées dans le quatrième Smartfolder, soit **72 liens documentés dans la version actuelle**. Certaines relations relèvent des équipes présidentielles ; d’autres sont des responsabilités internes aux partis ou des coopérations parlementaires. Ce ne sont **pas 72 preuves d’influence personnelle ou de causalité**.

La base s’appuie exclusivement sur des références publiques (pages officielles des partis et campagnes, comptes rendus parlementaires, presse documentée). Aucun document de travail non diffusable n’est cité ni stocké dans le catalogue public.

## Deux regroupements politiques distincts

### LFI – Les Écologistes

- Accord de coalition rendu public **le 30 novembre 2026** : prise de position commune autour de Jean-Luc Mélenchon, coopérations programmatiques annoncées.
- **Le 10 décembre 2026, son adoption finale par les adhérents écologistes ne peut pas être présentée comme acquise** : consultation annoncée du 10 au 13 décembre.
- Les nœuds `org-lfi` et `org-ecologistes` restent **deux organisations distinctes**. Les responsables LFI et les responsables écologistes conservent leur formation d’origine.
- La commission Énergie et climat des Écologistes est représentée comme **une instance sectorielle**, non comme une personne. Les responsabilités issues d’une tribune de 2024 sont explicitement historiques.

Références : [accord officiel](https://melenchon2027.fr/programme/les-accords-de-coalition/), [organisation officielle LFI](https://lafranceinsoumise.fr/lfi-comment-ca-marche/), [commission Énergie et climat](https://commissions.lesecologistes.fr/trombinoscope/7SQWVNoUg525kG3Rf6hPM6/energie-et-climat).

### Parti socialiste – Place publique

- Équipe présidentielle commune de Raphaël Glucksmann documentée au début de **novembre 2026**. Les fonctions dans la campagne sont indiquées comme telles.
- Les nœuds `org-ps` et `org-place-publique` sont distincts et les personnalités portent leur **organisation d’origine**.
- Les travaux sectoriels propres à Place publique (notamment **Alain Podaire**, lien entre les comités énergie, industrie, technologie et écologie ; **Sarah Pigeaud**, coordination des travaux thématiques) restent des **responsabilités partisanes**, non des nominations présumées dans l’équipe présidentielle.
- Le soutien de **Yannick Jadot** à la campagne Glucksmann est présenté avec sa situation politique documentée après son départ des Écologistes en novembre 2026 ; ses déclarations antérieures ne sont pas rétroactivement attribuées au PS ou à Place publique.

Références : [organigramme de campagne – Public Sénat](https://www.publicsenat.fr/actualites/politique/document-lorganigramme-de-campagne-complet-de-raphael-glucksmann-olivier-faure-membre-du-comite-politique), [équipe projet de Place publique](https://place-publique.eu/pages/StqQsIhpkTsRX83NHHxa/l-equipe-projet).

## Couverture des autres formations

- **Renaissance / Gabriel Attal** : copilotes du programme, référents énergie, transition, numérique et IA, selon l’équipe officielle.
- **Horizons / Édouard Philippe** : pôle énergie et groupe « Grandes transitions », sans inventer des postes sectoriels distincts pour les membres.
- **LR / Bruno Retailleau** : secrétaires nationaux énergie, environnement, IA, industrie et économie circulaire. Ce sont des **fonctions partisanes** distinctes de la campagne.
- **Rassemblement national / Marine Le Pen** : chaîne de nomination des référents industrie-énergie et transports, selon un communiqué public.
- **PCF / Fabien Roussel** : direction de campagne et commission écologie du PCF.
- **Nouvelle Énergie / David Lisnard** : responsabilité du projet du mouvement.
- **Reconquête** : fondateur et secrétaire générale ; ces fonctions ne sont pas assimilées à une expertise énergie ou numérique.
- **La France Humaniste** : fondateur et président de l'association ; aucune responsabilité sectorielle déduite des seules fonctions de direction.

## Lecture et filtres de l’interface

Les relations sont filtrables par **force politique**, **organisation d’origine**, **thématique documentée**, **nature du lien** et **texte recherché**. Les accords entre formations s’affichent à part. Les autres liens sont regroupés par force politique, puis par organisation d’origine.

Les sources sont accessibles depuis chaque relation dans une section repliable. Les dates historiques restent affichées. Les organisations figurent dans les réseaux mais sont retirées de la liste « Personnalités », pour ne pas se faire passer pour des individus.

Les liens sont classés selon : mandat de campagne, mandat partisan, responsabilité interne, nomination publique, fonction documentée, coopération parlementaire, alliance annoncée ou campagne commune.

### Précautions de méthode

1. **Une nomination n’est pas une influence démontrée.** Elle établit une position dans une organisation.
2. **Une collaboration ne démontre pas une convergence complète.** Une cosignature d’amendement n’est pas un accord présidentiel.
3. **Un regroupement de navigation n’est pas une fusion partisane.**
4. **Une date historique ne vaut pas preuve de fonction actuelle.**
5. Les filtres thématiques sont affectés uniquement lorsque la fonction ou la relation est effectivement sectorielle. Un responsable des outils numériques de campagne n’est pas automatiquement un expert de la politique IA.
6. L’absence de lien signifie **non documenté dans ce corpus**, et non absence de relation réelle.

## Mise à jour

Pour chaque nouvelle source, distinguer la date de publication, la date de la nomination et la date d’extraction. Rechercher une référence publique directe, classer le lien, préserver l’organisation d’origine, renseigner `source_ids`, `relationship_kind`, `evidence_note` et les thèmes réellement démontrés. Ne modifier le statut de la coalition qu’après vérification publique des votes/communiqués.
