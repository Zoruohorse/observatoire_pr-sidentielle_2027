"""Validation du référentiel de l'observatoire et du lot Curebot 100 ressources."""
import json
import re
import sys
from collections import Counter
from datetime import date
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "data"
data = {p.stem: json.loads(p.read_text(encoding="utf-8"))
        for p in root.glob("*.json") if p.stem not in ("influence_20261210", "influence_complement_20261210")}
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


# Deuxième Smartfolder (33 nouvelles ressources, 39 expressions distinctes).
path2 = root / "updates" / "corpus_20261209_02.json"
if path2.exists():
    batch2 = json.loads(path2.read_text(encoding="utf-8"))
    expected = {"audit": 33, "sources": 33, "positions": 39, "analyses": 10, "impacts": 6, "signals": 5}
    for name, count in expected.items():
        if len(batch2.get(name, [])) != count:
            errors.append(f"Deuxième lot : {name} contient {len(batch2.get(name, []))} entrées au lieu de {count}.")
    for name in ("sources", "positions", "analyses", "impacts", "signals"):
        data[name] += batch2.get(name, [])
    rows2 = [item.get("row") for item in batch2.get("audit", [])]
    if len(set(rows2)) != len(rows2) or set(rows2) != set(range(2, 35)):
        errors.append("Deuxième lot : audit ligne par ligne incomplet (lignes 2 à 34).")
    for item in batch2.get("audit", []):
        if not item.get("is_reviewed") or not item.get("source_id") or not item.get("decision"):
            errors.append(f"Deuxième lot : qualification incomplète ligne {item.get('row')}.")
    for item in batch2.get("positions", []):
        if not item.get("date") or not item.get("date_basis"):
            errors.append(f"Deuxième lot : date ou justification manquante {item.get('id')}.")
        if not item.get("source_ids"):
            errors.append(f"Deuxième lot : expression sans source {item.get('id')}.")
    historical = [x for x in batch2.get("audit", []) if x.get("historical")]
    if sorted(x.get("row") for x in historical) != [33, 34]:
        errors.append("Deuxième lot : les deux archives historiques doivent être identifiées.")
    if any(x.get("source_row") in [33, 34] for x in batch2.get("positions", [])):
        errors.append("Deuxième lot : les archives 2021/2022 ne doivent pas créer de positions actuelles.")
    if any("cilab" in json.dumps(x, ensure_ascii=False).lower() or "citlab" in json.dumps(x, ensure_ascii=False).lower()
           for group in ("sources", "positions", "analyses", "impacts", "signals")
           for x in batch2.get(group, [])):
        errors.append("Deuxième lot : référence à une note interne non citable.")
else:
    errors.append("Deuxième lot introuvable : data/updates/corpus_20261209_02.json.")

# Troisième Smartfolder (100 ressources, dont deux URL déjà présentes et une note non diffusable).
path3 = root / "updates" / "corpus_20261209_03.json"
if path3.exists():
    batch3 = json.loads(path3.read_text(encoding="utf-8"))
    expected3 = {"audit": 100, "sources": 98, "positions": 45, "analyses": 15, "impacts": 9, "signals": 7}
    for key, count in expected3.items():
        if len(batch3.get(key, [])) != count:
            errors.append(f"Troisième lot : {key} contient {len(batch3.get(key, []))} éléments, attendu {count}.")
    rows3 = [entry.get("row") for entry in batch3.get("audit", [])]
    if set(rows3) != set(range(2, 102)) or len(rows3) != len(set(rows3)):
        errors.append("Troisième lot : audit incomplet, lignes Excel 2 à 101 attendues.")
    for entry in batch3.get("audit", []):
        if not entry.get("source_id") or not entry.get("decision"):
            errors.append(f"Troisième lot : ligne {entry.get('row')} sans qualification ou référence.")
    for entry in batch3.get("positions", []):
        if not entry.get("source_ids") or not entry.get("date") or not entry.get("date_basis"):
            errors.append(f"Troisième lot : expression mal documentée {entry.get('id')}.")
        if entry.get("status") == "verified" and not entry.get("quote"):
            errors.append(f"Troisième lot : vérifié sans verbatim {entry.get('id')}.")
    for group in ("sources", "positions", "analyses", "impacts", "signals"):
        for entry in batch3.get(group, []):
            value = json.dumps(entry, ensure_ascii=False).lower()
            if "cilab" in value or "citlab" in value:
                errors.append(f"Troisième lot : mention à un document interne dans {group}/{entry.get('id')}.")
        data[group] += batch3.get(group, [])
    known_position_ids = {item.get("id") for item in data["positions"]}
    known_source_ids = {item.get("id") for item in data["sources"]}
    for supplement in batch3.get("source_augmentations", []):
        if supplement.get("source_id") not in known_source_ids:
            errors.append(f"Troisième lot : source de fusion manquante {supplement.get('source_id')}.")
        for pid in supplement.get("position_ids", []):
            if pid not in known_position_ids:
                errors.append(f"Troisième lot : position à enrichir introuvable {pid}.")
    for item in batch3.get("actor_updates", []):
        for sid in item.get("source_ids", []):
            if sid not in known_source_ids:
                errors.append(f"Troisième lot : source d'acteur introuvable {sid}.")
else:
    errors.append("Troisième lot introuvable : data/updates/corpus_20261209_03.json.")


# Quatrième Smartfolder : 95 décisions, URL préexistantes conservées sans dupliquer les fiches.
path4 = root / "updates" / "corpus_20261209_04.json"
if path4.exists():
    batch4 = json.loads(path4.read_text(encoding="utf-8"))
    expected4 = {"audit":95, "sources":43, "positions":32, "analyses":10,
                 "impacts":6, "signals":5, "relations":6}
    for key, expected in expected4.items():
        if len(batch4.get(key, [])) != expected:
            errors.append(f"Quatrième lot : {key} {len(batch4.get(key, []))} au lieu de {expected}")
    rows4 = [x.get("row") for x in batch4.get("audit", [])]
    if set(rows4) != set(range(2, 97)) or len(rows4) != len(set(rows4)):
        errors.append("Quatrième lot : audit ligne par ligne incomplet (lignes 2 à 96).")
    for x in batch4.get("audit", []):
        if not x.get("source_id") or not x.get("decision") or not x.get("is_reviewed"):
            errors.append(f"Quatrième lot : ligne {x.get('row')} sans qualification.")
    for x in batch4.get("positions", []):
        if not x.get("source_ids") or not x.get("date") or not x.get("date_basis"):
            errors.append(f"Quatrième lot : expression non documentée {x.get('id')}.")
        if x.get("status") == "verified" and not x.get("quote"):
            errors.append(f"Quatrième lot : expression vérifiée sans citation {x.get('id')}.")
    for group in ("sources", "positions", "analyses", "impacts", "signals", "relations"):
        data[group] += batch4.get(group, [])
    all_source_ids = {x.get("id") for x in data["sources"]}
    all_position_ids = {x.get("id") for x in data["positions"]}
    for x in batch4.get("audit", []):
        if x.get("source_id") not in all_source_ids:
            errors.append(f"Quatrième lot : source de la ligne {x.get('row')} introuvable.")
    for x in batch4.get("actor_updates", []):
        if any(sid not in all_source_ids for sid in x.get("source_ids", [])):
            errors.append(f"Quatrième lot : acteur {x.get('name')} sans source.")
    for x in batch4.get("source_augmentations", []):
        if x.get("source_id") not in all_source_ids or any(pid not in all_position_ids for pid in x.get("position_ids", [])):
            errors.append(f"Quatrième lot : fusion de sources invalide : {x}.")
    if len(batch4.get("actor_updates", [])) != 4:
        errors.append("Quatrième lot : mises à jour des acteurs incomplètes.")
    for x in batch4.get("sources", []):
        url = x.get("url", "")
        if not url.startswith(("https://", "http://")):
            errors.append(f"Quatrième lot : URL non publique {x.get('id')}.")
    for x in batch4.get("relations", []):
        if x.get("status") != "verified" or not x.get("source_ids"):
            errors.append(f"Quatrième lot : relation sans source vérifiée {x.get('id')}.")
else:
    errors.append("Quatrième lot introuvable : corpus_20261209_04.json.")


# Réseaux d'influence : source publique obligatoire, catégories vérifiées, provenance du secteur.
influence_path = root / "influence_20261210.json"
influence = {}
if influence_path.exists():
    influence = json.loads(influence_path.read_text(encoding="utf-8"))
    for kind, expected in (("sources", 25), ("actor_updates", 75), ("relations", 66)):
        if len(influence.get(kind, [])) != expected:
            errors.append(f"Réseaux d'influence : {kind} {len(influence.get(kind, []))}, attendu {expected}.")
    for group in ("sources", "relations"):
        data[group] += influence.get(group, [])
    public_source_ids = {source.get("id") for source in influence.get("sources", [])}
    all_source_ids = {source.get("id") for source in data["sources"]}
    all_theme_ids = {theme.get("id") for theme in data["themes"]}
    for source in influence.get("sources", []):
        if not str(source.get("url") or "").startswith("https://"):
            errors.append(f"Source d'influence non publique : {source.get('id')}.")
    for actor in influence.get("actor_updates", []):
        if not actor.get("name") or not actor.get("party_id"):
            errors.append(f"Acteur du réseau incomplet : {actor.get('id')}.")
        for sid in actor.get("source_ids", []):
            if sid not in all_source_ids:
                errors.append(f"Acteur d'influence sans source publique existante : {actor.get('id')} / {sid}.")
    for relation in influence.get("relations", []):
        ref = relation.get("id", "?")
        if relation.get("status") != "verified" or not relation.get("evidence_note"):
            errors.append(f"Relation {ref} non qualifiée.")
        if not relation.get("relationship_kind"):
            errors.append(f"Relation {ref} sans catégorie documentaire.")
        if not relation.get("source_ids") or any(sid not in public_source_ids for sid in relation.get("source_ids", [])):
            errors.append(f"Relation {ref} sans source publique du registre d'influence.")
        if any(tid not in all_theme_ids for tid in relation.get("theme_ids", [])):
            errors.append(f"Relation {ref}: thématique inconnue.")
        if not relation.get("from_id") or not relation.get("to_id"):
            errors.append(f"Relation {ref}: extrémités manquantes.")
    forbidden_tokens = ("cilab-", "citlab-", "20261019 cilab")
    if any(token in json.dumps(influence, ensure_ascii=False).lower() for token in forbidden_tokens):
        errors.append("Réseau d'influence : référence à une note non diffusable.")
else:
    errors.append("Réseau d'influence public absent : influence_20261210.json.")


# Complément sectoriel : seuls les liens recoupés publiquement sont affichés comme vérifiés.
complement_path = root / "influence_complement_20261210.json"
complement = {}
if complement_path.exists():
    complement = json.loads(complement_path.read_text(encoding="utf-8"))
    expected = {"sources": 10, "actor_updates": 16, "relations": 42}
    for key, count in expected.items():
        if len(complement.get(key, [])) != count:
            errors.append(f"Complément réseaux : {key} {len(complement.get(key, []))} au lieu de {count}.")
    if sum(r.get("status") == "verified" for r in complement.get("relations", [])) != 32:
        errors.append("Complément réseaux : les 32 relations recoupées ont changé.")
    if sum(r.get("status") == "pending" for r in complement.get("relations", [])) != 10:
        errors.append("Complément réseaux : les 10 pistes en attente ont changé.")
    for kind in ("sources", "relations"):
        data[kind] += complement.get(kind, [])
    public_ids = {x.get("id") for x in complement.get("sources", [])}
    for x in complement.get("sources", []):
        if not str(x.get("url") or "").startswith("https://"):
            errors.append(f"Complément : URL publique invalide {x.get('id')}.")
    for x in complement.get("relations", []):
        st = x.get("status")
        if st == "verified" and (not x.get("source_ids") or any(sid not in public_ids for sid in x.get("source_ids", []))):
            errors.append(f"Complément : relation vérifiée sans source publique {x.get('id')}.")
        if st == "pending" and x.get("source_ids"):
            errors.append(f"Complément : relation à confirmer présentée avec une référence inexistante {x.get('id')}.")
        if st not in ("verified", "pending"):
            errors.append(f"Complément : statut inconnu {x.get('id')}.")
        if not x.get("publication_level"):
            errors.append(f"Complément : niveau de publication absent {x.get('id')}.")
    forbidden = ("cilab-", "citlab-", "20261019 cilab")
    if any(token in json.dumps(complement, ensure_ascii=False).lower() for token in forbidden):
        errors.append("Complément réseaux : référence à une note non diffusable.")
else:
    errors.append("Complément sectoriel introuvable : influence_complement_20261210.json.")

# Les fiches de personnalités sont complétées à l'exécution par la jointure
# des expressions et les mises à jour d'acteurs. Reproduire cet ensemble pour
# valider les identifiants des relations entre candidats et responsables.
def norm_name(s):
    import unicodedata
    s = ''.join(c for c in unicodedata.normalize("NFD", str(s or ""))
                if not unicodedata.combining(c)).lower()
    return re.sub(r"(^-+|-+$)", "", re.sub(r"[^a-z0-9]+", "-", s))

# Veille externe approuvée : complète sans modifier les quatre lots Smartfolder.
additional_path = root / "updates" / "political_project_positions_20261215.json"
if additional_path.exists():
    additional = json.loads(additional_path.read_text(encoding="utf-8"))
    expected_additional = {"sources": 8, "actors": 4, "positions": 6,
                           "position_links": 2, "project_links": 4}
    for key, n in expected_additional.items():
        if not isinstance(additional.get(key), list) or len(additional[key]) != n:
            errors.append(f"Veille externe : {key} doit contenir {n} éléments.")
    original_ids = {k: {x.get("id") for x in data[k]} for k in ("sources", "positions", "actors")}
    for kind in ("sources", "positions", "actors"):
        for record in additional.get(kind, []):
            if record.get("id") in original_ids[kind]:
                errors.append(f"Veille externe : doublon avec le corpus {kind}/{record.get('id')}")
        data[kind] += additional.get(kind, [])
    additional_positions = {x.get("id"): x for x in data["positions"]}
    additional_actors = {x.get("id"): x for x in data["actors"]}
    additional_sources = {x.get("id"): x for x in data["sources"]}
    for pos in additional.get("positions", []):
        if not pos.get("date") or not pos.get("date_basis") or not pos.get("source_ids"):
            errors.append(f"Veille externe : expression incomplète {pos.get('id')}")
        if pos.get("status") == "verified" and (not pos.get("quote") or not pos.get("quote_status")):
            errors.append(f"Veille externe : expression vérifiée sans verbatim {pos.get('id')}")
        if pos.get("scope") == "collective parlementaire" and pos.get("party_id"):
            errors.append("La résolution pluripartite ne doit pas recevoir un parti unique.")
        if any(sid not in additional_sources for sid in pos.get("source_ids", [])):
            errors.append(f"Veille externe : source manquante {pos.get('id')}")
    for link in additional.get("position_links", []):
        expression = additional_positions.get(link.get("position_id"))
        if not expression:
            errors.append(f"Veille externe : expression source introuvable {link.get('position_id')}")
            continue
        actor_ids = link.get("actor_ids", [])
        if any(id not in additional_actors for id in actor_ids):
            errors.append(f"Veille externe : personnalité manquante pour {expression['id']}")
        expression["actor_ids"] = list(set(expression.get("actor_ids", []) + actor_ids))
    projects_by_id = {p.get("id"): p for p in data["projects"]}
    for link in additional.get("project_links", []):
        project = projects_by_id.get(link.get("project_id"))
        if not project:
            errors.append(f"Veille externe : projet inconnu {link.get('project_id')}")
            continue
        for pid in link.get("position_ids", []):
            if pid not in additional_positions:
                errors.append(f"Veille externe : expression liée au projet introuvable {pid}")
            elif pid not in project.get("position_ids", []):
                errors.append(f"Veille externe : projet non synchronisé avec l'expression {project['id']}/{pid}")
    for p in data["positions"]:
        if p.get("actor_label") == "Signataires de la résolution n° 3293" and p.get("party_id"):
            errors.append("La résolution n° 3293 ne peut être présentée comme une position de parti.")
else:
    errors.append("Veille externe validée manquante : political_project_positions_20261215.json.")

# Compléments Excel approuvés : sources additionnelles, réserve chronologique et élu territorial.
excel_path = root / "updates" / "corpus_grands_projets_complements_20261215.json"
if excel_path.exists():
    extras = json.loads(excel_path.read_text(encoding="utf-8"))
    expected_excel = {"sources": 4, "actors": 1, "positions": 1,
                      "source_augmentations": 1, "position_updates": 1, "project_links": 1}
    for key, n in expected_excel.items():
        if not isinstance(extras.get(key), list) or len(extras[key]) != n:
            errors.append(f"Compléments Excel : attendu {n} éléments dans {key}.")
    for kind in ("sources", "actors", "positions"):
        present = {x.get("id") for x in data[kind]}
        for x in extras.get(kind, []):
            if x.get("id") in present:
                errors.append(f"Compléments Excel : identifiant dupliqué {kind}/{x.get('id')}")
        data[kind] += extras.get(kind, [])
    excel_positions = {x.get("id"): x for x in data["positions"]}
    excel_sources = {x.get("id"): x for x in data["sources"]}
    for p in extras.get("positions", []):
        if p.get("status") != "pending" or p.get("party_id") is not None or not p.get("quote"):
            errors.append("Gil Avérous : expression territoriale doit rester à confirmer et sans parti assigné.")
        if p.get("actor_id") != "independant-gil-averous":
            errors.append("Gil Avérous : identifiant du profil incohérent.")
        if not all(sid in excel_sources for sid in p.get("source_ids", [])):
            errors.append("Gil Avérous : sources inexistantes.")
    for aug in extras.get("source_augmentations", []):
        target = excel_positions.get(aug.get("position_id"))
        if not target:
            errors.append(f"Compléments Excel : augmentation sans expression {aug.get('position_id')}")
            continue
        if any(sid not in excel_sources for sid in aug.get("source_ids", [])):
            errors.append(f"Compléments Excel : source introuvable pour {aug.get('position_id')}")
        target["source_ids"] = list(set(target.get("source_ids", []) + aug.get("source_ids", [])))
    for update in extras.get("position_updates", []):
        target = excel_positions.get(update.get("position_id"))
        changes = update.get("changes", {})
        if not target or target.get("status") != "pending":
            errors.append("Retailleau : expression manquante ou statut changé.")
            continue
        if any(k not in {"source_note", "date_display"} for k in changes):
            errors.append("Retailleau : seule une note et la date d'affichage peuvent changer.")
        target.update(changes)
    for link in extras.get("project_links", []):
        project = next((p for p in data["projects"] if p.get("id") == link.get("project_id")), None)
        if not project or project.get("id") != "dc-chateauroux":
            errors.append("Compléments Excel : rattachement au mauvais projet.")
            continue
        if any(pid not in project.get("position_ids", []) for pid in link.get("position_ids", [])):
            errors.append("Compléments Excel : expression Gil Avérous non synchronisée dans Ozans.")
        if any(sid not in project.get("source_ids", []) for sid in link.get("source_ids", [])):
            errors.append("Compléments Excel : sources Ruffin / Gil non synchronisées dans Ozans.")
else:
    errors.append("Compléments Excel absents : corpus_grands_projets_complements_20261215.json.")

# Complément primaire UFE : 9 lignes du fichier du 16 décembre, paroles datées du 23 juin 2026.
ufe_path = root / "updates" / "corpus_ufe_20260623.json"
ufe = {}
if ufe_path.exists():
    ufe = json.loads(ufe_path.read_text(encoding="utf-8"))
    expected_ufe = {"audit": 9, "sources": 9, "actors": 3, "positions": 42, "analyses": 2}
    for group, expected_count in expected_ufe.items():
        items = ufe.get(group)
        if not isinstance(items, list) or len(items) != expected_count:
            errors.append(f"UFE : {group} incomplet, attendu {expected_count}.")
    ufe_rows = [item.get("row") for item in ufe.get("audit", [])]
    if sorted(ufe_rows) != list(range(2, 11)):
        errors.append("UFE : audit non exhaustif des lignes Excel 2 à 10.")
    for item in ufe.get("audit", []):
        if item.get("expression_date") != "2026-06-23" or not item.get("is_reviewed"):
            errors.append(f"UFE : audit ligne {item.get('row')} mal daté ou non validé.")
        if not item.get("source_url", "").startswith("https://www.youtube.com/"):
            errors.append(f"UFE : source publique manquante pour la ligne {item.get('row')}.")
    valid_ufe_sources = {item.get("id") for item in ufe.get("sources", [])}
    for item in ufe.get("sources", []):
        if item.get("date") != "2026-06-23" or item.get("found_at") != "2026-12-16":
            errors.append(f"UFE : date de diffusion/collecte confondue pour {item.get('id')}.")
        if not item.get("url", "").startswith("https://www.youtube.com/"):
            errors.append(f"UFE : source interne ou lien invalide pour {item.get('id')}.")
    for item in ufe.get("positions", []):
        if (item.get("date") != "2026-06-23" or item.get("date_inferred") is not False
            or item.get("scope") != "individuelle" or not item.get("origin_organization")
            or item.get("status") != "verified" or not item.get("quote")
            or not item.get("video_timecode")):
            errors.append(f"UFE : expression mal qualifiée {item.get('id')}.")
        if any(sid not in valid_ufe_sources for sid in item.get("source_ids", [])):
            errors.append(f"UFE : source inconnue {item.get('id')}.")
        if "grands-projets" in item.get("theme_ids", []):
            errors.append(f"UFE : rattachement territorial injustifié {item.get('id')}.")
    for group in ("sources", "actors", "positions", "analyses"):
        existing = {item.get("id") for item in data[group]}
        if any(item.get("id") in existing for item in ufe.get(group, [])):
            errors.append(f"UFE : doublon de référence dans {group}.")
        data[group] += ufe.get(group, [])
else:
    errors.append("Corpus UFE 2026 absent.")

renaissance = json.loads((root / "updates" / "renaissance_20261218.json").read_text(encoding="utf-8"))
for group, count in {"audit": 37, "positions": 32, "sources": 31, "augmentations": 3}.items():
    if len(renaissance[group]) != count:
        errors.append(f"Renaissance : nombre incorrect pour {group}")
if sorted(x["row"] for x in renaissance["audit"]) != list(range(2, 39)):
    errors.append("Renaissance : lignes Excel 2 à 38 attendues")
for group in ("sources", "positions"):
    data[group].extend(renaissance[group])
re_sources = {x["id"]: x for x in data["sources"]}
re_positions = {x["id"]: x for x in data["positions"]}
for extra in renaissance["augmentations"]:
    p = re_positions[extra["position_id"]]
    p["source_ids"] = list(dict.fromkeys(extra["source_ids"] + p["source_ids"] if extra["quote"] else p["source_ids"] + extra["source_ids"]))
    if extra["quote"]:
        p.update(status="verified", quote=extra["quote"], quote_status="exact-extrait-du-fichier-source")
for row in renaissance["audit"]:
    sid = row["source_id"]
    if sid not in re_sources or not row["decision"] or not row["position_ids"]:
        errors.append(f"Renaissance : ligne incomplète {row['row']}")
    if not row["primary_url"].startswith("https://") and row["row"] not in (5, 23):
        errors.append(f"Renaissance : URL manquante ligne {row['row']}")
    for pid in row["position_ids"]:
        if sid not in re_positions.get(pid, {}).get("source_ids", []):
            errors.append(f"Renaissance : lien manquant {sid} / {pid}")
for expr in renaissance["positions"]:
    if expr["status"] == "verified" and not re_sources[expr["source_ids"][0]]["url"].startswith("https://"):
        errors.append(f"Renaissance : expression sans référence publique {expr['id']}")

runtime_actor_ids = set()
collective_labels = {'LFI','Groupe LFI','LFI / équipe Mélenchon','Les Écologistes',
                     'LFI / programme Mer','Alliance LFI–Les Écologistes',
                      'Signataires de la résolution n° 3293'}
for x in data["positions"]:
    if x.get("actor_label") and x["actor_label"] not in collective_labels:
        runtime_actor_ids.add((x.get("party_id") or "independant") + "-" + norm_name(x["actor_label"]))
for bt in (batch3 if path3.exists() else {}, batch4 if path4.exists() else {}):
    for x in bt.get("actor_updates", []):
        runtime_actor_ids.add(x["id"])

for person in influence.get('actor_updates', []):
    runtime_actor_ids.add(person['id'])
for person in complement.get('actor_updates', []):
    runtime_actor_ids.add(person['id'])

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

ids['actors'].update(runtime_actor_ids)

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


# Référentiel territorial: fiches séparées des prises de position génériques.
projects = data.get("projects", [])
required_projects = {
    "fos-jonquieres", "landes-de-gascogne", "golfe-de-gascogne", "gila",
    "amiens-petit-caux", "eguzon-marmagne", "chaingy-dambron",
    "celtic-interconnector", "dc-chateauroux", "dc-dunkerque-loon-plage",
    "dc-bosquel", "dc-escaudain", "dc-fouju", "dc-poulainville", "dc-montereau"
}
if {p.get("id") for p in projects} != required_projects:
    errors.append("Référentiel grands projets : un ou plusieurs des 15 projets manquent.")
if sum(p.get("type") == "reseau-rte" for p in projects) != 8 or sum(
        p.get("type") == "data-center" for p in projects) != 7:
    errors.append("Référentiel grands projets : attendu 8 projets RTE et 7 sites ou territoires de data centers.")
for p in projects:
    project_id = p.get("id")
    if not p.get("name") or not p.get("area") or not p.get("description"):
        errors.append(f"Projet {project_id}: fiche descriptive incomplète.")
    if p.get("type") == "reseau-rte" and not str(p.get("official_url") or "").startswith("https://"):
        errors.append(f"Projet RTE {project_id}: référence publique officielle absente.")
    if p.get("official_url") and not str(p["official_url"]).startswith("https://"):
        errors.append(f"Projet {project_id}: URL institutionnelle invalide.")
    # Les repères externes d'un projet sont distincts des prises de position politiques.
    context = p.get("documentary_context")
    if context is not None:
        if not isinstance(context, dict) or not str(context.get("origin_url") or "").startswith("https://"):
            errors.append(f"Projet {project_id}: origine de la cartographie non qualifiée.")
        else:
            try:
                date.fromisoformat(context.get("as_of", ""))
            except (TypeError, ValueError):
                errors.append(f"Projet {project_id}: date du corpus documentaire invalide.")
            for group, required in (("facts", ("label", "value", "detail")),
                                    ("watchpoints", ("title", "description"))):
                entries = context.get(group, [])
                if not isinstance(entries, list):
                    errors.append(f"Projet {project_id}: catégorie documentaire {group} invalide.")
                    continue
                for index, entry in enumerate(entries, start=1):
                    if not isinstance(entry, dict) or any(not entry.get(k) for k in required):
                        errors.append(f"Projet {project_id}: entrée {group}/{index} incomplète.")
                        continue
                    refs = entry.get("references", [])
                    if not isinstance(refs, list) or not refs or any(
                            not isinstance(ref, dict) or not ref.get("label") or
                            not str(ref.get("url") or "").startswith("https://") for ref in refs):
                        errors.append(f"Projet {project_id}: références absentes ou invalides dans {group}/{index}.")
    for pid in p.get("position_ids", []):
        expression = next((x for x in data["positions"] if x.get("id") == pid), None)
        if expression is None:
            continue  # Le contrôle générique des références signale aussi cet identifiant.
        import unicodedata
        def normalized(s):
            return "".join(c for c in unicodedata.normalize("NFD", str(s or "").lower())
                           if not unicodedata.combining(c))
        statement = normalized(" ".join(str(expression.get(k) or "")
                                        for k in ("title", "proposal", "arguments", "quote")))
        if not any(normalized(k) in statement for k in p.get("keywords", [])):
            errors.append(f"Projet {project_id}: rattachement {pid} sans mention explicite du projet.")

if errors:
    print("\n".join(errors))
else:
    print(f"Corpus valide : {328 + len(ufe.get('audit', [])) + len(renaissance['audit'])} lignes auditées, {len(data['positions'])} expressions politiques, 15 grands projets, références cohérentes.")
sys.exit(bool(errors))
