# Observatoire présidentiel 2027

Application statique sans dépendance externe. Corpus initial vide : 22 thèmes et 11 forces politiques constituent uniquement un référentiel de départ, à adapter.

## Démarrage
Depuis ce dossier : `python -m http.server 8000`, puis http://localhost:8000. Ne pas ouvrir index.html directement (chargement JSON via HTTP).

## GitHub
Décompresser le ZIP, copier son contenu à la racine d'un nouveau dépôt privé, puis commit/push. Pour un corpus exclusivement public et après autorisation, activer Settings > Pages > Deploy from a branch > main / (root). Un dépôt privé ne garantit pas que son site Pages soit privé. Ne jamais publier les analyses internes RTE sur un site public. Pour les données internes, utiliser un hébergement authentifié approuvé par RTE ; cette application ne fournit pas d'authentification.

## Alimentation
Modifier les JSON dans data/ selon docs/modele-donnees.md. Conserver les identifiants et les anciennes expressions. Lancer `python scripts/validate.py` avant chaque commit. La CI lance ce contrôle automatiquement. Aucun connecteur Curebot ni outil de saisie collaborative n'est inclus ; l'alimentation se fait par fichiers JSON. Les analyses de cohérence et les implications doivent être rédigées et validées humainement.
