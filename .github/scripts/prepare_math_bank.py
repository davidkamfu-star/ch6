"""Restore and verify every manifested bank asset, including partial cache hits."""
import concurrent.futures
import hashlib
import json
import pathlib
import subprocess
import tempfile


# The checkout owns editable app files. Never replace these with an older
# deployed copy when an asset cache is cold or a release changes the UI.
APP_FILES = ('app.js', 'style.css', 'index.html', 'generator.js', 'icons.js',
             'pdf-engine.js', 'pdf-view.js', 'study.js')


def verify_app(root, entries):
    paths = {entry['path'] for entry in entries}
    for name in APP_FILES:
        if name in paths:
            raise ValueError('Remove checked-in app file from asset manifest: ' + name)
        if not (root / name).is_file():
            raise ValueError('Missing checked-in app file: ' + name)


def matches(path, entry):
    return (path.is_file() and path.stat().st_size == entry['size']
            and hashlib.sha256(path.read_bytes()).hexdigest() == entry['sha256'])


def fetch_asset(url, target):
    subprocess.run(['curl', '--fail', '--location', '--silent', '--show-error',
                    '--retry', '3', '--max-time', '120', url, '--output', str(target)], check=True)


def restore_assets(root, entries, fetch=fetch_asset,
                   base_url='https://dse-topic-bank.davidkamfu.chatgpt.site/'):
    def restore(entry):
        rel = pathlib.PurePosixPath(entry['path'])
        if rel.is_absolute() or '..' in rel.parts:
            raise ValueError('Invalid asset path: ' + str(rel))
        target = root / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        if matches(target, entry):
            return
        # A failed or wrong download must never replace a cached file.
        with tempfile.TemporaryDirectory(dir=target.parent) as folder:
            pending = pathlib.Path(folder) / 'download'
            if rel.as_posix() == 'assets/DSE_A2_24_ZH.pdf':
                # Restore the bundled Chinese supplement before the same SHA-256 check.
                with pending.open('wb') as out:
                    for i in range(4):
                        out.write((root.parent / '.github' / f'math-a2-zh-{i}.part').read_bytes())
            else:
                fetch(base_url + rel.as_posix(), pending)
            if not matches(pending, entry):
                raise ValueError('Asset checksum mismatch: ' + str(rel))
            pending.replace(target)
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(restore, entries))


def validate_banks(root, entries):
    manifested = {entry['path'] for entry in entries}
    banks = [json.loads((root / name).read_text()) for name in ['bank.json', 'bank-en.json']]
    identities = []
    for bank in banks:
        questions = bank['questions']
        if len(questions) != 286 or len(bank['topics']) != 38:
            raise ValueError('Unexpected bank coverage: ' + bank.get('language', '?'))
        identity = {}
        for q in questions:
            if q['id'] in identity:
                raise ValueError('Duplicate question ID: ' + q['id'])
            identity[q['id']] = tuple(q[key] for key in ['section', 'year', 'number', 'marks', 'topic'])
            for kind in ['student', 'teacher', 'marking']:
                if not isinstance(q.get(kind), list) or not q[kind]:
                    raise ValueError('Missing ' + kind + ': ' + q['id'])
                for seg in q[kind]:
                    if seg['asset'] not in manifested or not (root / seg['asset']).is_file():
                        raise ValueError('Missing source asset: ' + seg['asset'])
        for year in range(2012, 2027):
            section = [q for q in questions if q['year'] == year and q['section'] == 'A2']
            if (sorted(q['number'] for q in section) != list(range(10, 15))
                    or sum(q['marks'] for q in section) != 35):
                raise ValueError(f'Incomplete A2 coverage for {year}')
        identities.append(identity)
    if identities[0] != identities[1]:
        raise ValueError('Chinese and English question identities do not match')
    if 'pdf-lib.min.js' not in manifested or not (root / 'pdf-lib.min.js').is_file():
        raise ValueError('Missing PDF export library')



def restore_paper2(root):
    """Recreate the exact bilingual sheets and scan pages from checked-in parts."""
    import re
    source = root.parent / '.github' / 'math-p2'
    target = root / 'paper2' / 'media'
    target.mkdir(parents=True, exist_ok=True)
    index = json.loads((source / 'index.json').read_text())
    restored = set()
    for part, record in index.items():
        if not re.fullmatch(r'p2-[0-9]{3}\.part', part):
            raise ValueError('Invalid Paper 2 bundle name')
        data = (source / part).read_bytes()
        if hashlib.sha256(data).hexdigest() != record['sha256']:
            raise ValueError('Paper 2 bundle mismatch: ' + part)
        offset = 0
        for name, length in record['files']:
            if not re.fullmatch(r'20[0-9]{2}(?:-[0-9]{2}(?:ZH|EN)\.webp|(?:ZH|EN)[0-9]+\.jpg)', name):
                raise ValueError('Invalid Paper 2 media name')
            if name in restored or length <= 0 or offset + length > len(data):
                raise ValueError('Invalid Paper 2 media entry: ' + name)
            (target / name).write_bytes(data[offset:offset + length])
            offset += length
            restored.add(name)
        if offset != len(data):
            raise ValueError('Unused Paper 2 bundle bytes: ' + part)
    sheets = {f'{year}-{number:02}{lang}.webp'
              for year in range(2012, 2027) for number in range(1, 46)
              for lang in ('ZH', 'EN')}
    if not sheets.issubset(restored) or len(restored) != 1770:
        raise ValueError('Incomplete Paper 2 coverage')
    print('Verified 675 bilingual Paper 2 questions and 420 scan pages', flush=True)



def restore_teacher(root):
    """Restore the worksheet images and diagrams from checked-in data only."""
    import re
    source = root.parent / '.github' / 'math-teacher'
    index = json.loads((source / 'index.json').read_text())
    meta = json.loads((root / 'sheets.json').read_text())
    ids = {q['id'] + lang for q in json.loads((root / 'bank.json').read_text())['questions']
           for lang in ('ZH', 'EN')}
    if set(meta) != ids or len(ids) != 572:
        raise ValueError('Worksheet languages or question IDs do not match')
    expected = set()
    for key, groups in meta.items():
        if len(groups) != 2 or not all(groups):
            raise ValueError('Question or solution missing: ' + key)
        for kind, parts in zip('qm', groups):
            for i, (stem, height) in enumerate(parts):
                if stem != key + kind + str(i) or not 0 < height <= 2200:
                    raise ValueError('Unexpected worksheet page: ' + stem)
                expected.add('sheets/' + stem + '.webp')
    restored = set()
    for part, record in index.items():
        if not re.fullmatch(r'worksheets-[0-9]{3}\.part', part):
            raise ValueError('Invalid worksheet bundle name')
        data = (source / part).read_bytes()
        if hashlib.sha256(data).hexdigest() != record['sha256']:
            raise ValueError('Worksheet bundle mismatch: ' + part)
        offset = 0
        for name, length in record['files']:
            if not re.fullmatch(r'(?:sheets/(?:A[12]|B)-20[0-9]{2}-[0-9]{1,2}(?:ZH|EN)[qm][0-9]+|figures/20[0-9]{2}-[0-9]{2}(?:zh|en))\.webp', name):
                raise ValueError('Invalid worksheet asset name: ' + name)
            image = data[offset:offset + length]
            if (name in restored or length < 12 or len(image) != length
                    or image[:4] != b'RIFF' or image[8:12] != b'WEBP'):
                raise ValueError('Invalid worksheet asset: ' + name)
            dest = root / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(image)
            restored.add(name)
            offset += length
        if offset != len(data):
            raise ValueError('Unused worksheet bundle bytes: ' + part)
    if ({x for x in restored if x.startswith('sheets/')} != expected
            or len(restored - expected) != 48):
        raise ValueError('Incomplete worksheet assets')
    print('Verified 286 bilingual question and marking pairs plus practice figures', flush=True)



def restore_hub_media(root):
    """Publish the approved question and marking images without recompressing them."""
    import re
    source = root.parent / '.github' / 'math-hub-media'
    parts = json.loads((source / 'index.json').read_text())
    target = root / 'exam-media'
    target.mkdir(exist_ok=True)

    def index(filename, variable):
        text = (root / filename).read_text().strip()
        if not text.startswith('const ' + variable + '='):
            raise ValueError('Invalid image index ' + filename)
        return json.loads(text.split('=', 1)[1].rstrip(';'))

    long = index('exam-sheets.js', 'ExamSheets')
    mc = index('classroom-media.js', 'ClassMedia')
    ids = {q['id'] + lang for q in json.loads((root / 'bank.json').read_text())['questions']
           for lang in ('ZH', 'EN')}
    expected_mc = {f'{y}-{n:02}{lang}{suffix}' for y in range(2012, 2027)
                   for n in range(1, 46) for lang in ('ZH', 'EN') for suffix in ('', 'm')}
    if set(long) != ids or set(mc) != expected_mc:
        raise ValueError('Unexpected question coverage')
    expected = {name + '.webp': dims for name, dims in mc.items()}
    for key, groups in long.items():
        if len(groups) != 2 or not all(groups):
            raise ValueError('Missing question or marking pages for ' + key)
        for kind, group in zip('qm', groups):
            for i, (name, w, h) in enumerate(group):
                if name != key + kind + str(i):
                    raise ValueError('Unexpected page ID ' + name)
                expected[name + '.webp'] = [w, h]
    restored = set()
    for part, record in parts.items():
        if not re.fullmatch(r'hub-[0-9]{3}\.part', part):
            raise ValueError('Invalid hub bundle path')
        raw = (source / part).read_bytes()
        if hashlib.sha256(raw).hexdigest() != record['sha256']:
            raise ValueError('Hub bundle checksum mismatch ' + part)
        start = 0
        for name, size in record['files']:
            if name not in expected or name in restored or not re.fullmatch(r'[a-zA-Z0-9-]+\.webp', name):
                raise ValueError('Unexpected or duplicate image ' + name)
            data = raw[start:start+size]
            if (size < 30 or len(data) != size or data[0:4] != b'RIFF'
                    or data[8:16] != b'WEBPVP8 ' or data[23:26] != b'\x9d\x01\x2a'
                    or [int.from_bytes(data[i:i+2], 'little') & 0x3fff for i in (26, 28)] != expected[name]):
                raise ValueError('Bad image dimensions or format for ' + name)
            (target / name).write_bytes(data)
            start += size
            restored.add(name)
        if start != len(raw):
            raise ValueError('Unexpected trailing bytes in ' + part)
    if restored != set(expected):
        raise ValueError('Missing hub images')
    print(f'Verified {len(restored)} bilingual Hub question and solution images', flush=True)



if __name__ == '__main__':
    root = pathlib.Path('math-bank')
    entries = json.loads(pathlib.Path('.github/dse-bank-manifest.json').read_text())
    verify_app(root, entries)
    restore_assets(root, entries)
    validate_banks(root, entries)
    restore_paper2(root)
    restore_teacher(root)
    restore_hub_media(root)
    (root / '.nojekyll').touch()
    print(f'Verified all {len(entries)} files and both 286-question banks', flush=True)
