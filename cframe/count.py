import subprocess,re,sys
def sh(*a): return subprocess.run(a,capture_output=True,text=True,errors='replace').stdout
ref=sys.argv[1]
fs=sh('git','ls-tree','-r','--name-only',ref,'tests/table','tests/server','tests/wiki','tests/play','tests/ai/core','frontend/src/table','frontend/src/wiki','frontend/src/test','frontend/src').split('\n')
G=r'test_(mtg|draft|yugioh|cats|depths|hearthstone|nine|pokemon|kindling|scp|finance|minecraft|clankers|clank)'
py=[f for f in dict.fromkeys(fs) if f.startswith('tests/') and re.search(r'/[^/]*\.py$',f) and not re.search(G,f) and "/about/" not in f and "__init__" not in f and "mtg_table" not in f]
pg=[f for f in dict.fromkeys(fs) if re.search(r'\.test\.tsx?$',f) and not re.search(r'/games/|/magic/',f) and re.match(r'frontend/src/(table/|wiki/|turning|test/)',f)]
for name,l in (('python',py),('page',pg)):
    t=[sh('git','show',f'{ref}:{f}') for f in l]
    print(ref[:10],name,len(l),'files',sum(x.count('\n') for x in t),'lines',sum(len(re.findall(r'^\s*(?:async )?def test_|^\s*(?:it|test)(?:\.each)?[(<]',x,re.M)) for x in t),'test functions')
    if '-v' in sys.argv: print('\n'.join(l))
