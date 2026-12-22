import sys,re
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
S='src/ai/mtg/stops.py'
s=open(S).read()
s=s.replace("their seat the driver passes where a player would wave it on, and the cursor's ``person`` holds what it goes by:\n\n    seat     the person's player id\n","their seat the driver passes where a player would wave it on, and the cursor's ``people`` holds, by seat, what it goes by:\n\n    seat     the person's player id\n")
s=s.replace('''    """The person's part of the cursor when ``seat`` is theirs."""
    person = cur.get("person")
    return person if person is not None and person["seat"] == seat else None
''','''    """The person's part of the cursor when ``seat`` is a person's."""
    return cur["people"].get(seat)
''')
open(S,'w').write(s)
P='src/ai/mtg/port.py'
s=open(P).read()
print(s.count('"person": None'))
s=s.replace('"person": None','"people": {}').replace("cur.update(person=None, decision=None,","cur.update(people={}, decision=None,")
s=s.replace('''        if cur["person"] is not None:
            stops.forget(cur["person"])
''','''        for person in cur["people"].values():
            stops.forget(person)
''')
s=s.replace('''    if (person := _cursor(game)["person"]) is not None:
        person.update(placed=[], going=None, scene=None)
''','''    for person in _cursor(game)["people"].values():
        person.update(placed=[], going=None, scene=None)
''').replace('''    if (person := _cursor(game)["person"]) is not None:
        person.update(placed=[], going=None)
''','''    for person in _cursor(game)["people"].values():
        person.update(placed=[], going=None)
''')
s=s.replace("    person    None, or the seat a person plays and when they are asked (``stops.py``); their port is ``hand.py``","    people    the seats people play, each with when it is asked (``stops.py``); their port is ``hand.py``")
open(P,'w').write(s)
H='src/ai/mtg/hand.py'
edit(H,('''    P._cursor(game)["person"] = stops.new_person(seat)


def person(game: Any) -> dict[str, Any]:
    return P._cursor(game)["person"]
''','''    P._cursor(game)["people"][seat] = stops.new_person(seat)


def person(game: Any, seat: str) -> Optional[dict[str, Any]]:
    """What the driver goes by for ``seat``; None when a bot plays it."""
    return stops.person_of(P._cursor(game), seat)
'''),("        me, seat, words = person(game), d.seat, Words(game, d.seat)\n","        me, seat, words = person(game, d.seat), d.seat, Words(game, d.seat)\n"),
("        me = person(game)\n","        me = person(game, base.seat)\n"),
("when the person is asked at all; what is placed, picked and set lives in the cursor's ``person``, so","when the person is asked at all; what is placed, picked and set lives in the cursor's ``people``, so"))
B='src/table/games/_mtg_board.py'
edit(B,('''        "stops": _stops(game),''','''        "stops": _stops(game, seat),'''),
('''def _stops(game: Any) -> Optional[dict[str, Any]]:
    me = person(game)''','''def _stops(game: Any, seat: str) -> Optional[dict[str, Any]]:
    me = person(game, seat)'''),
('''    d = HAND.decision(game) if person(game) is not None else P.PORT.decision(game)
''','''    me = person(game, seat)
    d = HAND.decision(game) if me is not None else P.PORT.decision(game)
'''),
('''    me = person(game)
    if d.kind not in''','''    if d.kind not in'''),
("    me, d = person(game), P.PORT.decision(game)\n","    me, d = person(game, seat), P.PORT.decision(game)\n"))
T='src/table/games/mtg.py'
s=open(T).read()
i=s.index("class _Watched:"); j=s.index("def _is_the_move(")
s=s[:i]+'''class _Watched:
    """A port that, on the match's own game, keeps what happens inside a move for ``during``, as each reader sees it. A
    copy is not watched."""

    def apply(self, game: Any, a: Action) -> Result:
        if getattr(game, _WORLD, None) is not None:
            return super().apply(game, a)
        mover = P.PORT.decision(game).seat
        said = {seat: _said(game, seat, a, mover) for seat in _readers(game)}
        told: dict[str, list[Happening]] = {seat: [] for seat in said}
        own = {seat: view.board(game, seat) for seat in said} if a.id in _LETS_GO else {}

        def tell(g: Any, kind: str, source: Optional[str], **facts: Any) -> None:
            for seat in said:
                if kind != "did":
                    told[seat].append(view.happening(g, seat, kind, source, facts))
                elif seat not in own:
                    own[seat] = view.board(g, seat)

        with P.watching(tell):
            result = super().apply(game, a)
        for seat, things in told.items():
            first = things[0] if things else None
            if first is not None and _is_the_move(a, first):
                things[0] = Happening("move", first.label if first.kind in ("attack", "block") else said[seat], first.board)
            else:
                things.insert(0, Happening("move", said[seat], own.get(seat) if things else None))
        object.__setattr__(game, _TOLD, told)
        return result

    def legal(self, game: Any, d: Any) -> list[Action]:
        actions = super().legal(game, d)
        if getattr(game, _WORLD, None) is not None or isinstance(self, HandPort):
            return actions
        return Words(game, _readers(game)[0]).moves(actions, d.seat)


def _said(game: Any, reader: str, a: Action, mover: str) -> str:
    """The move in the reader's words; nothing for what only its mover needs to know."""
    if reader == mover or person(game, mover) is None:
        return plain(a.label)
    if a.kind in _OWN_AFFAIR:
        return ""
    if a.id in _LETS_GO:
        return {"go:end": "End turn", "go:combat": "Go to combat"}.get(a.id) or plain(Words(game, reader).passing())
    if a.kind == "done":
        a = Action("choose:" + json.dumps(person(game, mover)["picked"], separators=(",", ":")), "", "choose")
    raw = next((r for r in P.PORT.legal(game, P.PORT.decision(game)) if r.id == a.id), a)
    return plain(Words(game, reader).move(raw, mover))


'''+s[j:]
s=s.replace('''def _reader(game: Any) -> str:
    """Whose eyes the match is told through: the person's, or the first seat's in a match only watched."""
    who = person(game)
    return who["seat"] if who is not None else next(iter(game.state.players))
''','''def _readers(game: Any) -> list[str]:
    """Whose eyes the match is told through: the people's, or the first seat's in a match only watched."""
    seats = list(game.state.players)
    return [seat for seat in seats if person(game, seat) is not None] or seats[:1]
''')
s=s.replace('''            if setup.you is not None:
                sit(game, list(game.state.players)[setup.you])
''','''            for seat in {setup.you, setup.guest} - {None}:
                sit(game, list(game.state.players)[seat])
''')
s=s.replace('''    def during(self, game: Any) -> list[Happening]:
        told = getattr(game, _TOLD, None) or []
        object.__setattr__(game, _TOLD, None)
        return told
''','''    def during(self, game: Any, seat: str) -> list[Happening]:
        return (getattr(game, _TOLD, None) or {}).pop(seat, [])
''')
s=s.replace('''_LETS_GO = ("pass",''','''_OWN_AFFAIR = (*PLACING, "first", "mana")  # what a person does with their own things before it is a move
_LETS_GO = ("pass",''').replace("from src.ai.mtg.hand import HandPort, person, sit","from src.ai.mtg.hand import PLACING, HandPort, person, sit").replace("import random\nfrom typing","import json\nimport random\nfrom typing")
open(T,'w').write(s)
M='src/table/match.py'
edit(M,('''        if not quiet:
            label = own.label if own else move.label if who == seat else self.rules.heard(before, move)
''','''        label = own.label if own else move.label if who == seat else self.rules.heard(before, move)
        if not quiet and label:
'''),('''        if quiet and not told and''','''        elif not told and'''))
edit('src/table/game.py',('''        ("Plays a secret")."""''','''        ("Plays a secret"); "" for what does not concern it."""'''))
