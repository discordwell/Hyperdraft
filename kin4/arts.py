import sys, importlib, collections
sys.path.insert(0, "~/wt/mend2-kindling")
for g in "cats clankers depths draft finance hearthstone kindling minecraft mtg pokemon scp yugioh".split():
    try:
        m = importlib.import_module(f"src.wiki.{g}")
        cards = m.build().cards
    except Exception as e:
        print(g, "ERR", repr(e)[:200]); continue
    by = collections.defaultdict(set)
    for c in cards:
        if c.art: by[c.art].add(c.key.name)
    print(g, len(cards), "without art", sum(not c.art for c in cards), "shared", {a: sorted(n) for a, n in by.items() if len(n) > 1}, "same name twice", sum(1 for a in by if len([c for c in cards if c.art==a])>1))
