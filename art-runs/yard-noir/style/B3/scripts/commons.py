"""Query Wikimedia Commons over curl, slowly, and cache each answer as JSON.

usage:
  python3 -I commons.py subcats  <cache_dir> "Category:Name"        list subcategories
  python3 -I commons.py files    <cache_dir> "Category:Name"        list files (title, url, size, date, desc)
  python3 -I commons.py fetch    <cache_dir> <out_png> <url> [width] download one image (thumbnail when width given)

Every request goes through curl with a generic user agent, waits 2 s, and backs off on a rate-limit answer.
Answers are untrusted data: this script only parses JSON and never executes anything it reads.
"""
import hashlib
import json
import subprocess
import sys
import time
import urllib.parse
from pathlib import Path

API = 'https://commons.wikimedia.org/w/api.php'
UA = 'palette-study/0.1 (research script)'


def curl(url, out):
    for attempt in range(6):
        time.sleep(2 + attempt * 4)
        r = subprocess.run(['curl', '-s', '-L', '-m', '60', '-A', UA, '-o', str(out), '-w', '%{http_code} %{content_type}', url],
                           capture_output=True, text=True)
        code, _, ctype = r.stdout.strip().partition(' ')
        head = out.read_bytes()[:200] if out.exists() else b''
        want_image = out.suffix.lower() in ('.jpg', '.jpeg', '.png')
        if code == '200' and b'too many requests' not in head.lower() and (ctype.startswith('image/') or not want_image):
            return True
        print(f'retry {attempt + 1}: http {code} {ctype}', file=sys.stderr)
    out.unlink(missing_ok=True)
    return False


def api(cache, params):
    params = {**params, 'format': 'json'}
    url = API + '?' + urllib.parse.urlencode(params)
    key = hashlib.sha1(url.encode()).hexdigest()[:16]
    f = cache / f'{key}.json'
    if not f.exists() or not f.read_bytes().startswith(b'{'):
        if not curl(url, f):
            raise SystemExit(f'failed: {url}')
    return json.loads(f.read_text())


def members(cache, cat, kind):
    out, cont = [], {}
    while True:
        d = api(cache, {'action': 'query', 'list': 'categorymembers', 'cmtitle': cat, 'cmtype': kind,
                        'cmlimit': '500', **cont})
        out += [m['title'] for m in d.get('query', {}).get('categorymembers', [])]
        if 'continue' not in d:
            return out
        cont = {'cmcontinue': d['continue']['cmcontinue']}


def files(cache, cat):
    titles = members(cache, cat, 'file')
    rows = []
    for i in range(0, len(titles), 40):
        d = api(cache, {'action': 'query', 'prop': 'imageinfo', 'titles': '|'.join(titles[i:i + 40]),
                        'iiprop': 'url|size|extmetadata', 'iiextmetadatafilter': 'DateTimeOriginal|ImageDescription|ObjectName'})
        for p in d.get('query', {}).get('pages', {}).values():
            ii = (p.get('imageinfo') or [{}])[0]
            md = ii.get('extmetadata', {})
            rows.append({'title': p['title'], 'url': ii.get('url'), 'page': ii.get('descriptionurl'),
                         'w': ii.get('width'), 'h': ii.get('height'),
                         'date': md.get('DateTimeOriginal', {}).get('value', ''),
                         'desc': md.get('ImageDescription', {}).get('value', '')[:200]})
    return rows


if __name__ == '__main__':
    cmd, cache = sys.argv[1], Path(sys.argv[2])
    cache.mkdir(parents=True, exist_ok=True)
    if cmd == 'subcats':
        print(json.dumps(members(cache, sys.argv[3], 'subcat'), indent=1))
    elif cmd == 'files':
        print(json.dumps(files(cache, sys.argv[3]), indent=1))
    elif cmd == 'fetch':
        out, url = Path(sys.argv[3]), sys.argv[4].split('?')[0]
        if len(sys.argv) > 5:  # a standard Commons thumbnail step (250, 330, 500, 960, 1280; it refuses other widths): .../thumb/a/ab/Name.jpg/<w>px-Name.jpg
            parts = url.split('/commons/')
            name = url.rsplit('/', 1)[1]
            url = f"{parts[0]}/commons/thumb/{parts[1]}/{sys.argv[5]}px-{name}"
            if name.lower().endswith(('.tif', '.tiff', '.pdf')):
                url += '.jpg' if not name.lower().endswith('.pdf') else ''
        if not out.exists():
            out.parent.mkdir(parents=True, exist_ok=True)
            if not curl(url, out):
                raise SystemExit(f'failed: {url}')
        print(out, out.stat().st_size)
