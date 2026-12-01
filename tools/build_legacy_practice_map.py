import argparse
import json, re, collections, functools
from pathlib import Path
import fitz
parser=argparse.ArgumentParser(description="Index question and annotated-answer regions from locally extracted source PDFs.")
parser.add_argument("source_dir",type=Path)
args=parser.parse_args()
root=args.source_dir
web_dir=Path(__file__).resolve().parent.parent/"legacy-practice"
catalog=json.loads((web_dir/"catalog.json").read_text(encoding="utf-8"))
def lines(page):
 out=[]
 for block in page.get_text('dict',flags=fitz.TEXTFLAGS_DICT & ~fitz.TEXT_PRESERVE_IMAGES)['blocks']:
  for l in block['lines']:
   spans=l['spans']
   out.append((l['bbox'],''.join(s['text'] for s in spans).strip(),spans))
 return sorted(out,key=lambda x:(round(x[0][1],1),x[0][0]))
@functools.lru_cache(maxsize=40)
def getlines(doc,p):return lines(doc[p-1])
def norm(s):
 s=re.sub(r'\s+','',s)
 s=re.sub(r'\(\d+(?:\.\d+)?%\)$','',s)
 return re.sub(r'\b(CE|AL)/(I{1,2})/(\d{2})/',r'\1/\3/\2/',s)
def locate(doc,p,ref,n):
 for bbox,t,spans in getlines(doc,p):
  x=norm(t)
  if re.match(r'^'+str(n)+r'[.)]?'+re.escape(ref)+r'$',x):return bbox[1]
  if x==ref:return bbox[1]
 return None
def region(doc, p,y,endp,endy):
 # Store page bounds as fractions; keep normal margin and drop header/footer only on intermediate pages.
 if y is None or endp-p>6:return [[p,0,1]]
 finish=endp if endy is not None and endy>75 else endp-1
 finish=max(p,finish)
 out=[]
 for index in range(p,finish+1):
  h=doc[index-1].rect.height
  a=max(0,y-9)/h if index==p else .073
  e=min(h,endy-3)/h if index==endp and endy is not None and endy>y+8 and index==p else (min(h,endy-3)/h if index==endp and index>p and endy is not None else .927)
  if e>a+.007:out.append([index,round(a,4),round(e,4)])
 return out or [[p,0,1]]
def get_section(doc,segments):
 for p,y0,y1 in segments:
  h=doc[p-1].rect.height
  yield from (line for line in getlines(doc,p) if y0*h<=line[0][1] and line[0][3]<=y1*h)
option=re.compile(r'^([A-D])[.．](?:\s|$)')
def labels(ls):
 out=[]
 for _,t,s in ls:
  m=option.match(t)
  if m:out.append((m[1], next((q['color'] for q in s if q['text'].strip()),-1)))
 return out
# Labels embedded in artwork and a repeated B in one worked solution.
# Scope by unit and item as exam references recur across the archive.
reviewed = {('13',4,'CE/03/II/9'):'B',('15–17',14,'CE/08/II/39'):'D',
            ('51–53',13,'AL/08/I/3aiii'):'C'}
teacher=fitz.open(root/catalog['teacher'])
grades=collections.Counter()
output={}
for ui,u in enumerate(catalog['units']):
 doc=fitz.open(root/u['file'])
 out=[]
 for i,(ref,n,p,ap,an,ar) in enumerate(u['entries']):
  qp=locate(doc,p,ref,n);tp=locate(teacher,ap,ar or ref,an)
  if qp is None:grades['missing student y']+=1
  if tp is None:grades['missing teacher y']+=1
  if i+1<len(u['entries']):
   nr,nn,np,nap,nan,nar=u['entries'][i+1]
   nqp=locate(doc,np,nr,nn);ntp=locate(teacher,nap,nar or nr,nan)
  else:
   np=doc.page_count+1;nap=(catalog['units'][ui+1]['entries'][0][3] if ui+1<len(catalog['units']) else teacher.page_count+1)
   nqp=ntp=None
  q=region(doc,p,qp,np,nqp); a=region(teacher,ap,tp,nap,ntp)
  mine=labels(get_section(doc,q)); theirs=labels(get_section(teacher,a))
  mc=collections.Counter(l for l,_ in mine)==dict.fromkeys('ABCD',1)
  red={l for l,c in theirs if (c>>16)>180 and (c>>8&255)<75 and (c&255)<75}
  key=next(iter(red)) if qp is not None and tp is not None and mc and collections.Counter(l for l,_ in theirs)==dict.fromkeys('ABCD',1) and len(red)==1 else ''
  item=(u['unit'],i,ref)
  if item in reviewed:mc,key=True,reviewed[item]
  grades['auto' if key else 'choose-self' if mc else 'written']+=1
  out.append([q,a,'mc' if mc else 'written',key])
 output[u['unit']]=out
print(grades)
(web_dir/"player-map.json").write_text(json.dumps(output,separators=(',',':'))+'\n',encoding="utf-8")
