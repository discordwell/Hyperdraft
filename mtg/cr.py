import sys,io,contextlib,inspect,re; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from src.cards import ALL_CARDS
    from src.decks.served import ALL_DECKS
    from src.decks.deck import load_deck
names=sorted({c.name for d in ALL_DECKS.values() for c in load_deck(ALL_CARDS,d)})
seen={}
def walk(fn,depth=0):
    if not hasattr(fn,'__code__') or fn.__code__ in seen_l: return
    seen_l.add(fn.__code__)
    mod=sys.modules.get(fn.__module__)
    if not mod or not fn.__module__.startswith('src.cards'): return
    try: src,ln=inspect.getsourcelines(fn)
    except Exception: return
    for i,l in enumerate(src):
        if 'CardType.CREATURE' in l and 'types' in l: hits.add((mod.__file__.split('/')[-1],ln+i,fn.__name__,l.strip()))
    if depth<4:
        for n in fn.__code__.co_names+tuple(x for c in fn.__code__.co_consts if inspect.iscode(c) for x in c.co_names):
            g=getattr(mod,n,None)
            if inspect.isfunction(g): walk(g,depth+1)
for n in names:
    cd=ALL_CARDS[n]; hits=set(); seen_l=set()
    for a in vars(cd).values():
        if callable(a): walk(a)
        if isinstance(a,(list,tuple)):
            for x in a:
                if callable(x): walk(x)
    if hits:
        print("##",n)
        for h in sorted(hits): print("   ",*h)
