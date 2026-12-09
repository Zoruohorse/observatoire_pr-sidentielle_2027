"""Validation du référentiel de l'observatoire et du lot Curebot 100 ressources."""
import json
import re
import sys
from collections import Counter
from datetime import date
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "data"
data = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in root.glob("*.json")}
errors = []

# Le fichier d'import conserve le journal des 100 décisions ainsi que les fiches liées.
path = root / "updates" / "corpus_20261209.json"
if path.exists():
    corpus = json.loads(path.read_text(encoding="utf-8"))
    for name in ("sources", "positions", "analyses", "impacts", "signals"):
        if not isinstance(corpus.get(name), list):
            errors.append(f"Lot Curebot: champ absent {name}")
            continue
        data[name] += corpus[name]
    if len(corpus.get("audit", [])) != 100:
        errors.append("Lot Curebot: l'audit doit couvrir 100 lignes.")
    if sum(1 for item in corpus.get("sources", []) if item.get("source_row") is not None) != 100:
        errors.append("Lot Curebot: les 100 lignes d'export doivent conserver une référence publique ou une entrée masquée.")
    if len(corpus.get("positions", [])) != 69:
        errors.append("Lot Curebot: le nombre des expressions a changé sans nouveau contrôle éditorial.")
    rows = [x.get("row") for x in corpus.get("audit", [])]
    if len(rows) != len(set(rows)):
        errors.append("Lot Curebot: doublons de lignes d'audit.")
    for item in corpus.get("audit", []):
        if not item.get("decision") or not item.get("source_id"):
            errors.append(f"Lot Curebot: qualification incomplète ligne {item.get('row')}")
    for item in corpus.get("positions", []):
        if not item.get("date") or not item.get("date_basis"):
            errors.append(f"Lot Curebot: date ou provenance de date manquante pour {item.get('id')}")
    if any(item.get('id') == 'modem' for item in data.get('parties', [])):
        errors.append('MoDem ne doit plus figurer parmi les forces politiques.')
    if any(str(s.get('id', '')).startswith('cilab-') for s in data.get('sources', [])):
        errors.append('Références aux documents non citables présentes dans le catalogue public.')
else:
    errors.append("Lot Curebot introuvable : data/updates/corpus_20261209.json")

ids = {}
for group, items in data.items():
    if not isinstance(items, list):
        errors.append(f"{group} n'est pas un tableau JSON.")
        continue
    ids[group] = set()
    for item in items:
        identifier = item.get("id", "")
        if not re.fullmatch(r"[a-z0-9-]+", identifier) or identifier in ids[group]:
            errors.append(f"{group}: identifiant invalide ou dupliqué {identifier}")
        ids[group].add(identifier)
        if item.get("date"):
            try:
                date.fromisoformat(item["date"])
            except (ValueError, TypeError):
                errors.append(f"{group}/{identifier}: date invalide")

references = {
    "party_id": "parties", "actor_id": "actors", "from_id": "actors",
    "to_id": "actors", "theme_ids": "themes", "party_ids": "parties",
    "actor_ids": "actors", "position_ids": "positions", "source_ids": "sources",
}
for group, items in data.items():
    if not isinstance(items, list):
        continue
    for item in items:
        identifier = item.get("id", "")
        for field, target in references.items():
            value = item.get(field, [])
            values = value if isinstance(value, list) else ([value] if value else [])
            for reference in values:
                if reference not in ids.get(target, set()):
                    errors.append(f"{group}/{identifier}: référence inconnue {field}={reference}")
        if group == "positions" and item.get("status") == "verified":
            if not item.get("source_ids") or not item.get("quote"):
                errors.append(f"{group}/{identifier}: vérifié sans source et verbatim")
        if group == "positions" and item.get("quote") and item.get("quote_status") == "non-disponible":
            errors.append(f"{group}/{identifier}: incohérence citation et statut")

if path.exists():
    for item in corpus.get("audit", []):
        if item.get("source_id") not in ids.get("sources", set()):
            errors.append(f"Audit/{item.get('row')}: source introuvable.")
    corpus_ids = [p["id"] for p in corpus.get("positions", [])]
    if len(corpus_ids) != len(set(corpus_ids)):
        errors.append("Lot Curebot: positions dupliquées.")

if errors:
    print("\n".join(errors))
else:
    print("Corpus valide : 100 sources auditées, 69 expressions, références cohérentes.")
sys.exit(bool(errors))
