from pathlib import Path
import json,hashlib,shutil
for item in json.loads(Path('_publish-parts.json').read_text()):
 p=Path(item['target']);p.parent.mkdir(parents=True,exist_ok=True)
 with p.open('wb') as dest:
  for part in item['parts']:
   with open(part,'rb') as source:shutil.copyfileobj(source,dest)
 assert hashlib.sha256(p.read_bytes()).hexdigest()==item['sha256']
shutil.rmtree('_publish-parts',ignore_errors=True)
Path('_publish-parts.json').unlink()
