import sys, os
exec(open(os.path.expanduser("~/lab/printed-draft/deep3.py")).read().split("@do\ndef control_roiled")[0])
from src.ai.draft.port import DraftGame, PORT, HAND
from src.ai.draft import stops
@do
def person_asked_evoke():
    # Mulldrifter evoked by a person holding Ephemerate: is the person asked by default?
    s=Scene(hand=["Mulldrifter","Ephemerate"], colours="WU", lands=5)
    game=DraftGame(s.g,(0,)); 
    m=next(a for a in HAND.legal(game,HAND.decision(game)) if '"evoke"' in a.id); HAND.apply(game,m); g=game.g
    for _ in range(6):
        a=g.ask; print("  ", a.kind,a.window,a.seat,[x.label for x in HAND.legal(game,HAND.decision(game))][:6], "hand", len(g.hand[0]))
        if a.window!="stack": break
        c=[x for x in HAND.legal(game,HAND.decision(game)) if x.label.startswith("Cast Ephemerate")]
        HAND.apply(game, c[0] if c else next(x for x in HAND.legal(game,HAND.decision(game)) if x.kind=="pass"))
    look(s,"after")
@do
def person_ragavan():
    s=Scene(mine=["Kari Zev, Skyship Raider","Goblin Bombardment"], colours="R"); game=DraftGame(s.g,(0,)); g=game.g
    for want in ("send:","go:attack"):
        HAND.apply(game,next(a for a in HAND.legal(game,HAND.decision(game)) if a.id.startswith(want)))
    for _ in range(6):
        ls=HAND.legal(game,HAND.decision(game)); print("  ",g.ask.kind,g.ask.window,g.step,[x.label for x in ls][:5])
        if g.ask.kind=="main": break
        HAND.apply(game,next(a for a in ls if a.kind=="pass"))
