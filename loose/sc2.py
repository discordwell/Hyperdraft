"""Scenes: a laid match, moves by label, and what the table shows after each."""
import sys, io, contextlib, json, traceback
sys.path.insert(0, "~/wt/printed-mtg-2")
import os; os.environ.setdefault("STRICT","1")
with contextlib.redirect_stdout(io.StringIO()):
    from tests.table.mtg_table import *
    import tests.table.mtg_table as T
    from src.engine.types import *
_c = T.lay
def card(c):
    s=c["name"]
    if c.get("room") and c["room"]!=c["name"]: s+=f"<{c['room']}>"
    if "power" in c and c["power"] is not None: s+=f" {c['power']}/{c['toughness']}"
    if c.get("tapped"): s+=" T"
    if c.get("subtypes") or c.get("line"): s+=" ("+c["line"].split("— ")[-1]+")" if "Creature" in c["types"] else ""
    if c.get("counters"): s+=" "+",".join(f"{k}{v}" for k,v in c["counters"].items())
    if c.get("keywords"): s+=" ["+",".join(map(str,c["keywords"]))+"]"
    if c.get("types") and "C" in s and False: pass
    return s
def show(m, labels_=True, zones=("creatures","lands","others","hand","graveyard","exile")):
    b=m.board(); cs=b["cards"]
    for side in ("you","foe"):
        z=b[side]; print(f"   {side} life {z.get('life')} lib {z.get('library')} pool {z.get('pool')}", end="")
        for w in zones:
            if w in z and z[w]:
                v=z[w]
                print(f" | {w}: "+("; ".join(card(cs[i]) if i in cs else "?" for i in v) if isinstance(v,list) else str(v)), end="")
        print()
    if b.get("stack"): print("   stack:", json.dumps(b["stack"])[:600])
    ask={k:b[k] for k in ("ask","choice","question","prompt","decision") if b.get(k)}
    if ask: (b["ask"]["kind"]!="main" or b["ask"]["prompt"]) and print("   ask:", json.dumps(b["ask"])[:900])
    if labels_: print("   moves:", [ (a.label+(" !!"+a.disabled_reason if a.disabled_reason else "")) for a in m.legal() if not a.label.startswith(("Stop at","Do not stop","Keep prio","Tap Forest","Tap Swamp","Tap Island"))])
def scene(title, you, foe, steps=(), bot=None, full=False, before=False, **how):
    print("\n==", title)
    try:
        m=table(you, foe, bot=(lambda: Passer(list(bot))) if isinstance(bot,(list,tuple)) else bot, **how)
        if before or not steps: show(m)
        for s in steps:
            if callable(s): s(m); continue
            see = not s.startswith("~"); s=s.lstrip("~")
            if s.startswith("?"):
                mv=next((a for a in m.legal() if a.label.startswith(s[1:])),None)
                print("  preview", s[1:], "->", mv and json.dumps(m.preview(mv.id) if hasattr(m,'preview') else None, default=str)[:1500]); continue
            print("  >", s)
            try: do(m, s)
            except AssertionError as e: print("   REFUSED", str(e)[:1500]); return m
            if see: show(m)
        fl=getattr(m,"faults",None)
        if fl: print("   FAULTS", fl)
        return m
    except Exception: traceback.print_exc()
L=lambda n,c="Forest": [c]*n
_do=T.do
def do(m, s):
    mv=[a for a in m.legal() if not a.disabled_reason]
    hit=next((a for a in mv if a.label.startswith(s)),None) or next((a for a in mv if s in a.label),None)
    assert hit is not None, f"no move {s!r} in {[a.label for a in mv if not a.label.startswith(('Stop at','Do not stop','Keep prio','Tap '))]}"
    r=m.act(hit.id); assert r is None, f"refused {r}"
    foe_moves(m)
def bd(m): show(m)
class Passer(T.Passer):
    def decide(self, game, d, port):
        actions=[a for a in port.legal(game,d) if not a.disabled_reason]
        for want in self.wants:
            hit=next((a for a in actions if want in a.label),None)
            if hit is not None:
                self.wants.remove(want); print("   FOE:", hit.label); return hit
        if d.kind not in ("main","respond"): pass
        for idle in ("pass","attack:","block:"):
            hit=next((a for a in actions if a.id==idle),None)
            if hit is not None: return hit
        print("   FOE takes the first of", [a.label for a in actions][:8]); return actions[0]
T.Passer=Passer
