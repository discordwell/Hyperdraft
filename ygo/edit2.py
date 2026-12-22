p='src/table/games/yugioh.py'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a)); s=s.replace(a,b)
r('''    # ---- what the screen shows
''','''    def unseen(self, game: Any, seat: str, foe: str) -> dict[str, Any]:
        d, them = game.duel, SEATS.index(foe)
        cards = [name for name in dict.fromkeys(d.lists[them]) for _ in range(Y.unseen(d, them, name))]
        return {"cards": sorted(cards), "held": sum(c not in d.known for c in d.hand[them])}

    def tell(self, board: dict[str, Any]) -> str:
        return _told(board)

    # ---- what the screen shows
''')
r('''from src.table.game import Dealt, Deck, Setup, TableGame
''','''from src.table import telling
from src.table.game import Dealt, Deck, Setup, TableGame
''')
r('''_BEATS: dict[str, Any] = {''','''# ---- the board in words. A value a preview cannot know is {"unsure": True}, which ``telling.value`` writes "?"

def _known(v: Any, kind: type) -> Any:
    """``v`` where it is certain and of this kind, else an empty one."""
    return v if isinstance(v, kind) and "unsure" not in v else kind()


def _card_told(cards: dict[str, Any], cid: Any) -> str:
    c = _known(cards.get(cid) if isinstance(cid, str) else None, dict)
    if not c:
        return "?"
    say, known = telling.value, not c.get("hidden")
    name = say(c["name"]) if known else "a face-down monster" if c["kind"] == Y.MONSTER else "a face-down card"
    said = [f"[{telling.short(cid)}] {name}"]
    if known and c.get("kind") == Y.MONSTER:
        said.append(f"level {say(c['level'])} {say(c['attribute'])} {say(c['race'])}, {say(c['atk'])}/{say(c['def'])}")
        if c.get("tributes") and "stands" not in c:
            said.append("needs 1 tribute" if c["tributes"] == 1 else "needs 2 tributes")
    elif known:
        said.append(f"{say(c['sub'])} {say(c['kind'])}")
    if "stands" in c:
        said.append({"atk": "in attack", "def": "in defence", "set": "face-down in defence"}.get(say(c["stands"]), "stands ?"))
        said += [say(c["why_not"])] if c.get("why_not") else ["can attack"] if c.get("ready") is True else []
        said += [f"held by {say(c['held_by'])}"] if c.get("held_by") else []
    elif c.get("down"):
        said.append(f"face-down since turn {say(c['since'])}" + ("" if c.get("live") else ", works from next turn"))
        if passed := _known(c.get("let_pass"), list):
            said.append("let pass: " + ", ".join(say(p) for p in passed))
    if c.get("answers"):
        said.append("answers " + say(c["answers"]))
    return ", ".join(said)


def _side_told(title: str, side: dict[str, Any], cards: dict[str, Any]) -> list[str]:
    say = telling.value
    out = [f"{title}: {say(side['life'])} life points, {say(side['hand_size'])} in hand, {say(side['deck'])} in deck"
           + (", has summoned this turn" if side.get("summoned") is True else "")
           + (", cannot be hurt in battle this turn" if side.get("unhurt") is True else "")]
    for zone in ("hand", "monsters", "backs"):
        row = [c for c in _known(side.get(zone), list) if c]
        out += [f" {'spells and traps' if zone == 'backs' else zone}:", *(f"  {_card_told(cards, c)}" for c in row)] if row else []
    if side.get("field"):
        out.append(f" field spell: {_card_told(cards, side['field'])}")
    for zone in ("grave", "banished", "extra"):
        row = _known(side.get(zone), list)
        if row:
            out.append(f" {'graveyard' if zone == 'grave' else zone}: "
                       + ", ".join(say(_known(cards.get(c), dict).get("name", "?")) for c in row if isinstance(c, str)))
    return out


def _clash_told(clash: dict[str, Any]) -> str:
    say, said = telling.value, []
    if clash.get("against") is None and "to_target" not in clash:
        return f"{say(clash['attack'])} against a face-down monster"
    said += ["the attacker falls"] if clash.get("attacker_falls") is True else []
    said += ["the target falls"] if clash.get("target_falls") is True else []
    said += [f"{who} take {say(clash[key])}" for key, who in (("to_attacker", "the attacker's side"), ("to_target", "the other side"))
             if clash.get(key)]
    return f"{say(clash['attack'])} against {say(clash['against'])}: " + (", ".join(said) or "nothing")


def _told(b: dict[str, Any]) -> str:
    say, cards = telling.value, _known(b.get("cards"), dict)
    phase = {"main": "before the battle", "battle": "in battle", "after": "after the battle"}.get(say(b["phase"]), "")
    out = [f"Turn {say(b['turn'])}, {'yours' if b['active'] == 'you' else 'theirs'}, {phase}"]
    out += _side_told("You", b["you"], cards) + _side_told("They", b["foe"], cards)
    moment = _known(b.get("moment"), dict)
    if moment.get("asked") == "you":
        what = ", ".join(_card_told(cards, c) for c in _known(moment.get("cards"), list))
        out.append(f"Now ({say(moment.get('kind', '?'))} by {say(moment.get('by', '?'))}): {what}" + (
            f" -> {_card_told(cards, moment['target'])}" if moment.get("target") else ""))
        if clash := _known(moment.get("clash"), dict):
            out.append(f" as it stands: {_clash_told(clash)}")
        if moment.get("played"):
            out.append(f" being played: {_card_told(cards, moment['played'])}")
    for a, targets in _known(b.get("clashes"), dict).items():
        for t, clash in _known(targets, dict).items():
            if _known(clash, dict):
                out.append(f"Attack [{telling.short(a)}] -> {'directly' if t == 'face' else f'[{telling.short(t)}]'}: {_clash_told(clash)}")
    left = [f"{say(c['name'])}{f' x{say(c["left"])}' if c['left'] != 1 else ''}" for c in _known(b.get("unseen"), list) if _known(c, dict)]
    out.append("Cards of theirs not seen yet: " + (", ".join(left) or "none"))
    return "\\n".join(out)


_BEATS: dict[str, Any] = {''')
open(p,'w').write(s)
p='src/ai/yugioh/port.py'; s=open(p).read()
r('''                return "No"
''','''                return "Banish neither" if what == "banish both" else f"{CHOICE_WORDS.get(what, what.capitalize())} none".replace(":", "")
''')
open(p,'w').write(s)
