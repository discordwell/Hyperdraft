import re,random,subprocess,sys,os
R=os.environ['R']; n,seed,tests,*files=sys.argv[1:]; tests=tests.split(',')
rng=random.Random(int(seed)); OPS=[(r' && ',' || '),(r' \|\| ',' && '),(r' === ',' !== '),(r' !== ',' === '),(r' < ',' <= '),(r' > ',' >= '),(r' <= ',' < '),(r' >= ',' > '),(r' \+ 1\b',' + 2'),(r' - 1\b',' - 2'),(r' \?\? ',' && '),(r'\bnull\b','undefined'),(r'!(?=[a-z(])',''),(r'\.filter\(','.slice(0).filter((_, i) => i > 0).filter('),(r'\.some\(','.every('),(r'\.every\(','.some(')]
src={f:open(f'{R}/{f}').read() for f in files}; pool=[]
for f,t in src.items():
    for pat,new in OPS:
        for m in re.finditer(pat,t):
            line=t[t.rfind('\n',0,m.start())+1:m.start()]
            if '//' in line or line.strip().startswith(('*','/*','import','type','interface')): continue
            pool.append((f,m.start(),m.end(),new))
red=green=0
for f,a,b,new in rng.sample(pool,min(int(n),len(pool))):
    t=src[f]; open(f'{R}/{f}','w').write(t[:a]+new+t[b:])
    try:
        try: ok=subprocess.run(['npx','vitest','run','--maxWorkers=1','--minWorkers=1','--bail=1',*tests],cwd=R,capture_output=True,text=True,timeout=60).returncode==0
        except subprocess.TimeoutExpired: ok=False
    finally: open(f'{R}/{f}','w').write(t)
    ln=t.count('\n',0,a)+1; L=t.splitlines()[ln-1]; col=a-t.rfind('\n',0,a)-1
    if ok: green+=1; print('GREEN',f"{f.split('games/')[1]}:{ln}",repr(t[a:b]),'->',repr(new),'|',L[max(0,col-70):col+90].strip(),flush=True)
    else: red+=1
print('red',red,'green',green,flush=True)
