p='src/ai/yugioh/sense.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
r('''        waits = 0.0 if d.phase == "after" or d.turn == 1 or not d.up(me) else -0.1
''','''        waits = 0.0 if d.phase == "after" or d.turn == 1 or not d.up(me) else -0.1
        if FLAG:
            down = sum(1 for b in d.back[me] if b is not None)
            if down >= 2 and Y.unseen(d, 1 - me, "Heavy Storm") > 0:
                waits -= 0.2 * (down - 1)
''')
r('''LET_BE = 0.25''','''FLAG = True
LET_BE = 0.25''')
open(p,'w').write(s)
p='src/ai/yugioh/bot.py'; s=open(p).read()
a=s.index("def worth_trying("); b=s.index("def play_on(")
s=s[:a]+'''def worth_trying(d: Duel, seat: int, listed: list[Move]) -> list[Move]:
    """The moves without those that do nothing, and of the guesses at a face-down card the likeliest."""
    guesses: dict[str, list[Move]] = {}
    out = []
    for m in listed:
        if m[0] == "guess":
            guesses.setdefault(m[1], []).append(m)
        elif not idle(d, m):
            out.append(m)
    for cid, moves in guesses.items():
        p = sense.odds(d, seat, d.spell(cid))
        out.append(max(moves, key=lambda m: p[m[2][0]]))
    return out


def idle(d: Duel, move: Move) -> bool:
    """A move with a monster of 0 ATK that comes to nothing: it attacks nobody, or stands up only to be hit."""
    verb, cid, picks = move
    if verb not in ("attack", "turn") or picks:
        return False
    m = d.mon(cid)
    return Y.attack_of(d, m) == 0 and (verb == "attack" and "hit" not in m.card.on or m.pos == Y.DEF)


'''+s[b:]
open(p,'w').write(s)
p='/tmp/y3.py'; s=open(p).read()
r("nobluff=spec.pop('nobluff',False)","nobluff=spec.pop('nobluff',False); flag=spec.pop('flag',True)")
r("        old=B.worth_trying\n","        old=B.worth_trying; S.FLAG=flag\n")
open(p,'w').write(s)
