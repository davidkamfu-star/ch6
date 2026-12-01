"""Index shared instructions from the student packs without changing saved question IDs."""
from pathlib import Path
import json
import re
import fitz

root = Path(__file__).resolve().parents[1] / 'legacy-practice'
load = lambda name: json.loads((root / name).read_text())
catalog, packs, player = load('catalog.json'), load('packs.json')['student'], load('player-map.json')
groups, trim = {}, {}
directions = re.compile(r'^Directions?\s*:\s*(?:Questions?|Q\.?)\s*(\d+)\s*(?:and|to)\s*(?:Q\.?\s*)?(\d+)', re.I)
for unit in catalog['units']:
    entries, key = unit['entries'], unit['unit']
    with fitz.open(root / packs[unit['file']]['path']) as doc:
        for pg in doc:
            p = pg.number + 1
            lines = [(line['bbox'], ''.join(s['text'] for s in line['spans']).strip())
                     for block in pg.get_text('dict',flags=fitz.TEXTFLAGS_DICT & ~fitz.TEXT_PRESERVE_IMAGES)['blocks']
                     for line in block.get('lines', [])]
            for box, text in lines:
                match = directions.match(text)
                if not match:
                    assert not re.match(r'^Directions?\s*:',text,re.I), text
                    continue
                first, last = map(int, match.groups())
                i, = (i for i,e in enumerate(entries) if e[1] == first and e[2] == p)
                assert [e[1] for e in entries[i:i+last-first+1]] == list(range(first,last+1))
                top = (box[1]-2)/pg.rect.height
                end = player[key][i][0][0][1] + 6/pg.rect.height
                # These two tables/passages were printed AFTER the first question number.
                marker = {('7',5):'Which of the following elements',('44',8):'The type of reaction'}.get((key, first))
                if marker:
                    stop, = (bb[1] for bb,t in lines if t.startswith(marker))
                    end = (stop-2)/pg.rect.height
                assert 0 < top < end < 1
                if i and any(n == p and b > top for n,a,b in player[key][i-1][0]):
                    cutoff = top
                    for num,a,b in player[key][i-1][0]:
                        if num == p and a < cutoff < b:
                            clip = fitz.Rect(0,a*pg.rect.height,pg.rect.width,cutoff*pg.rect.height)
                            pix = pg.get_pixmap(clip=clip, colorspace=fitz.csGRAY)
                            if min(pix.samples, default=255) > 230:
                                cutoff = a
                    trim[f'{key}:{i-1}'] = [p,round(cutoff,5)]
                for j in range(i + bool(marker), i+last-first+1):
                    groups[f'{key}:{j}'] = [p,round(top,5),round(end,5),first,last]
(root/'question-context.json').write_text(json.dumps({'groups':groups,'trim':trim},ensure_ascii=False,indent=1)+'\n')
print(f'{len(groups)} question views need shared material; {len(trim)} previous excerpts end inside it.')
