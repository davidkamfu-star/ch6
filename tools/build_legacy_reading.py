"""Build responsive question text only for plain, unambiguous source layouts."""
from pathlib import Path
import re, json
import fitz

root = Path(__file__).resolve().parents[1] / 'legacy-practice'
load = lambda path: json.loads((root / path).read_text())
packs, units, mappings = load('packs.json'), load('catalog.json')['units'], load('player-map.json')
result = {}
def paired_question(lines):
    """Read each assertion down its PDF column before assembling the A–D options."""
    texts = [text for _, text in lines]
    prompt = 'Consider the following statements and choose the best answer:'
    if prompt not in texts:
        return
    start = texts.index(prompt)
    if texts[start+1:start+3] != ['1st statement', '2nd statement']:
        return
    left, right = lines[start+1:start+3]
    divider = (left[0] + right[0]) / 2
    statements = [[], []]
    options = []
    for center, text in lines[start+3:]:
        if text.startswith('Directions:'):
            break
        label = re.match(r'^([A-D])\.(?:\s+|$)(.*)', text)
        if label:
            if label[1] != 'ABCD'[len(options):len(options)+1]:
                raise ValueError(f'Unexpected option in paired question: {text}')
            options.append([label[2]])
        elif options:
            options[-1].append(text)
        else:
            statements[int(center >= divider)].append(text)
    def join(parts):
        return re.sub(r'(?<=-) (?=[a-z])', '', ' '.join(parts).strip())
    pair = list(map(join, statements))
    choices = list(map(join, options))
    if not all(pair) or len(choices) != 4 or not all(choices):
        raise ValueError(f'Incomplete paired question: {pair} {choices}')
    return {'stem': prompt, 'statementPair': pair, 'options': choices}

def source_line(spans):
    main = max(spans, key=lambda span: span['size'])
    pieces = []
    for span in spans:
        text = span['text']
        if span['size'] < main['size'] * .85:
            upper = span['origin'][1] < main['origin'][1] - .7
            digits = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻' if upper else '₀₁₂₃₄₅₆₇₈₉₊₋₋'
            text = text.translate(str.maketrans('0123456789+−–', digits))
        pieces.append(text)
    return ''.join(pieces).strip()

def transcribe(page, bounds, number, ref, fmt):
    top, bottom = [v * page.rect.height for v in bounds]
    lines = []
    pdf_lines = []
    for b in page.get_text('dict',flags=fitz.TEXTFLAGS_DICT & ~fitz.TEXT_PRESERVE_IMAGES)['blocks']:
        for ln in b.get('lines', []):
            visible = []
            for s in ln['spans']:
                if min((s['color']>>shift)&255 for shift in (0,8,16))>=245 or s.get('alpha',255)==0:continue
                x,y = s['origin']
                t = s['text'].strip()
                if t and top <= y <= bottom:
                    lines.append((round(y,1),x,s,t))
                    visible.append(s)
            if visible:
                pdf_lines.append(visible)
    lines.sort(key=lambda row:(row[0],row[1]))
    rows = []
    for y,x,s,t in lines:
        if not rows or abs(rows[-1][0]-y)>0.8:
            rows.append((y, []))
        rows[-1][1].append((x,s,t))
    if not rows: return
    header = ' '.join(t for _,_,t in rows[0][1])
    if re.sub(r'\s+','','%s.%s'%(number,ref)) != re.sub(r'\s+','',header): return
    rows = rows[1:]
    if not rows: return
    if fmt == 'mc' and any('choose the best answer' in t for _, _, _, t in lines):
        pair = paired_question([
            ((spans[0]['bbox'][0] + spans[-1]['bbox'][2]) / 2, source_line(spans))
            for spans in pdf_lines
        ])
        if pair:
            return pair
    start = rows[0][0]-11
    if any(top < (i['bbox'][1]+i['bbox'][3])/2 < bottom for i in page.get_image_info()):return
    if any(start < d['rect'].y1 and d['rect'].y0 < bottom for d in page.get_drawings()):return
    stem,opts=[],[]
    for y,spans in rows:
        spans.sort(key=lambda s:s[0])
        text = ''
        for i,(x,s,t) in enumerate(spans):
            if s['size']<10.5 or 'Symbol' in s['font'] or any(ord(c)>=0xe000 and ord(c)<=0xf8ff or c=='�' for c in t):return
            gap=x-spans[i-1][1]['bbox'][2] if i else 0
            if gap>19 and not re.fullmatch(r'(?:\([a-z0-9ivx]+\)|[A-D]\.)',text):return
            text+=(' ' if i and gap>1 else ' ' if i and spans[i-1][1]['text'].endswith(' ') else '')+t
        if re.search(r'(?:CE|AL)/|direction[s]?:|diagram|dish [IVX]|shown (above|below)|above (experiment|reaction|table)|apparatus shown|table below|graph below|structure shown|questions? \d+ (?:and|to)|^\d+\.$',text,re.I):return
        match=re.match(r'^([A-D])\.(?:\s+|$)(.*)',text)
        if match and fmt=='mc':
            if ord(match[1])-65!=len(opts):return
            opts.append(match[2])
        elif opts: opts[-1]+=' '+text
        else:stem.append(text)
    if re.search(r'(?i)\b(above set-up|this experiment|the experiment|labelled [A-Z]\b|the set-up|the above|given information|the following question[s]?)', ' '.join(stem)) and not re.match(r'(?i)in an experiment',' '.join(stem)):return
    if not stem or (fmt=='mc' and (len(opts)!=4 or not all(v.strip() for v in opts))):return
    # Preserve numbered statements and subparts; let prose wrap naturally on mobile.
    prose = re.sub(r' (?=\((?:\d+|[a-z]|[ivx]+)\) )','\n',' '.join(stem))
    return {'stem':prose, **({'options':opts} if opts else {})}

for u in units:
    with fitz.open(root/packs['student'][u['file']]['path']) as doc:
        for i,(entry,(parts,_,fmt,_)) in enumerate(zip(u['entries'],mappings[u['unit']])):
            if len(parts)!=1:continue
            pg,top,bottom=parts[0]
            rec=transcribe(doc[pg-1],(top,bottom),entry[1],entry[0],fmt)
            if rec:result[f"{u['unit']}:{i}"]=rec

# Two diagram items hand-transcribed against the original; keep the actual printed figures.
with fitz.open(root/'packs/u01-04-questions.pdf') as doc:
    page=doc[0]
    figures=root/'figures'
    figures.mkdir(exist_ok=True)
    for name,rect in [('gas-label',(272,97,348,171)),('particles',(97,334,377,516))]:
        page.get_pixmap(matrix=fitz.Matrix(2,2),clip=fitz.Rect(rect)).save(figures/(name+'.png'))
result['1–4:0']={'stem':'The hazard warning label shown below is found on a compressed gas cylinder.','figure':'gas-label','alt':'Hazard label showing a flame.','after':'Which of the following gases may be contained in the cylinder?','options':['hydrogen','oxygen','chlorine','argon']}
result['1–4:1']={'stem':'Which of the following diagrams can represent a mixture of two compounds?','after':'The filled and open circles represent two different elements: nitrogen and oxygen.','figure':'particles','alt':'Four particle diagrams labelled A to D. The filled and open circles represent two different elements: nitrogen and oxygen.','options':['Diagram A','Diagram B','Diagram C','Diagram D']}
(root/'reading.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
print(f'{len(result)} readable items')
