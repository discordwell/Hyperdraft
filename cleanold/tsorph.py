import subprocess,re,collections,tarfile,io
BEFORE='c3a816c0413a34b2eb12a3497ccb4bb3b8c4d9d6'
run=lambda *a: subprocess.run(a,capture_output=True,text=True).stdout
gone=set(run('git','diff','--name-only','--diff-filter=DM',BEFORE,'HEAD','--','frontend/src').splitlines())
gone={f for f in gone if '.test.' in f or 'checkIntro' in f or 'wordsAtRest' in f}
word=re.compile(r'[A-Za-z_$][A-Za-z0-9_$]{2,}')
t=tarfile.open(fileobj=io.BytesIO(subprocess.run(['git','archive',BEFORE,'frontend/src'],capture_output=True).stdout)); used=set()
for m in t:
    if m.name in gone: used|=set(word.findall(t.extractfile(m).read().decode()))
count=collections.Counter(); where=collections.defaultdict(set); S={}
for f in run('git','ls-files','frontend/src','scripts','yard','tests').splitlines():
    if not re.search(r'\.(ts|tsx|mjs|js|py|css|sh)$',f): continue
    try: s=open(f,errors='ignore').read()
    except OSError: continue
    if f.startswith('frontend/src'): S[f]=s
    for w,n in collections.Counter(word.findall(s)).items(): count[w]+=n; where[w].add(f)
for f,s in sorted(S.items()):
    if '.test.' in f: continue
    for m in re.finditer(r'^export (?:default )?(?:async )?(?:function|const|class|let) ([A-Za-z_$][\w$]*)',s,re.M):
        n=m.group(1); others=[x for x in where[n] if x!=f]
        if n in used and not others: print(f, n, 'in file',len(re.findall(rf'(?<![\w$]){re.escape(n)}(?![\w$])',s)))
ids=collections.Counter()
