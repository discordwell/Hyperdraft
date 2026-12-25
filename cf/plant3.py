import subprocess,sys,re,pathlib
R=pathlib.Path('~/wt/clean-frame/frontend')
F=[
 ('choice pressed by the opening tap','src/table/kit/Choice.tsx',"e.detail && !touched.current && performance.now() - since.current < GHOST_MS","e.detail && e.detail > 9"),
 ('no lost choice panel','src/table/kit/Choice.tsx',"  if (yours && lost.length && !hold) return","  if (yours && lost.length && hold) return"),
 ('hidden thing read as unchanged','src/table/kit/compare.ts',"  if (isUnsure(here)) return UNKNOWN;\n  if (Array.isArray(here)) return here.length;","  if (Array.isArray(here)) return here.length;"),
 ('back to hand counts as death','src/table/kit/compare.ts',"  return !UNSEEN.test(from) && !GONE.test(from) && (to === null || GONE.test(to));","  return !UNSEEN.test(from) && !GONE.test(from);"),
 ('page waits not for its need','src/turning.ts',"  const errand = Promise.race([Promise.all(found), sleep(FETCH_MS)]);","  const errand = Promise.race([Promise.all(found), sleep(0)]);"),
 ('arriving not waited for','src/turning.ts',"? ':is(.coming, .t-plain)[data-arriving], [data-arriving=unseen]' : '[data-arriving]')","? '.nothing' : '.nothing')"),
 ('lazy pictures stay lazy','src/turning.ts',"    img.loading = 'eager';","    "),
 ('dealing hands is not a hand','src/table/kit/compare.ts',"  if (after.turn !== start.turn) return false;","  return false;"),
 ('drawn match grows a streak','src/table/record.ts',None,None),
 ('steps all as long','src/table/pace.ts',None,None),
]
def tests(): return [x for x in ('src/table/spends.test.tsx','src/table/hands.test.tsx','src/table/foreseen.test.tsx','src/table/line.test.tsx','src/table/said.test.tsx','src/table/turn.test.tsx','src/table/Lesson.test.tsx','src/table/every-game.test.tsx','src/table/kit','src/turning.test.tsx','src/wiki/wiki.test.tsx','src/table/record.test.tsx','src/table/pace.test.ts')]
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
