import sys; sys.path.insert(0,'/tmp/pkmb')
from q import *
M=load(sys.argv[1]); b=defaultdict(list)
for m in M: b[tuple(sorted(m["d"]))].append(m)
for k,v in sorted(b.items()):
    n=len(v); a=k[0]; win=100*sum(m["w"] is not None and m["d"][m["w"]]==a for m in v)/n
    swing=0
    for m in v:
        # lead changes in Prize cards
        last=0; ch=0
        for e in m["log"]:
            if e[0]=="turn":
                d=e[6][0]-e[6][1]; g=(d>0)-(d<0)
                if g and last and g!=last: ch+=1
                if g: last=g
        swing+=ch>0
    me=lambda who: 100*sum(m["why"]=="no_pokemon" and m["w"]!=(m["d"].index(who)) for m in v)/n
    print(f"{k[0]:10} {k[1]:10} n {n} {a} wins {win:.0f}; turns {sum(m['turns'] for m in v)/n:.1f}; no_pokemon {100*sum(m['why']=='no_pokemon' for m in v)/n:.1f} ({k[0]} out {me(k[0]):.1f}, {k[1]} out {me(k[1]):.1f}); over by turn 6: {100*sum(m['turns']<=6 for m in v)/n:.1f}; lead changes hands {100*swing/n:.0f}; first wins {100*sum(m['w']==m['first'] for m in v)/n:.0f}")
