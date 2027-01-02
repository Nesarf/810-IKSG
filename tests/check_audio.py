#!/usr/bin/env python3
"""Audio asset guard for 810 IKSG: line-based filenames + unified `inm` credits + no site residue."""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, 'assets/audio')
BEAST = os.path.join(AUDIO, 'beast')
errs = []
site = re.compile(r'(https?://|www\.|[a-z0-9-]+\.(?:com|net|org|tv|io|me|cc|xyz|cn)(?:\b|/))', re.I)

def read_lib():
    out = subprocess.check_output(
        ['node', '-e', 'global.window={};require("./assets/www/voice-lib.js");console.log(JSON.stringify(window.YJSP_VOICE_LIB))'],
        cwd=ROOT)
    return json.loads(out)

lib = read_lib()
files = sorted(os.listdir(BEAST))
if len(lib) != 223: errs.append(f'voice-lib rows {len(lib)} != 223')
if len(files) != 223: errs.append(f'beast files {len(files)} != 223')
fnames = []
for row in lib:
    if len(row) < 4 or not row[3]: errs.append(f'row {row[0]} missing filename'); continue
    fn = row[3]; fnames.append(fn)
    if not re.match(r'^bv\d{3}_.+\.ogg$', fn): errs.append(f'bad filename {fn}')
    if site.search(str(row[1])) or site.search(fn): errs.append(f'site residue in voice-lib row {row[0]}')
    if not os.path.isfile(os.path.join(BEAST, fn)): errs.append(f'missing file {fn}')
if len(set(fnames)) != len(fnames): errs.append('duplicate filenames in voice-lib')
for fn in os.listdir(BEAST):
    if re.match(r'^bv\d{3}\.ogg$', fn): errs.append(f'old-name file still present: {fn}')
    if fn not in fnames: errs.append(f'untracked beast file: {fn}')
for old in ('inmu-king.mp3', 'yaju-u.mp3'):
    if os.path.exists(os.path.join(AUDIO, old)): errs.append(f'old music name still present: {old}')
for root, dirs, fs in os.walk(AUDIO):
    for f in fs:
        p = os.path.join(root, f)
        try:
            data = open(p, 'rb').read()
        except Exception as e:
            errs.append(f'read {f}: {e}'); continue
        for bad in (b'online-audio-converter', b'magictea', b'apkpure', b'workers.dev'):
            if bad in data: errs.append(f'residue {bad.decode()} in {os.path.relpath(p, ROOT)}')

BAND_TRACKS = (
    ('band_shimokita_boys.ogg', '下北沢ボーイズ 午後のストリート'),
    ('band_shelter_girls.ogg', 'シェルター・ガールズ 赤いスニーカー'),
    ('band_chasawa_blues.ogg', '茶沢ブルースバンド 茶沢の夜'),
    ('band_neon_noise.ogg', 'ネオン・ノイズ ネオンの海'),
)

try:
    from mutagen.oggvorbis import OggVorbis
    from mutagen.mp3 import MP3
    for fn, title in BAND_TRACKS:
        p = os.path.join(AUDIO, fn)
        if not os.path.isfile(p): errs.append(f'missing {fn}'); continue
        try:
            a = OggVorbis(p); t = a.tags
        except Exception as e:
            errs.append(f'read tags {fn}: {e}'); continue
        if getattr(t, 'vendor', None) != 'inm': errs.append(f'{fn} vendor={getattr(t, "vendor", None)!r}')
        for k in ('artist', 'albumartist', 'composer', 'album', 'comment', 'copyright', 'encoder'):
            if list(t.get(k, [])) != ['inm']: errs.append(f'{fn} {k}={list(t.get(k, []))!r}')
        if list(t.get('title', [])) != [title]: errs.append(f'{fn} TITLE={list(t.get("title", []))!r}')
        for k, v in [('vendor', getattr(t, 'vendor', ''))] + list(t.items()):
            s = ' '.join(v) if isinstance(v, list) else str(v)
            if site.search(s): errs.append(f'site residue {fn} {k}: {s[:40]}')
    for fn in fnames:
        p = os.path.join(BEAST, fn)
        if not os.path.isfile(p): continue
        try:
            a = OggVorbis(p); t = a.tags
        except Exception as e:
            errs.append(f'read tags {fn}: {e}'); continue
        if t.vendor != 'inm': errs.append(f'vendor {fn} = {t.vendor!r}')
        for k in ('artist', 'albumartist', 'composer', 'album', 'comment', 'copyright', 'encoder'):
            if list(t.get(k, [])) != ['inm']: errs.append(f'{fn} {k}={list(t.get(k, []))!r}')
        if not list(t.get('title', [])): errs.append(f'{fn} missing title')
        for k, v in [('vendor', t.vendor)] + list(t.items()):
            s = ' '.join(v) if isinstance(v, list) else str(v)
            if site.search(s): errs.append(f'site residue {fn} {k}: {s[:40]}')
    for fn, title in (('INMU-KING.mp3', 'INMU KING'), ('YAJU-U.mp3', 'YAJU＆U')):
        p = os.path.join(AUDIO, fn)
        if not os.path.isfile(p): errs.append(f'missing {fn}'); continue
        try:
            m = MP3(p); t = m.tags
        except Exception as e:
            errs.append(f'read tags {fn}: {e}'); continue
        for k in ('TPE1', 'TPE2', 'TCOM', 'TALB', 'TCOP', 'TENC'):
            if str(t.get(k, '')) != 'inm': errs.append(f'{fn} {k}={str(t.get(k, ""))!r}')
        if str(t.get('TIT2', '')) != title: errs.append(f'{fn} TIT2={str(t.get("TIT2", ""))!r}')
        for k, v in t.items():
            if site.search(str(v)): errs.append(f'site residue {fn} {k}: {str(v)[:40]}')
except ImportError:
    errs.append('python3 mutagen is required for audio metadata check')

app = open(os.path.join(ROOT, 'assets/www/app.js'), encoding='utf-8').read()
vl = open(os.path.join(ROOT, 'assets/www/voice-lib.js'), encoding='utf-8').read()
for text, label in ((app, 'app.js'), (vl, 'voice-lib.js')):
    for bad in ('online-audio-converter',):
        if bad in text: errs.append(f'residue {bad} in {label}')
if re.search(r'beast/bv\d{3}\.ogg', app): errs.append('old bvNNN.ogg reference in app.js')
if 'inmu-king.mp3' in app or 'yaju-u.mp3' in app: errs.append('old music filename reference in app.js')
for m in sorted(set(re.findall(r'beast/([^\'"\s]+\.ogg)', app))):
    if not os.path.isfile(os.path.join(BEAST, m)): errs.append(f'app.js reference missing: {m}')
for m in sorted(set(re.findall(r'\.\./audio/([^\'"\s]+)', app))):
    if not os.path.isfile(os.path.join(AUDIO, m)): errs.append(f'app.js music reference missing: {m}')

if errs:
    print('AUDIO CHECK FAIL:', len(errs), 'problem(s)')
    for e in errs[:20]: print(' -', e)
    sys.exit(1)
print('AUDIO CHECK PASS: 223 voice clips + 6 tracks, line filenames, inm credits, no site residue')
