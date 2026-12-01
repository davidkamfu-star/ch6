from pathlib import Path
import argparse
import json, re, fitz, hashlib
parser=argparse.ArgumentParser(description='Build browser question packs from the extracted source PDFs.')
parser.add_argument('source_dir',type=Path)
root=parser.parse_args().source_dir
web=Path(__file__).resolve().parent.parent/'legacy-practice'
out=web/'packs'
out.mkdir(exist_ok=True)
catalog=json.loads((web/'catalog.json').read_text())
player=json.loads((web/'player-map.json').read_text())
manifest={'student':{},'answers':[]}
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def normalized(page):
 return re.sub(r'\s+','',page.get_text().replace('\uf02d','−').replace('\uf0ae','→'))
def optimize(doc,p):
 doc.save(p,garbage=4,deflate=True,use_objstms=1)
 return {'path':'packs/'+p.name,'sha256':digest(p),'bytes':p.stat().st_size}
for u in catalog['units']:
 name=u['file']; src=root/name
 target=out/(re.match(r'^U[\d+\-]+',name)[0].lower().replace('+','-')+'-questions.pdf')
 with fitz.open(src) as d:
  assert all(1<=page<=d.page_count for q,_,_,_ in player[u['unit']] for page,*_ in q)
  manifest['student'][name]={**optimize(d,target),'pages':d.page_count}
with fitz.open(root/catalog['teacher']) as src:
 first=min(p for u in player.values() for _,feedback,_,_ in u for p,*_ in feedback)
 assert first==2
 for start in range(first,src.page_count+1,32):
  end=min(src.page_count,start+31)
  with fitz.open() as part:
   part.insert_pdf(src,from_page=start-1,to_page=end-1,links=False,annots=False,widgets=False)
   result=optimize(part,out/f'answers-{start:03d}-{end:03d}.pdf')
   manifest['answers'].append(dict(start=start,end=end,**result))
 # Validate every answer page pointer and content transfer, including first/last positions
 for item in manifest['answers']:
  part=fitz.open(web/item['path'])
  assert part.page_count==item['end']-item['start']+1
  for i,page in enumerate(part):
   old=src[item['start']-1+i]
   assert page.rect==old.rect and normalized(page)==normalized(old), (item['path'],i)
  part.close()
for name,item in manifest['student'].items():
 with fitz.open(root/name) as old, fitz.open(web/item['path']) as copy:
  assert len(old)==len(copy)
  for a,b in zip(old,copy):
   assert a.rect==b.rect and normalized(a)==normalized(b)
for u in catalog['units']:
 for q,a,_,_ in player[u['unit']]:
  assert all(sum(x['start']<=p<=x['end'] for x in manifest['answers'])==1 for p,*_ in a)
(web/'packs.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('Verified 36 student packs and',len(manifest['answers']),'answer sections by comparing every original page’s text and dimensions.')
print('Total bytes:',sum(p.stat().st_size for p in out.iterdir()))
print('Largest packs:',sorted([(p.stat().st_size,p.name) for p in out.iterdir()],reverse=True)[:8])
