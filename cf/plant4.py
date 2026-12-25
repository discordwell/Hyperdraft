import subprocess,sys,re,pathlib
R=pathlib.Path('~/wt/clean-frame/frontend')
F=[
 ('hidden thing read as unchanged','src/table/kit/compare.ts',"  if (isUnsure(here)) return UNKNOWN;\n  if (Array.isArray(here)) return here.length;","  if (Array.isArray(here)) return here.length;"),
 ('drawn match grows a streak','src/table/record.ts',"const clean = won > 0 && lost === 0;","const clean = lost === 0;"),
 ('used again is told as slowly','src/table/pace.ts',"Math.max(0.5, 0.82 ** nth)","Math.max(1, 0.82 ** nth)"),
 ('what fell is not waited for','src/table/pace.ts',"const DOWN = 0.35;","const DOWN = 0;"),
]
def tests(): return [x for x in ('src/table/foreseen.test.tsx','src/table/record.test.tsx','src/table/pace.test.ts')]
only=sys.argv[1:] 
for name,f,old,new in F:
    if old is None or old==new or (only and not any(o in name for o in only)): continue
    p=R/f; s=p.read_text()
    if s.count(old)!=1: print('??',name,s.count(old)); continue
    p.write_text(s.replace(old,new))
    try:
        r=subprocess.run(['npx','vitest','run',*tests(),'--reporter=verbose'],cwd=R,capture_output=True,text=True,timeout=300)
        o=re.sub(r'\x1b\[[0-9;]*m','',r.stdout)
        red=[l.strip()[:170] for l in o.splitlines() if l.startswith(' × ')]
        print(('RED  ' if red else 'GREEN'),name,'|',len(red)); [print('      ',l) for l in red[:3]]
    finally: p.write_text(s)
    sys.stdout.flush()
