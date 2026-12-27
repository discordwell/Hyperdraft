"""kitloo.py: the held-out measure with a changed copy of the kit's search (~/lab/ask15b/kit), to say what a change would bring"""
import sys,lib,loo
def search(pairs,at='~/lab/ask15b/kit/ask-wiki.mjs'):
    import subprocess,json
    s=''.join(json.dumps({'entries':e,'asks':a})+'\n' for e,a in pairs)
    r=subprocess.run(['node',at],input=s,capture_output=True,text=True)
    if r.returncode: sys.exit(r.stderr[-1500:])
    return [json.loads(x) for x in r.stdout.splitlines()]
extra=dict(scp={},minecraft={'guy':'mob','dude':'mob'},clankers={'guy':'robot'},finance={'guy':'trader'},hearthstone={},pokemon={'guy':'pokemon'})
for g in sys.argv[1:]:
    e=lib.wiki('now',g); same={**e.get('same',{}),**extra[g]}
    a=loo.run(g); b=loo.run(g,same=same); loo.search=search; c=loo.run(g); d=loo.run(g,same=same); loo.search=lib.search; print(g,'now',a,'guy',b,'kit',c,'kit+guy',d,flush=True)
