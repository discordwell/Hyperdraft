p='src/table/games/yugioh.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
r('''def picture(card: Card) -> str:
    return f"/api/pic/ygo/{card.art}.jpg"
''','''def picture(card: Card) -> str:
    """Its painting, as a path under ``/api/pic/``."""
    return f"ygo/{card.art}.jpg"
''')
open(p,'w').write(s)
p='src/ai/yugioh/port.py'; s=open(p).read()
r('''def _action(d: Duel,''','''MODES = ("hurt", "heal", "hand", "deck", *Y.GUESSES, *sorted({c.race for c in CARDS.values() if c.race}))


def _action(d: Duel,''')
r('''                  modes=(("hurt", "heal").index(picks[0]),) if picks and picks[0] in ("hurt", "heal") else (),
''','''                  modes=(MODES.index(picks[0]),) if picks and picks[0] in MODES else (),
''')
open(p,'w').write(s)
