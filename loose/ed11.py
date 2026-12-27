import pathlib
p = pathlib.Path("src/table/games/cats.py"); s = p.read_text()
def sub(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a)); s = s.replace(a, b)
sub('''        if h.trick.lead is not None and h.phase != E.OVER:
            cards["trick"] = {"name": _wins(h, me), "kind": "sign", "key": "trick", "text": "On a tie the cat that led wins."}
''', '''        name, text = _stake(h, me)
        cards["stake"] = {"name": name, "kind": "sign", "key": "stake", "text": text}
''')
a = s.index("def _wins("); b = s.index("def _says(")
s = s[:a] + '''def _stake(h: E.House, me: int) -> tuple[str, str]:
    """What the signs between the two cats say, in words, for who points at them."""
    if h.phase == E.LEAD:
        return ("You lead", "Take a cat to one of your places. They answer it, and the winner takes both cats home to that place."
                ) if h.leader == me else ("They lead", "They take a cat to a place, and you answer it.")
    if h.phase == E.PLACE:
        return "Any place", "The winner says where both cats lie down."
    number = "smaller" if not covered(h, me) and h.trick.lead is not None and E.low_wins(h, h.trick.lead) else "bigger"
    return f"The {number} number wins", "The winner takes both cats home to this place. On a tie the cat that led wins."


''' + s[b:]
p.write_text(s)
p = pathlib.Path("tests/cards/cats/test_cats_rules.py"); s = p.read_text()
sub("import BREED_SHORT, CATS", "import CATS")
sub('"leads": E.SLEEK_LEADS, "kinds": BREED_SHORT}', '"leads": E.SLEEK_LEADS, "words": {g.term: g.sentence for g in wiki.build().glossary}}')
p.write_text(s)
p = pathlib.Path("frontend/src/table/games/cats/Board.tsx"); s = p.read_text()
sub("size={house.score.h * (phone ? 0.86 : 0.56)}", "size={Math.max(28, house.score.h * 0.56)}")
sub("[trick.smaller_wins === null ? [] : [trick.smaller_wins ? 'low' : 'high'], 0.5]", "[[trick.smaller_wins ? 'low' : 'high'], 0.5]")
p.write_text(s)
