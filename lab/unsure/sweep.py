import collections, json, sys; sys.path.insert(0, "~/lab/unsure"); import mixed
from tests.table import test_arrivals as T
from src.engine import draft_core as D
from src.engine.types import CardType
from src.ai.mtg import registry
def paths(v, at=()):
    if isinstance(v, dict):
        if v.get("unsure") is True: yield at; return
        for k, x in v.items(): yield from paths(x, at + (str(k),))
    elif isinstance(v, list):
        for n, x in enumerate(v): yield from paths(x, at + ("#",))
kind, part, parts = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
if kind == "draft":
    names, deal = sorted(D.CARDS), mixed.drafting
else:
    names, deal = sorted({e.card_name for key in T.DECKS for e in registry._decks()[key].mainboard}), T.magic
got, errors = collections.defaultdict(set), collections.Counter()
for name in names[part::parts]:
    try:
        m = deal(name)
        for a in m.legal():
            if not a.source or a.disabled_reason or name not in a.label: continue
            move = a.id
            if a.targets: move = a.id  # targeted: tried as it is
            out = m.preview(move)
            if not out.get("ok"): continue
            for p in paths(out["board"]):
                own = "OWN" if len(p) > 1 and p[1] == a.source else ("other" if p and p[0] == "cards" else "")
                key = ".".join((p[0], own) + p[2:] if p[0] == "cards" else p)
                got[key].add(name)
    except Exception as e:
        errors[type(e).__name__ + ": " + str(e)[:60]] += 1
print(json.dumps({"got": {k: sorted(v) for k, v in got.items()}, "errors": dict(errors), "names": len(names[part::parts])}))
