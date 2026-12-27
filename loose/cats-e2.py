def edit(f, pairs):
    t=open(f,encoding='utf-8').read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w',encoding='utf-8').write(t)
edit('src/engine/cat_house.py',[
('''with {cat}, {place} (where it lies) and {to}; and how PASS reads''','''with {cat}, {place} (where it lies), {to} and {both} (cats of the trick); and how PASS reads'''),
])
edit('src/ai/cat_house/port.py',[
('''def action(h: E.House, move: int) -> Action:
''','''def goes(h: E.House, place: int) -> str:
    """Who of the two goes where once the winner has named the place: a cat too heavy to take walks home all the same."""
    after, t, winner = h.copy(), h.trick, h.trick.winner
    after.events = []
    E.play(after, place)
    at = {e["cat"]: e for e in after.events if e["kind"] in ("lies", "returns") or e["kind"] == "leaves" and e["place"] is None}
    to = [(at[c]["kind"], at[c]["side"], at[c].get("place")) for c in (t.best, t.other)]
    there = ("lies", winner, place)
    if to == [there, there]:
        return f"Both cats to the {E.PLACES[place]}"
    says = []
    for cat, (kind, side, where) in zip((t.best, t.other), to):
        how = ("runs off" if kind == "leaves" else "goes back to the hand" if kind == "returns"
               else f"to the {E.PLACES[where]}" if side == winner
               else "goes home" if where == place else f"goes home to the {E.PLACES[where]}")
        says.append(f"{h.cats[cat].name} {how}")
    return ", ".join(says)


def action(h: E.House, move: int) -> Action:
'''),
('''        return Action(f"place:{place}", f"Both cats to the {place}", "place", placement=place, chance=chance)
''','''        return Action(f"place:{place}", goes(h, move), "place", placement=place, chance=chance)
'''),
('''    label = choice.format(cat=h.cats[cat].name, place=E.PLACES[place], to=to)
''','''    home = [c for c in (best, h.trick.other) if (h.where(c) or (None,))[0] == h.trick.winner]
    label = choice.format(cat=h.cats[cat].name, place=E.PLACES[place], to=to,
                          both="them" if len(home) == 2 else h.cats[cat].name)
'''),
])
