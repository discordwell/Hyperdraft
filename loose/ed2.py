import pathlib
p = pathlib.Path("src/cards/cats/house.py"); s = p.read_text()
def sub(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a)); s = s.replace(a, b)
sub('theirs = f"{{sofa}}Each', 'theirs = f"{{sofa:theirs}}Each')
sub('theirs = "Nothing goes wrong in {sun}the', 'theirs = "Nothing goes wrong in {sun:theirs}the')
sub('theirs = f"{{room:{BOWL_HOLDS + room}}}', 'theirs = f"{{room:{BOWL_HOLDS + room} theirs}}')
sub('theirs = f"Nobody naps: {{sun:theirs}}', 'theirs = f"Nobody naps: {{sun}}')
p.write_text(s)

p = pathlib.Path("src/engine/cat_house.py"); s = p.read_text()
sub('import random\n', 'import random\nimport re\n')
sub('''    text: str = ""
    short: str = ""  # the same in a few words
    adds: Adds = Adds()
''', '''    says: str = ""  # what it does in a sentence, with a sign before the words it stands for: "{plate:+4}4 points when ..."
    text: str = ""  # the same without the signs
    adds: Adds = Adds()
''')
sub('''PASS = -1
''', '''PASS = -1

_SIGN = re.compile(r"\\{[^{}]*\\}")


def plain(says: str) -> str:
    """A sentence without its signs."""
    return _SIGN.sub("", says)

''')
sub('''    offers = ("", "")  # how a choice reads, with {cat}, {place} (where it lies), {to} and {both} (cats of the trick); and how PASS reads
''', '''    offers = ("", "")  # how a choice reads, with {cat}, {place} (where it lies), {to} and {both} (cats of the trick); and how PASS reads

    def __init_subclass__(cls) -> None:
        cls.text = plain(cls.says)
''')
sub('''    text: str = ""
    theirs: str = ""  # the same, told to the other side
    short: str = ""
''', '''    says: str = ""  # as a power's
    theirs: str = ""  # the same, told to the other side
    text: str = ""  # what it says, without the signs
''')
sub('''    eyes = False  # it sees their hand

    def __init__''', '''    eyes = False  # it sees their hand

    def __init_subclass__(cls) -> None:
        cls.text = plain(cls.says)

    def __init__''')
p.write_text(s)

p = pathlib.Path("src/table/games/cats.py"); s = p.read_text()
sub("import BREED_SHORT, BREED_TEXT, DECKS", "import BREED_TEXT, DECKS")
sub('''"text": spec.power.text, "short": spec.power.short, "breed_text": BREED_TEXT[spec.breed],
                    "breed_short": BREED_SHORT[spec.breed], "flavor"''', '''"text": spec.power.text, "says": spec.power.says, "breed_text": BREED_TEXT[spec.breed],
                    "flavor"''')
sub('''            says = head.text if side == me else head.theirs
''', '''            says = head.says if side == me else head.theirs
''')
sub('''"key": head.key, "text": says,
                                    "short": head.short, "flavor": head.flavor}''', '''"key": head.key, "text": E.plain(says),
                                    "says": says, "flavor": head.flavor}
            if h.next[side]:
                cards[f"{who}_next"] = {"name": f"{'Your' if side == me else 'Their'} next cat", "kind": "sign", "key": "next",
                                        "text": f"It is {h.next[side]} better, in one trick."}''')
sub('''"name": head.name, "text": says},''', '''"name": head.name, "text": E.plain(says)},''')
sub('''                               "text": _still(h, unknown, held), "number": held}
''', '''                               "text": _still(h, unknown, held), "number": held}
        if h.trick.lead is not None and h.phase != E.OVER:
            cards["trick"] = {"name": _wins(h, me), "kind": "sign", "key": "trick", "text": "On a tie the cat that led wins."}
''')
sub('''def _says(h: E.House, side: int)''', '''def _wins(h: E.House, me: int) -> str:
    """Which number takes the trick on the floor, as far as this side can know."""
    return "It leads under a blanket" if covered(h, me) else f"The {'smaller' if E.low_wins(h, h.trick.lead) else 'bigger'} number wins"


def _says(h: E.House, side: int)''')
p.write_text(s)

p = pathlib.Path("src/wiki/cats.py"); s = p.read_text()
sub("rules_text=c.power.text", "rules_text=c.power.says")
sub("rules_text=h.text", "rules_text=h.says")
p.write_text(s)
