import sys, json, time; sys.path.insert(0, sys.argv[1])
from src.table import store
from src.table.match import Match
rec = json.load(open("/tmp/look9_cap.json")); rec["setup"]["decks"] = tuple(rec["setup"]["decks"])
m = Match.replay(rec["id"], store._setup(rec), rec["log"][:-1]); print("before:", rec["log"][-3:])
from src.ai.mtg import port as P
g = m.game; s = g.state
print("step", g.turn_manager.phase, g.turn_manager.step, "stack", [getattr(i, "card_id", None) for i in g.stack.items], "choice", s.pending_choice and s.pending_choice.prompt)
n = [0]; ev = []
real = P._take
def take(game, action, legal):
    r = real(game, action, legal); n[0] += 1
    if 40 < n[0] < 48: src = game.state.objects.get(action.source_id or action.card_id or ""); ev.append((action.type.name, src and src.name, action.ability_id, [getattr(i, "card_id", None) or i.source_id for i in game.stack.items][:3]))
    return r
P._take = take
from src.engine.game import Game
rs = Game.submit_choice; seen = []
def sc(self, cid, pl, sel):
    ch = self.state.pending_choice; r = rs(self, cid, pl, sel)
    if len(seen) < 3: seen.append((ch.choice_type, ch.prompt, ch.options, ch.min_choices, ch.max_choices, sel, r[:2] if isinstance(r, tuple) else r))
    return r
Game.submit_choice = sc
t = time.monotonic(); m.act(rec["log"][-1], m.mover); print("act", round(time.monotonic() - t, 1), "s; takes", n[0]); [print("  ", e) for e in ev]
print("choice now", m.game.state.pending_choice)
print(seen)
