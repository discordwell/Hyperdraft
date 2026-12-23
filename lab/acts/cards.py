import sys,io,contextlib,importlib,collections
sys.path.insert(0,'~/wt/library')
g=sys.argv[1]
def short(t): return ' '.join(str(t or '').split())
D=collections.defaultdict(dict)
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.core import bench
    R=bench.load(g)
    ds=list(dict.fromkeys(d for p in R.pairings() for d in p))
    for d in ds:
        for n in R.deck_list(d): D[n][d]=D[n].get(d,0)+1
def show(n,s):
    w=','.join(f'{d[:6]}{c if c>1 else ""}' for d,c in D.get(n,{}).items())
    print(f'{n} | {s} [{w}]')
if g=='cats':
    from src.cards.cats.house import DECKS
    seen={}
    for d in DECKS.values():
        print('HEAD',d.head.name,short(getattr(d.head,'text','')))
        for c in d.cats: seen[c.name]=c
    for n,c in sorted(seen.items()): show(n,f'{getattr(c,"size",getattr(c,"number",getattr(c,"value","")))} {getattr(c,"breed","")} {short(c.power.text)}')
elif g=='hearthstone':
    from src.engine.hearthstone_core import CARDS
    for k,c in CARDS.items():
        if c.name in D or c.kind=='power': show(c.name,f'{c.cls[:4]} {c.kind} {c.cost} {getattr(c,"attack","")}/{getattr(c,"health","")} {short(c.text)}')
elif g=='finance':
    from src.engine.finance_core import CARDS
    for k,c in CARDS.items():
        if k in D: show(k,f'{c.kind} {c.cost} {getattr(c,"attack","")}/{getattr(c,"health","")} cr{getattr(c,"credit","")} {short(c.text)}')
elif g=='kindling':
    from src.cards.kindling import CARDS
    for k,c in CARDS.items(): show(c.name,f'{repr(c)[:0]} '+short(getattr(c,"text","")) )
elif g=='scp':
    from src.cards.scp.site import DECKS
    seen={}
    for d in DECKS.values():
        print('BOSS',d.key,d.boss.name if hasattr(d.boss,'name') else d.boss, short(getattr(d.boss,'text','')))
        for c in d.cards: seen[c.name]=c
    for n,c in seen.items(): show(n,f'{c.kind}{"/"+c.door if c.door else ""} {c.cost} {short(getattr(c,"text",""))}')
if g=='depths':
    from src.cards.depths.fleets import FLEETS
    s={}
    for f in FLEETS.values():
        for c in f.cards: s[c.name]=c
    print([x for x in dir(next(iter(s.values()))) if x[0]!='_'])
    for n,c in s.items(): show(n,f'{getattr(c,"kind","")} {getattr(c,"cost","")} {getattr(c,"power","")}/{getattr(c,"hull","")} {getattr(c,"depths","")} {short(getattr(c,"text",""))}')
elif g=='clankers':
    from src.engine import clankers_core as C
    x=C.cards() if hasattr(C,'cards') else None
    import src.engine.clankers_core as K
    book=getattr(K,'CARDS',None) or x
    s=book if isinstance(book,dict) else {}
    for n,c in s.items():
        if getattr(c,'name',n) in D: show(c.name,f'{getattr(c,"kind","")} {getattr(c,"cost","")} {getattr(c,"power","")}/{getattr(c,"body","")} m{getattr(c,"mounts","")} {short(getattr(c,"text",""))}')
elif g=='minecraft':
    from src.engine import minecraft_core as C
    b=getattr(C,'CARDS',None) or getattr(C,'BOOK',None)
    for n,c in (b.items() if isinstance(b,dict) else []):
        if c.name in D: show(c.name,f'{c.kind} {getattr(c,"cost","")} {getattr(c,"attack","")}/{getattr(c,"health","")} {short(getattr(c,"text",""))}')
elif g=='yugioh':
    from src.cards.yugioh.core_cards import CARDS
    for n,c in CARDS.items():
        if n in D: show(n,f'{c.kind} L{getattr(c,"level","")} {getattr(c,"atk","")}/{getattr(c,"def_",getattr(c,"defense",""))} {getattr(c,"sub","")} {short(getattr(c,"text",""))}')
