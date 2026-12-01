"""Compare the archive reader with printed question boundaries, independently of player-map.
Run from any directory: python tools/audit_archive_wording.py [--original-zip FILE].
Writes a CSV only after every question and applicable shared passage passes.
"""
import argparse
import csv
from collections import Counter
from functools import lru_cache
import html
import json
from pathlib import Path
import re
import unicodedata
import zipfile
import fitz

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / 'legacy-practice'
@lru_cache(None)
def load(name):
    return json.loads((WEB / name).read_text())

def normalize(s):
    s = re.sub(r'\s+', '', unicodedata.normalize('NFKC', s).casefold())
    return s.translate(str.maketrans({'−':'-', '–':'-', '─':'-', '’':"'", '∆':'δ',
                                    '\uf0ae':'→','\uf02d':'-','\uf044':'δ','\uf09e':'•','\uf09f':'•'}))

def markup_text(s):
    return html.unescape(re.sub('<[^>]*>', '', s))

def page_lines(page):
    rows = []
    for block in page.get_text('dict', flags=0)['blocks']:
        for line in block.get('lines', []):
            text = ''.join(s['text'] for s in line['spans'] if s.get('alpha',255)>0 and
                           min((s['color'] >> n) & 255 for n in (0, 8, 16)) < 245).strip()
            if text:
                x,y,_,end = line['bbox']
                rows.append((y,x,end,text))
    return sorted(rows)

def bounds(entries, pages):
    result = []
    for ref, ordinal, page, *_ in entries:
        matches = []
        for top, _, bottom, text in pages[page-1]:
            label = re.sub(r'\([\d.]+%\)$', '', normalize(text))
            # Three printed unit 9 headers put the paper number before the year.
            label = re.sub(r'\b(ce|al)/(ii?)/(\d\d)/', r'\1/\3/\2/', label)
            if label in {normalize(ref), f'{ordinal}.{normalize(ref)}', f'{ordinal}){normalize(ref)}'}:
                matches.append((page,top,bottom))
        assert len(matches)==1, (ref,ordinal,page,matches)
        result.append(matches[0])
    return result

KNOWN = {
    '1–4:1': 'N/O legend: both source editions omit the identifying symbols; mapping unresolved.',
    '14:0': 'Published correction: carbonate acid → carbonic acid.',
    '47 & 48:0': 'Published corrections: sodium to chloride → sodium to chlorine; chlorides changes → chlorides change.'
}
def audit(original):
    rows = []
    contexts = load('question-context.json')['groups']
    manifest = load('transcripts/manifest.json')
    reviewed = load('choice-content.json')
    for unit in load('catalog.json')['units']:
        key = unit['unit']
        path = load('packs.json')['student'][unit['file']]['path']
        stem = Path(path).name.removesuffix('-questions.pdf')
        with fitz.open(WEB/path) as doc:
            if original:
                with fitz.open(stream=original.read(unit['file']), filetype='pdf') as supplied:
                    assert len(supplied)==len(doc)
                    assert all(a.get_text()==b.get_text() for a,b in zip(supplied,doc)), path
            pages = [page_lines(p) for p in doc]
            items = unit['entries']
            limits = bounds(items,pages) + [(len(doc),float('inf'),0)]
            for i,(ref,ordinal,page,*_) in enumerate(items):
                uid = f'{key}:{i}'
                first,_,bottom = limits[i]
                last,top,_ = limits[i+1]
                source = []
                for j in range(first,last+1):
                    for y,x,end,t in pages[j-1]:
                        mid = (y+end)/2
                        if (mid<60 and re.search(r'Practice|^Unit ',t,re.I)) or (mid>770 and t==str(j)):
                            continue
                        if (j==first and mid<=bottom-.5) or (j==last and mid>=top-1):
                            continue
                        if re.match(r'^Directions?\s*:',t,re.I):
                            break
                        source.append(t)
                raw = load('ready.json').get(f'{key}:{ref}') or load('reading.json').get(uid)
                if not raw or uid in contexts:
                    start = max(v for v in manifest[stem] if v<=i)
                    pack = load(f'transcripts/{stem}-{start}.json')
                if raw:
                    text = ' '.join([raw['stem'],raw.get('after','')] +
                                    [chr(65+j)+'. '+o for j,o in enumerate(raw.get('options',[]))])
                else:
                    text = markup_text(''.join(pack['items'][str(i)]))
                matched = (Counter(normalize(''.join(source)))==Counter(normalize(text))
                           and all(normalize(t) in normalize(text) for t in source))
                assert matched == (uid not in KNOWN), (uid, ref, 'source text differs')
                if uid in contexts:
                    pg,a,b,start,end = contexts[uid]
                    shared = markup_text(pack['shared'][f'{start}-{end}'])
                    height = doc[pg-1].rect.height
                    printed = ''.join(t for y,x,bot,t in pages[pg-1] if a*height<=(y+bot)/2<b*height
                                      and not re.match(r'^\s*\d+[.)]\s*(CE|AL)\s*/', t))
                    assert Counter(normalize(printed))==Counter(normalize(shared)), (uid,'shared text')
                rec = reviewed.get(uid,{})
                assert not rec or rec['ref']==ref, (uid, 'wrong review reference')
                for old,new in rec.get('edits',[]):
                    assert text.count(old)==1, (uid,old)
                rows.append([uid,ref.split('/')[0],ref,ordinal,path,page,'match' if matched else KNOWN[uid],
                             'match' if uid in contexts else '', load('player-map.json')[key][i][2],
                             'text and figures' if 'art' in rec else 'text' if 'options' in rec else '',
                             '; '.join(f'{a} → {b}' for a,b in rec.get('edits',[])),rec.get('note','')])
    assert Counter(r[1] for r in rows)=={'CE':804,'AL':100} and len(set(r[0] for r in rows))==904
    return rows

if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--original-zip',type=Path)
    args = parser.parse_args()
    if args.original_zip:
        with zipfile.ZipFile(args.original_zip) as z:
            result = audit(z)
    else:
        result = audit(None)
    outfile = ROOT/'docs/question-wording/archive-audit.csv'
    outfile.parent.mkdir(parents=True,exist_ok=True)
    with outfile.open('w',encoding='utf-8',newline='') as f:
        writer=csv.writer(f,lineterminator='\n')
        writer.writerow(['stable_id','exam','reference','pack_question','source_pdf','start_page','base_transcription',
                         'shared_information','response_type','supplemented_controls','visible_wording_edits','context_note'])
        writer.writerows(result)
    print(f'{len(result)} checked; {sum(r[6]=="match" for r in result)} base matches; {sum(bool(r[7]) for r in result)} shared passages checked.')
