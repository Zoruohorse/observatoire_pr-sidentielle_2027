import json,re,sys
from pathlib import Path
from datetime import date
root=Path(__file__).resolve().parents[1]/'data'
D={p.stem:json.loads(p.read_text(encoding='utf-8')) for p in root.glob('*.json')}
errors=[]; ids={}
for k,rows in D.items():
 ids[k]=set()
 for x in rows:
  i=x.get('id','')
  if not re.fullmatch('[a-z0-9-]+',i) or i in ids[k]:errors.append(f'{k}: identifiant invalide ou dupliqué {i}')
  ids[k].add(i)
  if x.get('date'):
   try:date.fromisoformat(x['date'])
   except ValueError:errors.append(f'{k}/{i}: date invalide')
for k,rows in D.items():
 for x in rows:
  for field,target in {'party_id':'parties','actor_id':'actors','from_id':'actors','to_id':'actors','theme_ids':'themes','party_ids':'parties','actor_ids':'actors','position_ids':'positions','source_ids':'sources'}.items():
   v=x.get(field,[]);v=v if isinstance(v,list) else [v] if v else []
   for ref in v:
    if ref not in ids[target]:errors.append(f'{k}/{x["id"]}: référence inconnue {field}={ref}')
  if k in ('positions','relations') and x.get('status')=='verified' and not x.get('source_ids'):errors.append(f'{k}/{x["id"]}: vérifié sans source')
print('\n'.join(errors) if errors else 'Corpus valide.')
sys.exit(bool(errors))
