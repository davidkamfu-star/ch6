"""Build the worked-answer reader from versioned local packs; no network or OCR.

Run with PyMuPDF and Pillow. Hand-edited teaching notes and corrected keys are
pinned to both the archive entry id and the exam reference, not a paper number alone.
"""
import json, re, hashlib
from collections import Counter
from functools import lru_cache
from pathlib import Path
import fitz
from build_legacy_transcripts import root, load, Sheet, is_answer

def teaching_note(notes, item_id, reference):
    note = notes.get(item_id)
    if not note or note.get('ref') != reference:
        raise ValueError(f'Missing or mismatched teaching note: {item_id} ({reference})')
    if not any(note.get(field, '').strip() for field in ('why', 'lead')):
        raise ValueError(f'Missing question-specific reasoning: {item_id} ({reference})')
    return note

packs=load('packs.json')['answers']
@lru_cache(4)
def doc(p):return fitz.open(root/p)
@lru_cache(4)
def sheet(n):
 f=next(x for x in packs if x['start']<=n<=x['end'])
 return Sheet(doc(f['path'])[n-f['start']],annotated=True)

def build():
 cat=load('catalog.json')['units'];maps=load('player-map.json');notes=load('teaching-notes.json')
 dest=root/'explanations';dest.mkdir(exist_ok=True)
 index={};seen=set();stats=Counter(); issues=[]
 for u in cat:
  uid=u['unit']; batch={}; manifest=[]
  def emit():
   if not batch:return
   payload=json.dumps(batch,ensure_ascii=False,separators=(',',':'))+'\n'
   name='u'+re.search(r'\d+',uid)[0]+'-'+hashlib.sha256(payload.encode()).hexdigest()[:12]+'.json'
   (dest/name).write_text(payload);manifest.append([min(map(int,batch)),name]);seen.add(name);batch.clear()
  size=0
  for i,(entry,mapping) in enumerate(zip(u['entries'],maps[uid],strict=True)):
   ref,_,_,first,anum,_=entry; id=f'{uid}:{i}';note=teaching_note(notes,id,ref)
   _,parts,fmt,_=mapping;why=note.get('why');work=[]
   for n,a,b in parts:
    sh=sheet(n);h=sh.page.rect.height
    heads=sorted(sh.heads,key=lambda t:t[1].y0)
    if n==first:
     matches=[r for num,r in heads if num==anum and a*h-12<=r.y0<b*h]
     if matches:a=(matches[0].y1-.3)/h
     else:
      # These units set the printed number and reference in different lines.
      reftext=re.sub(r'\s+','',entry[5] or ref)
      alt=[r for r,ss in sh.lines if a*h-12<=r.y0<b*h and
           re.sub(r'\s+','',''.join(s['text'] for s in ss)).startswith(reftext)]
      if len(alt)!=1:raise ValueError(('unmatched or ambiguous header',id,n))
      a=(alt[0].y1-.3)/h
    nextheads=[r.y0 for _,r in heads if r.y0>a*h+.5]
    if nextheads:b=min(b,(min(nextheads)-1)/h)
    rows=[(r,ss) for r,ss in sh.lines if a*h <= (r.y0+r.y1)/2 < b*h]
    line=lambda ss:''.join(s['text'] for s in ss).strip()
    dirs=[r.y0 for r,ss in rows if re.match(r'^Directions?\s*:',line(ss),re.I) and r.y0>a*h+12]
    if dirs:b=min(b,min(dirs)/h)
    rows=[(r,ss) for r,ss in rows if r.y0<b*h]
    if why and (fmt=='mc' or note.get('standalone')):continue
    if fmt=='mc':
     endopts=[r.y1 for r,ss in rows if re.match(r'^D[.．]',line(ss))]
     # Extract only a clear post-option explanation; otherwise retain the whole
     # original layout, so no reasoning is silently lost from a table or diagram.
     if endopts:
      after=[r.y0 for r,ss in rows if r.y0>=max(endopts)-.3 and any(is_answer(s) for s in ss)]
      if after:a=max(a,(min(after)-1)/h)
    if b>a:
     markup=sh.excerpt(a,b)
     if markup:work.append(markup)
   if not why and not work:raise ValueError(('empty',id))
   row={'ref':ref}
   if why:row['why']=why
   else:row['guide']=note['lead']
   for field in ('lesson', 'optionsReview', 'sourceNote', 'markingReview'):
    if field in note:row[field]=note[field]
   if not row.get('why') and not row.get('guide'):raise ValueError(('missing teaching note',id))
   if work:row['work']=work
   if note.get('standalone'):row['standalone']=True
   if 'key' in note:row['key']=note['key']
   cost=len(json.dumps(row,ensure_ascii=False).encode())
   if batch and size+cost>180000:emit();size=0
   batch[str(i)]=row;size+=cost
   stats['questions']+=1;stats['worked pages' if work else 'written note']+=1
  emit();index[uid]=manifest
 (dest/'index.json').write_text(json.dumps(index,ensure_ascii=False,separators=(',',':'))+'\n')
 for p in dest.glob('u*.json'):
  if p.name not in seen:p.unlink()
 assert set(notes)<=set(f"{u['unit']}:{i}" for u in cat for i in range(len(u['entries'])))
 print(stats,'packs',len(seen),'header exceptions',issues)
if __name__=='__main__':build()
