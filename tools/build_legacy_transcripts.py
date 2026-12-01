"""Generate native HTML question text and labelled figures from the student packs."""
from pathlib import Path
from collections import Counter
from html import escape, unescape
from io import BytesIO
import base64, json, re
import fitz
from PIL import Image

root = Path(__file__).resolve().parents[1] / 'legacy-practice'
load = lambda f: json.loads((root / f).read_text())
out = root / 'transcripts'
out.mkdir(exist_ok=True)
maps,ctx,packs = load('player-map.json'),load('question-context.json'),load('packs.json')['student']
simple,ready = load('reading.json'),load('ready.json')
codes = str.maketrans({'\uf0ae':'→','\uf02d':'−','\uf044':'Δ','\uf09f':'•','\uf09e':'•','\uf0b4':'×','\uf0cd':'×'})
hdr = re.compile(r'^\s*\d+[.)]\s*(?:CE|AL)\s*/')
opening = re.compile(r'^(?:[A-D][.．]|\((?:\d+|[a-z]|[ivx]+)\)|Directions?\s*:|\d+[.)]\s)')
def norm(t):return re.sub(r'\s+','',t)
def coord(v):return str(round(v,2))
def is_answer(span):
 c=span['color'];return c>>16>150 and (c>>8&255)<100 and (c&255)<100

class Sheet:
 def __init__(self,page,annotated=False):
    self.annotated=annotated
    self.page = page
    self.lines=[]
    self.heads=[]
    for b in page.get_text('dict',flags=fitz.TEXTFLAGS_DICT & ~fitz.TEXT_PRESERVE_IMAGES)['blocks']:
        for line in b['lines']:
            ss=[s for s in line['spans'] if min((s['color']>>shift)&255 for shift in (0,8,16))<245 and s.get('alpha',255)>0]
            t=''.join(s['text'] for s in ss).translate(codes)
            if not t.strip():continue
            rect=fitz.Rect(line['bbox'])
            if hdr.match(t):self.heads.append((int(re.match(r'\s*(\d+)',t)[1]),rect));continue
            self.lines.append((rect,ss))
    self.art=[]
    for bounds in [i['bbox'] for i in page.get_image_info()]+[d['rect'] for d in page.get_drawings()]:
        box=fitz.Rect(bounds)+(-.4,-.4,.4,.4)
        if box.width>.1 and box.height>.1:self.art.append(box)
    self.back=None
 def pixels(self,box):
    if self.back is None:
        self.back=fitz.open()
        self.back.insert_pdf(self.page.parent,from_page=self.page.number,to_page=self.page.number)
        pg=self.back[0]
        pg.add_redact_annot(pg.rect,fill=False)
        pg.apply_redactions(images=0,graphics=0,text=0)
    pix=self.back[0].get_pixmap(matrix=fitz.Matrix(1.75,1.75),clip=box,alpha=False)
    im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
    data=BytesIO();im.save(data,'WEBP',lossless=True,method=3)
    return 'data:image/webp;base64,'+base64.b64encode(data.getvalue()).decode()
 def excerpt(self,top,bottom):
    h=self.page.rect.height; top*=h;bottom*=h
    rows=[(r,ss) for r,ss in self.lines if top <= (r.y0+r.y1)/2 < bottom]
    # Exclude the underlines used to mark the printed exam reference.
    arts=[r & fitz.Rect(0,top,self.page.rect.width,bottom) for r in self.art
          if top <= (r.y0+r.y1)/2 < bottom and not any(r.height<3 and abs(r.y0-hd.y1)<5 and r.x1 < hd.x1+6 for _,hd in self.heads)]
    items=sorted([(r,'t',ss) for r,ss in rows]+[(r,'g',None) for r in arts],key=lambda x:(x[0].y0,x[0].x0))
    bands=[]
    for r,k,ss in items:
        if not bands or r.y0>=bands[-1][0]-.6:bands.append([r.y1,[]])
        band=bands[-1];band[0]=max(band[0],r.y1);band[1].append((r,k,ss))
    groups=[]
    for _,items in bands:
        runs=sorted([s for _,k,sp in items if k=='t' for s in sp if s['text'].strip()],key=lambda s:s['bbox'][0])
        graphic=any(k=='g' for _,k,_ in items)
        for i,s in enumerate(runs[1:],1):
            gap=s['bbox'][0]-runs[i-1]['bbox'][2]
            if re.fullmatch(r'\(\d+ marks?\)', ''.join(t['text'] for t in runs[i:]).strip(),re.I):continue
            if gap < -2 or (gap>23 and not(i==1 and re.fullmatch(r'\s*(?:[A-D]\.|\([a-zivx0-9]+\))\s*',runs[0]['text']))):
                graphic=True
        if graphic and groups and groups[-1][0]=='layout' and min(t[0].y0 for t in items)-groups[-1][2]<13:
            groups[-1][1].extend(items);groups[-1][2]=max(t[0].y1 for t in items)
        elif graphic:groups.append(['layout',items,max(t[0].y1 for t in items)])
        elif runs:groups.append(['line',runs,None])
    result=[];para='';prev=None
    def flush():
        nonlocal para
        if para:result.append('<p>'+para+'</p>');para=''
    for kind,items,_ in groups:
        if kind=='layout':
            flush();prev=None
            box=fitz.Rect(items[0][0])
            for rect,_,_ in items:box|=rect
            box=(box+(-2,-2,2,2)) & self.page.rect
            w,h=coord(box.width),coord(box.height)
            body=[]
            if any(k=='g' for _,k,_ in items):
                body.append(f'<image width="{w}" height="{h}" preserveAspectRatio="none" href="{self.pixels(box)}"/>')
            for _,k,ss in sorted(items,key=lambda x:(round(x[0].y0,1),x[0].x0)):
                if k!='t':continue
                for s in ss:
                    txt=escape(s['text'].translate(codes))
                    if not txt.strip():continue
                    x,y=s['origin']; rect=s['bbox'];font=s['font']
                    style=(' font-style="italic"' if 'Italic' in font else '')+(' font-weight="bold"' if 'Bold' in font else '')
                    if self.annotated and is_answer(s):style+=' class="worked-ink"'
                    body.append(f'<text x="{coord(x-box.x0)}" y="{coord(y-box.y0)}" font-size="{coord(s["size"])}" textLength="{coord(rect[2]-rect[0])}" lengthAdjust="spacingAndGlyphs"{style}>{txt}</text>')
            result.append(f'<div class="trans-layout"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" style="width:{coord(box.width*1.35)}px" xml:space="preserve">{"".join(body)}</svg></div>')
            continue
        runs=items; main=max(runs,key=lambda s:s['size']);baseline=main['origin'][1]
        txt='';last=None
        for s in runs:
            v=escape(s['text'].translate(codes))
            if last and s['bbox'][0]-last['bbox'][2]>1.6:txt+=' '
            if s['size']<main['size']*.85:
                tag='sup' if s['origin'][1]<baseline-.7 else 'sub'
                v=f'<{tag}>{v}</{tag}>'
            if 'Italic' in s['font']:v='<i>'+v+'</i>'
            if 'Bold' in s['font']:v='<b>'+v+'</b>'
            if self.annotated and is_answer(s):v='<strong class="worked-ink">'+v+'</strong>'
            txt+=v;last=s
        plain=''.join(s['text'] for s in runs).strip()
        if prev is None or opening.match(plain) or baseline-prev>22:flush()
        para+=(' ' if para else '')+txt.strip();prev=baseline
    flush()
    # Every non-whitespace source glyph in this excerpt must survive in real text nodes.
    expected=Counter(norm(''.join(s['text'].translate(codes) for _,ss in rows for s in ss)))
    actual=Counter(norm(unescape(re.sub('<[^>]*>','',''.join(result)))))
    assert expected==actual, (self.page.number+1,expected-actual,actual-expected)
    return ''.join(result)

if __name__ == '__main__':
    tot=Counter()
    index={}
    written=set()
    for u in load('catalog.json')['units']:
        key=u['unit'];meta=packs[u['file']];path=Path(meta['path']); data={};common={}
        with fitz.open(root/path) as doc:
            sheets=[Sheet(p) for p in doc]
            for i,(entry,(parts,*_)) in enumerate(zip(u['entries'],maps[key])):
                ref,n,p=entry[:3];uid=f'{key}:{i}'
                if uid in ctx['groups']:
                    pg,a,b,first,last=ctx['groups'][uid];sk=f'{first}-{last}'
                    if sk not in common:common[sk]=sheets[pg-1].excerpt(a,b)
                if uid in simple or f'{key}:{ref}' in ready:continue
                result=[];cut=ctx['trim'].get(uid)
                for pg,a,b in parts:
                    sheet=sheets[pg-1];height=sheet.page.rect.height
                    if cut:
                        if pg>cut[0]:continue
                        if pg==cut[0]:b=min(b,cut[1])
                    # Start below this item's header. Also bound legacy full-page fallback regions.
                    if pg==p:
                        candidates=[r for num,r in sheet.heads if num==n and a*height-10<=r.y0<b*height]
                        if not candidates:
                            candidates=[r for r,ss in sheet.lines if abs(r.y0-(a*height+9))<12 and re.search(r'(?:CE|AL)\s*/',''.join(s['text'] for s in ss))]
                        assert candidates,(key,ref,pg,a,b)
                        head=candidates[0]
                        a=max(a,(head.y1-.4)/height)
                        for _,r in sheet.heads:
                            if r.y0>head.y1:b=min(b,(r.y0-2)/height)
                    if b>a:
                        block=sheet.excerpt(a,b)
                        if block:result.append(block)
                assert result and re.search(r'[A-Za-z]{2}',re.sub('<[^>]*>','',''.join(result))), (key,ref)
                data[str(i)]=result;tot['generated']+=1
        stem=path.name.removesuffix('-questions.pdf')
        starts=[]
        batch={}; shared={}; size=0
        def emit():
            filename=f'{stem}-{starts[-1]}.json'
            (out/filename).write_text(json.dumps({'items':batch,'shared':shared},ensure_ascii=False,separators=(',',':'))+'\n')
            written.add(filename)
        for i in range(len(u['entries'])):
            tiles=data.get(str(i),[])
            group=ctx['groups'].get(f'{key}:{i}')
            if not tiles and not group:continue
            sk=f'{group[3]}-{group[4]}' if group else None
            cost=sum(map(len,tiles))+(len(common[sk]) if sk and sk not in shared else 0)
            if size and size+cost>280_000:
                emit();batch={};shared={};size=0
            if size==0:starts.append(i)
            if sk:shared[sk]=common[sk]
            if tiles:batch[str(i)]=tiles
            size+=cost
        if size:emit()
        if starts:index[stem]=starts
        tot['shared']+=len(common)
    (out/'manifest.json').write_text(json.dumps(index,separators=(',',':'))+'\n')
    for stale in out.glob('u*.json'):
        if stale.name not in written:stale.unlink()
    print(tot,'in',len(written),'files')
