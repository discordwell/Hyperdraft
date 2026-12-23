"""The guards' cards of SCP: monsters, doors, posts, orders and traps, each with a job no other has.

The rules they are played by are in ``src/engine/scp_core.py``; what each name in ``on`` answers to is listed there at
``Site.hook`` and where it is read. ``s`` is the match, ``c`` the card itself.
"""
from __future__ import annotations

from src.engine.scp_core import (ALARM, BOSS, CELLS, DOOR, GUARDS, MONSTER, OFFICE, ORDER, POST, SHOT, THIEVES, TRAP,
                                 WALL, Card, book)


def _of(kind: str):
    def make(key: str, name: str, art: str, text: str = "", **more) -> Card:
        on = {k[1:]: more.pop(k) for k in list(more) if k.startswith("_")}
        return book(Card(key, name, GUARDS, kind, text, art, on=on, **more))
    return make


monster, door, post, order, trap, boss = (_of(k) for k in (MONSTER, DOOR, POST, ORDER, TRAP, BOSS))


# ------------------------------------------------------------------ monsters: whoever gets one gets what it does
def _sings(s, c, side):
    if side == GUARDS:
        s.gain(GUARDS, 5)


def _grows(s, c, side):
    if side == GUARDS:
        s.draw(GUARDS, 3)


def _slow(s, c, side):
    key = "less" if side == GUARDS else "fewer"
    s.flags[key] = s.flags.get(key, 0) - 2


def _saint(s, c, place):
    s.burn(2, "card")


def _ocean(s, c, place):
    if s.money[THIEVES] < 3:
        s.tell("stays", card=c, place=place)
        return True
    s.gain(THIEVES, -3)


def _mirror(s, c, place):
    """Once a match it slips out of a cell that is opened, back to the guards' hand."""
    if place == OFFICE or c in s.marks:
        return False
    s.marks.add(c)
    s.empty(place)
    s.hand[GUARDS].append(c)
    s.tell("slips", place=place, card=c)
    return True


def _flood(s, c, side):
    if side == THIEVES and s.money[THIEVES]:
        s.gain(THIEVES, -s.money[THIEVES])


def _static(s, c, side):
    for p in s.laid():
        s.heat(p, 2)


def _heaven(s, c, side):
    s.ask(side, "back", c, _backs(s, side, c, 2))


def _backs(s, side, c, left):
    return [("stop", 0)] + [(x, left) for x in s.gone[side]] if s.gone[side] else []


def _heaven_picks(s, c, kind, x, options):
    card, left = x
    if card == "stop":
        return
    side = s.side_of(card)
    s.gone[side].remove(card)
    s.hand[side].append(card)
    s.tell("fetch", side=side, card=card)
    if left > 1:
        s.ask(side, "back", c, _backs(s, side, c, left - 1))


def _watch(s, c, side):
    s.watch[side] = True


monster("vending", "The Singing Vending Machine", "core/singing-vending-machine",
        "When you lock it up, gain 5 money.", need=1, worth=1, _won=_sings)
monster("mold", "The Oracle Mold", "core/oracle-mold",
        "When you lock it up, draw 3 cards.", need=1, worth=1, _won=_grows)
monster("knife", "The Helpful Knife", "core/the-helpful-knife",
        "Whoever gets it, the thieves lose 2 cards.", need=2, worth=1, _won=lambda s, c, side: s.burn(2, "card"))
monster("colony", "The Paperclip Colony", "core/paperclip-colony",
        "Worth 1 more for each Colony its new owner already has.", need=1, worth=1,
        _worth=lambda s, c, side: 1 + sum(s.cards[x].key == "colony" for x in s.won[side]))
monster("saint", "The Concrete Saint", "core/the-concrete-saint",
        "The thieves lose 2 cards before they can carry it out.", need=3, worth=2, _found=_saint)
monster("patient", "Patient Zero of Yesterday", "core/patient-zero-of-yesterday",
        "Whoever gets it: the other side has 2 actions less next turn.", need=3, worth=2, _won=_slow)
monster("moth", "The Moth in the Camera", "core/moth-in-the-camera",
        "Whoever gets it sees the other side's hand from now on.", need=3, worth=2, _won=_watch)
monster("mirror", "The Mirror That Interviews You", "core/the-mirror-that-interviews-you",
        "The first time it is found in a cell, it goes back to your hand.", need=3, worth=2, _found=_mirror,
        _spent="It has gone back to your hand once. The next time it is found, it is stolen.")
monster("rain", "Rain Inside the Elevator", "core/rain-inside-the-elevator",
        "Carrying it out costs the thieves all their money.", need=3, worth=2, _won=_flood)
monster("static", "Red Room Static", "core/red-room-static",
        "Whoever gets it: 2 heat on every card still laid.", need=3, worth=2, _won=_static)
monster("heaven", "Unlicensed Heaven", "core/unlicensed-heaven",
        "Whoever gets it takes up to 2 cards back from their discard pile.", need=3, worth=2,
        _won=_heaven, _answer=_heaven_picks)
monster("ocean", "The Basement Ocean", "core/basement-ocean",
        "The thieves must pay 3 to carry it out, or it stays.", need=4, worth=3, _found=_ocean)
monster("clockwork", "The Clockwork Saint", "core/clockwork-saint",
        "Needs 1 heat less for each of your turns it has waited in its cell.", need=5, worth=3,
        _need=lambda s, c, place: s.cards[c].need - (max(0, (s.turn - s.cells[place].laid) // 2) if place > 0 else 0))
monster("moon", "The Borrowed Moon", "core/borrowed-moon",
        "Needs 1 heat less for each other cell with heat in it.", need=5, worth=4,
        _need=lambda s, c, place: s.cards[c].need - sum(1 for p in range(1, len(s.cells)) if p != place and s.cells[p].heat > 0))


# ------------------------------------------------------------------ doors
def _closed_here(s, c, place):
    return sum(1 for d in s.cells[place].doors if d != c and d in s.shut)


def _taken(s, c):
    """The guards pick one of the crew."""
    crew = [x for x in s.table[THIEVES] if s.cards[x].kind == "crew"]
    if len(crew) == 1:
        s.lose_from_table(crew[0])
    else:
        s.ask(GUARDS, "crew", c, crew)


def _arrested(s, c, kind, x, options):
    s.lose_from_table(x)


def _grow(s, c):
    s.plus[c] = s.plus.get(c, 0) + 1


def _no_way_back(s, c):
    s.run.trapped = True


def _sirens(s, c):
    for p in s.laid():
        if s.run is None or p != s.run.place:
            s.heat(p, 1)


door("zero", "Containment Door Zero", "core/containment-door-zero", "", door=WALL, strength=5, cost=2)
door("vault", "The Black Vault", "core/black-vault", "It opens again when the thieves' turn ends.",
     door=WALL, strength=8, cost=2, _reopens=True)
door("lastdoor", "Last-Door Protocol", "core/last-door-protocol",
     "2 stronger for each other closed door here.", door=WALL, strength=3, cost=1,
     _strong=lambda s, c, p: 2 * _closed_here(s, c, p))
door("hallway", "The Recursive Hallway", "core/recursive-hallway",
     "1 stronger each time it is broken.", door=WALL, strength=4, cost=1, _when_broken=_grow)
door("labyrinth", "The Bureaucratic Labyrinth", "core/bureaucratic-labyrinth",
     "1 stronger for each card in the thieves' hand.", door=WALL, strength=1, cost=1,
     _strong=lambda s, c, p: len(s.hand[THIEVES]))
door("lattice", "The Silver Lattice", "szb/szb-silver-lattice-anomaly",
     "Breaking it wrecks it.", door=WALL, strength=6, cost=1, _when_broken=lambda s, c: s.wreck(c))
door("desk", "The Night Desk", "szb/szb-night-desk-anomaly", "", door=SHOT, strength=3, cost=0, bite=1)
door("team", "The Doorbreaker Team", "core/mtf-doorbreaker",
     "It also arrests one of the crew.", door=SHOT, strength=5, cost=2, bite=1, _bit=_taken, _answer=_arrested)
door("guillotine", "The Paper Guillotine", "szb/szb-paper-guillotine-anomaly", "", door=SHOT, strength=6, cost=3, bite=3)
door("rook", "Commander Slate Rook", "kbo/kbo-hero-commander-slate-rook",
     "Burns as many cards as there is heat behind it, at least 1.", door=SHOT, strength=4, cost=1, bite=1,
     _bites=lambda s, c, p: max(1, s.cells[p].heat if p else s.run.heat if s.run else 0))
door("lowalarm", "The Low Alarm", "szb/szb-low-alarm-anomaly", "", door=ALARM, strength=3, cost=0, bite=1)
door("choir", "The Camera Choir", "szb/szb-camera-choir-anomaly", "1 more heat for each other closed alarm on the site.",
     door=ALARM, strength=5, cost=1, bite=1,
     _bites=lambda s, c, p: 1 + sum(1 for x in s.cells for d in x.doors if d != c and d in s.shut and s.cards[d].door == ALARM))
door("siren", "The Leaked Siren", "szb/szb-leaked-siren-anomaly",
     "It also puts 1 heat on every other laid card.", door=ALARM, strength=4, cost=1, bite=1, _bit=_sirens)
door("theater", "The Blindfold Theater", "szb/szb-blindfold-theater-anomaly",
     "After it there is no turning back.", door=ALARM, strength=4, cost=1, bite=1, _bit=_no_way_back)
FRONT = door("front", "The Front Desk", "core/site-19-intake-wing", "It cannot be wrecked.", door=WALL, strength=4, cost=0)


# ------------------------------------------------------------------ posts: they stay
def _first_lay_free(s, c):
    return "lay" not in s.once


def _swaps(s, c):
    return [(p, x) for p in s.laid() for x in s.hand[GUARDS]]


def _swap(s, c, target):
    """Another card in a cell. The heat stays; it counts as laid now."""
    place, x = target
    cell = s.cells[place]
    old, cell.card, cell.laid, cell.moved = cell.card, x, s.turn, s.turn
    s.from_hand(x)
    s.hand[GUARDS].append(old)
    s.tell("swap", place=place, card=x, was=old)


post("budget", "The Midnight Budget", "core/black-budget-requisition",
     "At the start of your turn, gain 1 money for each laid card.", cost=2, _turn=lambda s, c: s.gain(GUARDS, len(s.laid())))
post("archivist", "The Night-Shift Archivist", "core/night-shift-archivist",
     "Once a turn, for 1 action: trade a laid card for one in your hand. The heat stays.", cost=1,
     _use=_swap, _use_acts=1, _targets=_swaps)
post("theatre", "The Observation Theatre", "core/observation-theatre",
     "When the thieves open a lie, draw 2 cards.", cost=1, _lie=lambda s, c, x, heat: s.draw(GUARDS, 2))
post("anchor", "The Reality Anchors", "core/reality-anchor-array",
     "Nobody walks on through a closed door: shots and alarms hold like walls.", cost=3, _anchors=True)
post("intake", "The Intake Wing", "core/red-team-the-veil",
     "The first card you lay each turn takes no action.", cost=2, _free_lay=_first_lay_free)
post("auditor", "The Auditor", "core/o5-auditor",
     "When the thieves break in, gain 1 money.", cost=1, _run=lambda s, c, p: s.gain(GUARDS, 1))
post("janitor", "The Janitor Who Knows Too Much", "core/janitor-who-knows-too-much",
     "When the thieves turn back, draw a card and gain 2 money.", cost=1,
     _back=lambda s, c, p: (s.draw(GUARDS, 1), s.gain(GUARDS, 2)))
post("annex", "The Keter Annex", "core/keter-annex",
     "At the start of your turn, 1 heat on every laid card that has some.", cost=3,
     _turn=lambda s, c: [s.heat(p, 1) for p in s.laid() if s.cells[p].heat > 0])
post("ward", "The Aftercare Ward", "eth/eth-aftercare-ward-anomaly",
     "A card you lay comes in with 1 heat for each monster the thieves have stolen.", cost=2,
     _laid=lambda s, c, p: s.heat(p, len(s.won[THIEVES])))


# ------------------------------------------------------------------ orders: once
def _drill(s, c, p):
    s.heat(p, 3)


def _lockdown(s, c, p):
    for d in s.cells[p].doors:
        if d not in s.shut:
            s.shut.add(d)
            s.tell("close", place=p, card=d)


def _pairs(s, c):
    full = s.laid()
    return [(a, b) for a in full for b in full if a < b]


def _rotate(s, c, target):
    a, b = (s.cells[p] for p in target)
    a.card, b.card, a.laid, b.laid = b.card, a.card, b.laid, a.laid
    a.moved = b.moved = s.turn
    s.tell("rotate", a=target[0], b=target[1])


def _relocate(s, c, p):
    heat = s.cells[p].heat
    x = s.empty(p)
    s.hand[GUARDS].append(x)
    s.tell("takeback", place=p, card=x)
    s.gain(GUARDS, 2 * heat + 2)


def _broadcast(s, c):
    s.burn(1 + min(2, s.flags.get("runs", 0)), "card")


def _rescues(s, c):
    return [(x, p) for x in s.won[THIEVES] for p in range(1, CELLS + 1) if s.cells[p].card < 0]


def _rescue(s, c, target):
    x, p = target
    s.won[THIEVES].remove(x)
    s.score[THIEVES] -= s.plus.pop(x)
    cell = s.cells[p]
    cell.card, cell.laid, cell.moved = x, s.turn, -1
    s.seen.add(x)
    s.tell("rescue", place=p, card=x)
    s.heat(p, 2)


def _wells(s, c):
    s.ask(GUARDS, "find", c, sorted(s.deck[GUARDS][-6:]))


def _well(s, c, kind, x, options):
    s.deck[GUARDS].remove(x)
    s.hand[GUARDS].append(x)
    s.tell("fetch", side=GUARDS, card=x)
    s.shuffle(s.deck[GUARDS])


def _overtime(s, c):
    s.flags["fewer"] = s.flags.get("fewer", 0) + 3


def _cover(s, c):
    s.seen.update(s.hand[GUARDS])
    s.tell("show", cards=list(s.hand[GUARDS]))
    s.gain(GUARDS, 6)


def _bonfire(s, c):
    n = len(s.hand[GUARDS])
    for x in s.hand[GUARDS]:
        s.seen.discard(x)
        s.discard(x)
    s.hand[GUARDS] = []
    s.draw(GUARDS, n)


order("drill", "The Breach Drill", "core/controlled-breach-drill", "Put 3 heat on a laid card.", cost=2,
      _targets=lambda s, c: s.laid(), _play=_drill)
order("lockdown", "Emergency Lockdown", "core/emergency-lockdown", "Close every door of one place, free.", cost=1,
      _targets=lambda s, c: [p for p in range(len(s.cells)) if any(d not in s.shut for d in s.cells[p].doors)],
      _play=_lockdown)
order("rotation", "Rotation Drill", "core/cross-test-proposal", "Two laid cards change cells. The heat stays where it is.",
      _targets=_pairs, _play=_rotate)
order("relocation", "Witness Relocation", "core/witness-relocation",
      "Take a laid card back to your hand. Gain 2 money, and 2 more for each heat on it.",
      _targets=lambda s, c: s.laid(), _play=_relocate)
order("broadcast", "The Amnestic Broadcast", "core/class-a-amnestic-broadcast",
      "Burn 1 of the thieves' cards, and 1 more for each break-in last turn, up to 3.", cost=2, _play=_broadcast)
order("directive", "The Midnight Directive", "core/o5-midnight-directive", "You have 3 more actions next turn.", cost=2, _play=_overtime)
order("bonfire", "Paperwork Bonfire", "core/paperwork-bonfire", "Throw away your hand and draw as many cards.",
      _if=lambda s, c: len(s.hand[GUARDS]) > 1, _play=_bonfire)
order("coverstory", "The Cover Story", "core/false-flag-cover-story", "Show the thieves your hand and gain 6 money.",
      _play=_cover)
order("deepwell", "The Deepwell Archive", "core/deepwell-archive", "Look at the top 6 cards of your deck and take one.", cost=1,
      _play=_wells, _answer=_well)
order("rewrite", "The Rewritten Report", "core/incident-report-rewrite",
      "Take a stolen monster back, with its points. It goes face up into an empty cell with 2 heat.", cost=2,
      _targets=_rescues, _play=_rescue)


# ------------------------------------------------------------------ traps: only good as lies
def _folder(s, c, place, heat):
    if any(s.cards[x].kind == "crew" for x in s.table[THIEVES]):
        _taken(s, c)


def _box(s, c, place, heat):
    if heat and s.laid():
        s.ask(GUARDS, "heat", c, [(p, heat) for p in s.laid()])


def _boxed(s, c, kind, x, options):
    s.heat(*x)


def _ghost(s, c, place, heat):
    s.gone[GUARDS].remove(c)
    s.hand[GUARDS].append(c)
    s.seen.add(c)
    s.tell("fetch", side=GUARDS, card=c)


trap("answerbox", "The Answer Box", "szb/szb-answer-box-anomaly", "A lie. It burns 2 cards more.",
     _sting=lambda s, c, n: n + 2)
trap("folder", "The Blank Folder", "mnr/mnr-the-blank-folder", "A lie. It also arrests one of the crew.",
     _lied=_folder, _answer=_arrested)
trap("curfew", "The Quiet Recital", "szb/szb-quiet-recital-anomaly", "A lie. It also ends the thieves' turn.",
     _lied=lambda s, c, p, h: setattr(s, "acts", 0))
trap("box", "Lure It Into a Box", "core/lure-it-into-a-box", "A lie. Its heat then goes to another laid card.",
     _lied=_box, _answer=_boxed)
trap("portrait", "The Negative Portrait", "acw/acw-negative-portrait-anomaly",
     "A lie. When the thieves only look at it, 1 of their cards burns for each heat on it.",
     _looked=lambda s, c, p: s.burn(s.cells[p].heat, "card"))
trap("ghost", "The Carbon-Copy Ghost", "szb/szb-carbon-copy-ghost-anomaly", "A lie. It comes back to your hand.",
     _lied=_ghost)


# ------------------------------------------------------------------ who runs the site
def _first_close(s, c, d, p):
    return -2 if "closed" not in s.once else 0


def _swept(s, c, place, x):
    s.gain(GUARDS, 2)
    s.draw(GUARDS, 1)


VELA = boss("vela", "Warden Vela Cross", "kbo/kbo-hero-warden-vela-cross",
            "The first door you close each turn costs 2 less.", _price=_first_close)
VALE = boss("vale", "Director Ana Vale", "acw/acw-hero-director-ana-vale",
            "When the thieves open a lie, gain 2 money. When they only look at one, draw a card.",
            _lie=lambda s, c, x, heat: s.gain(GUARDS, 2), _look=lambda s, c, x: s.draw(GUARDS) if s.cards[x].kind != MONSTER else None)
REM = boss("rem", "Captain Nora Rem", "oar/oar-hero-captain-nora-rem",
           "When the thieves break in, every other laid card gets 1 heat.",
           _run=lambda s, c, p: [s.heat(q, 1) for q in s.laid() if q != p])
SALT = boss("salt", "Chairwoman Inez Salt", "eth/eth-hero-chairwoman-inez-salt",
            "When a monster is stolen, gain 2 money and draw a card.", _steal=_swept)
