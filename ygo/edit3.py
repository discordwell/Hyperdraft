import re
p='src/engine/yugioh_core.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
r('''        if "ripe" in d.rules and how == "answer" and d.turn - b.born >= RIPE:
            draw(d, seat)
            d.say("ripe", seat, cid)
''','')
r('''    if ("name" in d.rules or "sign" in d.rules) and not d.flag("named", seat):
        downs = [b for b in d.back[1 - seat] if b is not None and not b.up and b.id not in d.known]
        if downs:
            names = could_hide(d, 1 - seat) if "sign" not in d.rules else ["attack", "summon", "other"]
            out += [("name", b.id, (n,)) for b in downs for n in names]
''','''    if "guess" in d.rules and not d.flag("guessed", seat):
        out += [("guess", b.id, (what,)) for b in d.back[1 - seat] if b is not None and not b.up and b.id not in d.known
                for what in GUESSES]
''')
a=s.index("NAME_COST = 1000"); b=s.index("def frozen(")
s=s[:a]+'''GUESSES = ("attack", "summon", "neither")  # what a face-down card may be said to answer
GUESS_COST = 1000


def guessed_right(card: Card, what: str) -> bool:
    return what in card.answers if what != "neither" else not card.answers & {"attack", "summon"}


def _guess(d: Duel, seat: int, cid: str, picks: tuple) -> None:
    """Say what a face-down card of theirs answers. Right: it is destroyed. Wrong: it stays hidden, and you pay."""
    d.flags[("guessed", seat)] = d.turn
    right = guessed_right(d.card(cid), picks[0])
    d.say("guess", seat, cid, picks[0], right)
    d.shown = True
    if right:
        destroy(d, [cid])
    else:
        hurt(d, seat, GUESS_COST, cid)


'''+s[b:]
r('"name": _name,','"guess": _guess,')
r('verb in ("attack", "end", "name")','verb in ("attack", "end", "guess")')
open(p,'w').write(s)
p='src/ai/yugioh/sense.py'; s=open(p).read()
r('''    if verb == "name":''','''    if verb == "guess":''')
r('''        listed = [m for m in Y.moves(d) if m[0] != "name"] if d.rules else Y.moves(d)''','''        listed = [m for m in Y.moves(d) if m[0] != "guess"]''')
a=s.index("def odds("); b=s.index("def fear_of(")
s=s[:a]+'''def odds(d: Duel, me: int, b: Any) -> dict[str, float]:
    """How likely each guess at their face-down card is right."""
    w = {n: guess(d, CARDS[n], b) * Y.unseen(d, 1 - me, n) for n in Y.could_hide(d, 1 - me)}
    total = sum(w.values()) or 1.0
    return {what: sum(v for n, v in w.items() if Y.guessed_right(CARDS[n], what)) / total for what in Y.GUESSES}


'''+s[b:]
open(p,'w').write(s)
p='src/ai/yugioh/bot.py'; s=open(p).read()
a=s.index("def worth_trying("); b=s.index("def play_on(")
s=s[:a]+'''def worth_trying(d: Duel, seat: int, listed: list[Move]) -> list[Move]:
    """Of the guesses at a face-down card, the likeliest; every other move."""
    guesses = [m for m in listed if m[0] == "guess"]
    if not guesses:
        return listed
    likely = []
    for cid in dict.fromkeys(m[1] for m in guesses):
        p = sense.odds(d, seat, d.spell(cid))
        likely.append(max((m for m in guesses if m[1] == cid), key=lambda m: p[m[2][0]]))
    return [m for m in listed if m[0] != "guess"] + likely


'''+s[b:]
open(p,'w').write(s)
p='src/ai/yugioh/port.py'; s=open(p).read()
r('''    if move[0] == "name":
        return True
''','''    if move[0] == "guess":
        return True
''')
r('''        if verb == "pick":
            what =''','''        if verb == "guess":
            return f"Guess {self.name(cid)}: it answers {GUESS_WORDS[picks[0]]}"
        if verb == "pick":
            what =''')
r('''CHOICE_WORDS = {''','''GUESS_WORDS = {"attack": "an attack", "summon": "a summon", "neither": "neither attack nor summon"}
CHOICE_WORDS = {''')
open(p,'w').write(s)
p='src/table/games/yugioh.py'; s=open(p).read()
r('''    "name": lambda seat, cid, name, right: {"seat": seat, "card": cid, "name": name, "right": right},
''','''    "guess": lambda seat, cid, what, right: {"seat": seat, "card": cid, "said": what, "right": right},
''')
open(p,'w').write(s)
p='/tmp/y3.py'; s=open(p).read()
s=s.replace("""x[0]!='name'""","""x[0]!='guess'""").replace("m[0]=='name': c['name']+=1; c['right']+= m[2][0] in (d.name[m[1]],Y.sign(d.card(m[1])))","m[0]=='guess': c['guess']+=1; c['right']+= Y.guessed_right(d.card(m[1]),m[2][0]); c['g_'+m[2][0]]+=1")
s=s.replace("d.rules=tuple(rules);","d.rules=tuple(r for r in rules if isinstance(r,str)); Y.GUESS_COST=next((r for r in rules if isinstance(r,int)),1000);")
open(p,'w').write(s)
