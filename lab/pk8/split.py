import subprocess, re, sys
diff = subprocess.run(['git','diff','-U0'],capture_output=True,text=True).stdout
files = re.split(r'(?=^diff --git )', diff, flags=re.M)[1:]
def kind(path, h):
    if path.endswith(('Mon.tsx',)): return 'plates'
    if path.endswith('Toss.tsx'): return 'coin'
    if path.endswith('cards.ts'): return 'plates'
    if path.endswith(('lesson.json','index.tsx')): return 'notes'
    if path.endswith('test.tsx'): return 'tests'
    if path.endswith('Asked.tsx'): return 'pile' if re.search(r"WORDS|CSSProperties|pickWord|answer is lit", h) else 'coin'
    if path.endswith('pokemon.css'):
        if re.search(r'pk-once', h): return 'notes'
        if re.search(r'pk-toss|t-main:disabled|data-toss', h): return 'coin'
        if re.search(r'pk-spread', h): return 'pile'
        return 'plates'
    raise SystemExit(path)
want = sys.argv[1]; out = ''; seen = []
for f in files:
    head, *hunks = re.split(r'(?=^@@ )', f, flags=re.M); path = re.search(r'^\+\+\+ b/(.*)$', head, re.M).group(1)
    mine = []
    for h in hunks:
        k = kind(path, h); seen.append((k, path.split('/')[-1], h.split('\n')[1][:90]))
        if k == want: mine.append(h)
    if mine: out += head + ''.join(mine)
if want == 'show':
    for s in sorted(seen): print(*s)
else: subprocess.run(['git','apply','--cached','--unidiff-zero','-'],input=out,text=True,check=True)
