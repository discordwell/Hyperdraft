"""What each card's plate says in signs, by the page's own rules (signs.tsx, READS), beside its words."""
import sys, re, os
sys.path.insert(0, os.getcwd())
from src.engine.hearthstone_core import CARDS, words
from src.table.games.hearthstone import printed
from src.cards.hearth import decks
src=open('frontend/src/table/games/hearthstone/signs.tsx').read()
block=src[src.index('const READS'):src.index('];', src.index('const READS'))]
rules=re.findall(r"\[/(.+?)/, .*?sign: '(\w+)'(, n: (?:count\()?m\[1\])?", block)
rules=[(re.compile(p.replace('\\/','/')),s,bool(n)) for p,s,n in rules]
def effects(t,most=2):
    out=[]
    for r,s,n in rules:
        m=r.search(t)
        if m and not ('eal' in m[0] and any(o[0]==m.start() for o in out)): out.append((m.start(),s+(' '+m[1] if n else '')))
    return [x for _,x in sorted(out,key=lambda o:o[0])[:most]]
if __name__=='__main__':
    seen=set()
    for cls,l in decks.LISTS.items():
        for k in l:
            d=CARDS[k]
            if k in seen: continue
            seen.add(k); p=printed(d)
            if d.kind=='spell' and not d.is_trap: print(f"{d.name:22} plate {effects(p['in_play'])}  <- {p['in_play']}")
            if p['ember']: print(f"{d.name:22}   ember {effects(p['ember'],1)}  <- {p['ember']}")
            if d.is_trap: print(f"{d.name:22}   trap {effects(p['trap'].replace(' summon ',' Summon '),1)}  <- {p['trap']}")
