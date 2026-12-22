p='src/table/games/yugioh.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
r('''    def unseen(self, game: Any, seat: str, foe: str)''','''    def play_out(self, game: Any, seat: str, seed: int) -> float:
        """``game``, a dealt copy, played on to the end at once by both sides: how it went for ``seat``."""
        d = game.duel
        d.plain = True
        sense.play_out(d, random.Random(seed), d.turn + 60)
        return sense.worth(d, SEATS.index(seat))

    def unseen(self, game: Any, seat: str, foe: str)''')
r('''from src.ai.yugioh import registry
''','''from src.ai.yugioh import registry, sense
''')
r('''            cards[cid] |= now
            return cid
''','''            if ("risen", cid) in d.flags:
                cards[cid]["used_up"] = True  # what it does once a match
            cards[cid] |= now
            return cid
''')
r('''                    "charge": max(m.mark, 0),''','''                    "charge": max(m.mark, 0), "used": m.card.use is not None and m.card.each_turn and m.used == d.turn,''')
r('''        return {"turn": d.turn, "active":''','''        return {"turn": d.turn, "own_turn": (d.turn + 1) // 2, "active":''')
r('''    out = [f"Turn {say(b['turn'])}, {'yours' if b['active'] == 'you' else 'theirs'}, {phase}"]
''','''    out = [f"{'Your' if b['active'] == 'you' else 'Their'} turn {say(b['own_turn'])}, {phase}"]
''')
r('''        said += [say(c["why_not"])] if c.get("why_not") else ["can attack"] if c.get("ready") is True else []
''','''        said += [say(c["why_not"])] if c.get("why_not") else ["can attack"] if c.get("ready") is True else []
        said += ["has used what it does this turn"] if c.get("used") is True else []
''')
r('''    if c.get("answers"):
''','''    if c.get("used_up") is True:
        said.append("used up")
    if c.get("answers"):
''')
r('''        said.append(f"face-down since turn {say(c['since'])}" + ("" if c.get("live") else ", works from next turn"))
''','''        said.append("face-down" + ("" if c.get("live") else ", works from the next turn on"))
''')
open(p,'w').write(s)
