def edit(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/table/games/_mtg_board.py',('''        label = f"{name} happens"
''','''        what = came_of(words, state.event_log[facts["since"]:])
        label = (name if getattr(facts["item"], "card_id", None) else f"{name}'s ability") + (f": {what}" if what else " happens")
'''),('''from src.table.ids import''','''from src.table.games._mtg_outcome import came_of
from src.table.ids import'''))
edit('src/table/games/mtg.py',('''        own = {seat: view.board(game, seat) for seat in said} if a.id in _LETS_GO else {}
''','''        own = {seat: view.board(game, seat) for seat in said} if a.id in _LETS_GO else {}
        since = len(game.state.event_log)
'''),('''                if kind != "did":
                    told[seat].append(view.happening(g, seat, kind, source, facts))
''','''                if kind != "did":
                    told[seat].append(view.happening(g, seat, kind, source, facts))
                elif a.kind in _ANSWERS and said[seat]:
                    what = came_of(Words(g, seat), g.state.event_log[since:])
                    said[seat] += f": {what}" if what else ""
'''),('''_LETS_GO = ("pass"''','''_ANSWERS = ("choose", "done")       # moves whose step says what came of them
_LETS_GO = ("pass"'''),('''from src.table.games._mtg_tell import tell
''','''from src.table.games._mtg_outcome import came_of
from src.table.games._mtg_tell import tell
'''))
