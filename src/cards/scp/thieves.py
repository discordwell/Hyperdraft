"""The thieves' cards of SCP: the crew who break doors, their gear and their jobs, each with a use no other has.

The rules they are played by are in ``src/engine/scp_core.py``. ``s`` is the match, ``c`` the card itself.
"""
from __future__ import annotations

from src.engine.scp_core import (ALARM, BAIL, BOSS, CELLS, CREW, GEAR, GUARDS, JOB, MONSTER, OFFICE, SHOT, THIEVES, WALL,
                                 Card, book)


def _of(kind: str):
    def make(key: str, name: str, art: str, text: str = "", **more) -> Card:
        on = {k[1:]: more.pop(k) for k in list(more) if k.startswith("_")}
        return book(Card(key, name, THIEVES, kind, text, art, on=on, **more))
    return make


crew, gear, job, boss = (_of(k) for k in (CREW, GEAR, JOB, BOSS))


# ------------------------------------------------------------------ the crew: each breaks some kind of door
def _peeks_behind(s, c, d):
    if s.run is not None and s.run.place != OFFICE:
        s.look(s.run.place)


crew("sato", "Chief Sato", "kbo/kbo-hero-chief-sato-lastdoor", "", cost=2, breaks=(WALL,), power=3)
crew("venn", "Captain Crowbar Venn", "goi/goi-hero-captain-crowbar-venn",
     "The walls he breaks are wrecked.", cost=3, breaks=(WALL,), power=1,
     _did_break=lambda s, c, d: s.wreck(d) if s.cards[d].key != "front" else None)
crew("cross", "Marshal Rane Cross", "goi/goi-hero-marshal-rane-cross", "", cost=2, breaks=(SHOT,), power=4)
crew("king", "The Volunteer King", "eth/eth-hero-d-0001-volunteer-king",
     "Can take a shot for the others: nobody burns, and he is gone.", cost=0, breaks=(), power=0,
     _way=lambda s, c, d, p: s.cards[d].door == SHOT, _go=lambda s, c, d: (s.lose_from_table(c), s.passed(d, False)))
crew("noname", "Agent No-Name", "acw/acw-hero-agent-no-name", "", cost=1, breaks=(ALARM,), power=3)
crew("lucid", "Agent Lucid Marr", "oar/oar-hero-agent-lucid-marr",
     "Every door she breaks lets her see what is in the cell.", cost=2, breaks=(SHOT, ALARM), power=2, _did_break=_peeks_behind)
crew("defector", "The Defector in Blue", "goi/goi-hero-the-defector-in-blue", "Breaks every kind of door.", cost=3,
     breaks=(WALL, SHOT, ALARM), power=1)
crew("helix", "Rook Team Helix", "kbo/kbo-hero-rook-team-helix",
     "3 stronger against every closed door after the first in a break-in.", cost=2, breaks=(WALL, SHOT), power=1,
     _power=lambda s, c, d, p: 3 if s.run is not None and s.run.met > 1 else 0)


# ------------------------------------------------------------------ gear: it stays
def _hits_lie(n):
    return lambda s, c, x, heat: s.draw(THIEVES, n)


def _spend_lock(s, c, d):
    s.lose_from_table(c)
    s.passed(d, False)


def _light_under_the_door(s, c, d, first):
    if s.run is not None and s.run.at >= len(s.run.path):
        _peeks_behind(s, c, d)


def _sell(s, c, x):
    s.hand[THIEVES].remove(x)
    s.discard(x)
    s.tell("drop", side=THIEVES, card=x)
    s.gain(THIEVES, 3)


gear("halokey", "The Halo Key", "szb/szb-halo-key-anomaly",
     "When you break the last door of a cell, you see what is behind it.", cost=2, _broken=_light_under_the_door)
gear("borrowedlock", "The Borrowed Lock", "szb/szb-borrowed-lock-anomaly", "Throw it away to walk past one closed door.",
     cost=1, _way=lambda s, c, d, p: True, _go=_spend_lock)
gear("motorcade", "The Quiet Motorcade", "szb/szb-quiet-motorcade-anomaly",
     "The first time you turn back each turn, gain 3 money. A second one adds nothing.", cost=1,
     _back=lambda s, c, p: (s.once.add("motorcade"), s.gain(THIEVES, 3)) if "motorcade" not in s.once else None)
gear("safehouse", "The Crowded Safehouse", "goi/goi-crowded-safehouse-anomaly",
     "Lies burn 1 card less. You may keep 2 cards more.", cost=2, _stake=lambda s, c: -1, _limit=lambda s, c: 2)
gear("redstring", "The Red-String Office", "szb/szb-red-string-office-anomaly", "When you open a lie, draw 2 cards.", cost=1,
     _lie=_hits_lie(2))
gear("briefcase", "The Broken Auction", "goi/goi-broken-auction-anomaly", "Once a turn: throw away a card and gain 3 money.", cost=2,
     _use=_sell, _targets=lambda s, c: s.hand[THIEVES][:])
gear("van", "The Getaway Tunnel", "core/friendly-fire-evacuation",
     "Every break-in starts with 2 money that can only pay for its doors.", cost=2,
     _run=lambda s, c, p: setattr(s.run, "purse", s.run.purse + 2) if s.run else None)
gear("chapel", "The Debt Chapel", "eth/eth-debt-chapel-anomaly", "When cards of yours burn, gain 1 money for each.", cost=1,
     _burnt=lambda s, c, n: s.gain(THIEVES, n))
gear("benefactor", "The Hostile Benefactor", "goi/goi-hostile-benefactor-anomaly",
     f"A lie takes your money first: {BAIL} for each card it would burn.", cost=1, _bail=True)


# ------------------------------------------------------------------ jobs: once
def _dark(s, c, p):
    s.break_in(p)
    if s.run is not None:
        s.run.dark = True


def _sideways(s, c, target):
    p, i = target
    s.break_in(p)
    if s.run is not None:
        s.run.path.pop(-1 - i)


def _runs(s, c):
    return [p for p in range(len(s.cells)) if s.run_refusal(p) is None]


def _doors(s, c):
    """(place, door), the doors counted from the inside."""
    return [(p, i) for p in _runs(s, c) for i in range(len(s.cells[p].doors))]


def _called(s, c, p):
    s.break_in(p)
    if s.run is not None:
        s.run.called = True


def _for_hire(s):
    return sorted(x for x in s.deck[THIEVES] if s.cards[x].kind == CREW and s.cards[x].cost <= s.money[THIEVES])


def _hires(s, c):
    s.ask(THIEVES, "find", c, _for_hire(s))


def _joins(s, c, kind, x, options):
    s.deck[THIEVES].remove(x)
    s.money[THIEVES] -= s.cards[x].cost
    s.table[THIEVES].append(x)
    s.tell("play", side=THIEVES, card=x, target=None)
    s.shuffle(s.deck[THIEVES])


def _cool(s, c, p):
    n = s.cells[p].heat
    s.heat(p, -n)
    s.gain(THIEVES, n)


def _survey(s, c, p):
    s.look(p)
    for d in s.cells[p].doors:
        s.seen.add(d)


def _robbed(s, c):
    s.gain(GUARDS, -4)


def _injure(s, c, x):
    s.burn_this(x)
    s.gain(THIEVES, 4)


def _whole_hand(s, c):
    n = len(s.hand[THIEVES])
    s.burn(n, "ritual")
    s.draw(THIEVES, n)


def _files(s, c):
    s.ask(THIEVES, "find", c, sorted(s.deck[THIEVES][-5:]))


def _filed(s, c, kind, x, options):
    s.deck[THIEVES].remove(x)
    s.hand[THIEVES].append(x)
    s.tell("fetch", side=THIEVES, card=x)
    if len(options) > 4:
        s.ask(THIEVES, "find", c, [y for y in options if y != x])
    else:
        s.shuffle(s.deck[THIEVES])


def _unseen(s, c):
    return [p for p in s.laid() if s.cells[p].card not in s.seen]


def _press(s, c, p):
    if s.money[GUARDS] < 4:
        s.tell("poor", place=p, n=4)  # why nobody asks them
        s.look(p)
    else:
        s.ask(GUARDS, "press", c, [(0, p), (1, p)])


def _pressed(s, c, kind, x, options):
    if x[0]:
        s.gain(GUARDS, -4)
        s.gain(THIEVES, 4)
    else:
        s.look(x[1])


job("sprint", "Archive Sprint", "core/archive-sprint", "Look at the top 5 cards of your deck and take 2.", cost=0,
    _if=lambda s, c: len(s.deck[THIEVES]) >= 5, _play=_files, _answer=_filed)
job("press", "The Press Conference", "szb/szb-press-conference-anomaly",
    "Point at a laid card. The guards show it to you, or pay you 4 money.", cost=0,
    _targets=_unseen, _play=_press, _answer=_pressed)
job("blackout", "The Broken Curfew", "szb/szb-broken-curfew-anomaly",
    "Break in. The guards can close no more doors this time.", cost=2, _targets=_runs, _play=_dark)
job("sideways", "The Door That Opens Sideways", "core/door-that-opens-sideways",
    "Break in past one door of your choice.", cost=1, _targets=_doors, _play=_sideways)
job("oracle", "The Counterfeit Oracle", "goi/goi-counterfeit-oracle-anomaly",
    "Break into a cell. If it holds a lie, nothing burns and its heat is yours as money.", cost=0,
    _targets=lambda s, c: s.laid(), _play=_called)
job("photograph", "The Leaked Photograph", "goi/goi-public-leak-cell-anomaly",
    "Look at a cell: what is in it and every door before it.", cost=0,
    _targets=_unseen, _play=_survey)
job("embassy", "The Anomalous Embassy", "goi/goi-anomalous-embassy-anomaly",
    "One of the crew comes straight from your deck to the table. You pay for them.", cost=0,
    _if=lambda s, c: bool(_for_hire(s)), _play=_hires, _answer=_joins)
job("coldtrail", "The Cold Trail", "mnr/mnr-cold-trail-reopened",
    "Take all the heat off a laid card. Gain 1 money for each.", cost=1,
    _targets=lambda s, c: [p for p in s.laid() if s.cells[p].heat], _play=_cool)
job("fire", "The Burning Elevator", "kbo/kbo-burning-elevator-anomaly", "Wreck a door, open or closed.", cost=1,
    # by its place and not its number: in a deal of what the thieves cannot see another door stands there
    _targets=lambda s, c: [(p, i) for p in range(len(s.cells)) for i, d in enumerate(s.cells[p].doors)
                           if s.cards[d].key != "front"],
    _play=lambda s, c, t: s.wreck(s.cells[t[0]].doors[t[1]]))
job("riot", "The Witness Riot", "goi/goi-witness-riot-anomaly", "The guards lose 4 money.", cost=1, _play=_robbed)
job("picket", "The Parahuman Picket", "goi/goi-parahuman-picket-anomaly",
    "The guards have 1 action less next turn. Draw a card.", cost=1,
    _play=lambda s, c: (s.flags.__setitem__("fewer", s.flags.get("fewer", 0) - 1), s.draw(THIEVES, 1)))
job("stampede", "The Civic Panic", "szb/szb-civic-panic-anomaly",
    "This turn, the first break-in into each place takes no action.", cost=3, _play=lambda s, c: s.once.add("free runs"))
job("bell", "The Volunteer Bell", "eth/eth-volunteer-bell-anomaly",
    "Draw 3 cards. If it burns instead, draw 2 when the burning is over.", cost=1, _play=lambda s, c: s.draw(THIEVES, 3),
    _burned=lambda s, c: s.draw(THIEVES, 2))
job("injury", "The Moral Injury", "eth/eth-moral-injury-anomaly",
    "Burn a card of your choice and gain 4 money. If it burns itself, gain 4.", cost=0,
    _targets=lambda s, c: [x for x in s.hand[THIEVES] if x != c], _play=_injure, _burned=lambda s, c: s.gain(THIEVES, 4))


def _again(s, c):
    if c in s.gone[THIEVES]:
        s.gone[THIEVES].remove(c)
        s.hand[THIEVES].append(c)
        s.tell("fetch", side=THIEVES, card=c)


def _shepherd(s, c):
    s.ask(THIEVES, "back", c, [("stop", 0)] + [(x, 2) for x in s.gone[THIEVES] if x != c])


def _shepherd_picks(s, c, kind, x, options):
    card, left = x
    if card == "stop":
        return
    s.gone[THIEVES].remove(card)
    s.hand[THIEVES].append(card)
    s.tell("fetch", side=THIEVES, card=card)
    rest = [(y, left - 1) for y in s.gone[THIEVES] if y != c]
    if left > 1 and rest:
        s.ask(THIEVES, "back", c, [("stop", 0)] + rest)


job("god", "The Twelve-Minute God", "kbo/kbo-twelve-minute-god-anomaly",
    "Burn your whole hand, then draw as many cards. If it burns, it comes back to your hand when the burning is over.", cost=1,
    _if=lambda s, c: len(s.hand[THIEVES]) > 1, _play=_whole_hand, _burned=_again)
job("shepherd", "The Last Shepherd", "kbo/kbo-last-shepherd-anomaly",
    "Take up to 2 cards back from your discard pile.", cost=1, _if=lambda s, c: bool(s.gone[THIEVES]),
    _play=_shepherd, _answer=_shepherd_picks)


# ------------------------------------------------------------------ who leads them
RITE = 2  # cards Sister Redline burns to walk through a door


def _bleeds(s, c, d, p):
    return c not in s.once and len(s.hand[THIEVES]) >= RITE


def _bleed(s, c, d):
    s.once.add(c)
    s.burn(RITE, "ritual")
    if s.over is None and s.run is not None:
        s.passed(d, False)


def _paid(s, c, place, x):
    s.gain(THIEVES, 3)


GRAVES = boss("graves", "Felicity Graves", "goi/goi-hero-agent-felicity-graves",
              "When you steal a monster, gain 3 money.", _steal=_paid)
REDLINE = boss("redline", "Sister Redline", "eth/eth-hero-sister-redline",
               f"Once a turn you may burn {RITE} of your cards to walk through a closed door.", _way=_bleeds, _go=_bleed)
KANE = boss("kane", "Captain Ferro Kane", "kbo/kbo-hero-captain-ferro-kane",
            "The first door you break each turn is wrecked.",
            _broken=lambda s, c, d, first: s.wreck(d) if first and s.cards[d].key != "front" else None)
ILYA = boss("ilya", "Serpent-Speaker Ilya", "goi/goi-hero-serpent-speaker-ilya",
            "Once a turn, for 1 money, look at a laid card.", _use=lambda s, c, p: s.look(p), _use_cost=1,
            _targets=_unseen)
