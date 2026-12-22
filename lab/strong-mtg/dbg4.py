import re
s=open("look.py").read().replace("a,b=rng.choice(IDS),rng.choice(IDS)","a,b=IDS[2],IDS[2]")
s=s.replace("            if not quiet:","            if d.kind=='main' and L and L[0][-1].kind=='activate':\n                from src.ai.mtg import advice\n                for w in advice.ways(gg,d.seat,deck,1.2,n,7): print('WAY',[(k,x.id) for k,x in w])\n                print([x.id for x in L[0]])\n            if not quiet:")
exec(s)
