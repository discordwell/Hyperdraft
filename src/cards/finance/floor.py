"""The cards of Finance as it is served, for ``src/engine/finance_core.py``: Wall Street's own animals.

Each card is one record: its numbers, its words, and what it does at the moments it names. The words are what the
function does, checked card by card in ``tests/finance/test_cards.py``.
"""
from __future__ import annotations

from typing import Callable, Optional

from src.engine.finance_core import (
    CARDS, DEFAULTS, FAST, FIXTURE, FLOOR_MOST, GEAR, HIDDEN, INSURED, LEAVE, ONE_DAY, ORDER, SLIPS, TRADER, TRAMPLES, Ask, Card, Floor, Piece,
    ready_again,
)

BULL, BEAR, CAT, VULTURE, HARE, POOL = "bull", "bear", "cat", "vulture", "hare", "pool"
_nobody: list = [()]


# ---------------------------------------------------------------- what cards aim at

def _aim(whose: str, ok: Optional[Callable] = None) -> Callable:
    """The Traders of "mine", "theirs" or "any" side that pass ``ok(floor, trader)``."""
    def targets(f: Floor, seat: int) -> list[tuple[str, ...]]:
        sides = {"mine": (seat,), "theirs": (1 - seat,), "any": (1 - seat, seat)}[whose]
        return [(p.id,) for i in sides for p in f.seats[i].floor if ok is None or ok(f, p)]
    return targets


def _two_of_mine(f: Floor, seat: int, first: Callable = lambda p: True) -> list[tuple[str, ...]]:
    row = f.seats[seat].floor
    return [(a.id, b.id) for a in row if first(a) for b in row if b is not a]


def _at(f: Floor, aims: tuple) -> Optional[Piece]:
    return f.find(aims[0]) if aims else None


def _foe(me: Piece) -> int:
    return 1 - me.seat


def _owes(f: Floor, seat: int) -> bool:
    return any(p.debt for p in f.seats[seat].floor)


def _trader(name: str, cost: int, attack: int, health: int, credit: int, text: str = "", house: str = "",
            words: tuple = (), **more) -> Card:
    return Card(name, TRADER, cost, attack, health, credit, text, house, frozenset(words), **more)


def _order(name: str, cost: int, text: str, play: Callable, house: str = "", **more) -> Card:
    return Card(name, ORDER, cost, text=text, house=house, play=play, **more)


def _hidden(name: str, cost: int, text: str, springs: str, spring: Callable, house: str = POOL, **more) -> Card:
    return Card(name, HIDDEN, cost, text=text, house=house, springs=springs, spring=spring, **more)


def _fixture(name: str, cost: int, text: str, house: str = "", **more) -> Card:
    return Card(name, FIXTURE, cost, text=text, house=house, **more)


def _gear(name: str, cost: int, attack: int, health: int, credit: int, text: str, house: str = "", words: tuple = (),
          **more) -> Card:
    """Worn by the Trader it is played on, which has its numbers and keywords as its own."""
    more.setdefault("aim", _aim("mine"))
    return Card(name, GEAR, cost, attack, health, credit, text, house, frozenset(words), **more)


def _draws(n: int = 1) -> Callable:
    return lambda f, me, aims=(): f.draw(me.seat, n)


def _destroy(f: Floor, me: Piece, aims: tuple) -> None:
    f.kill(f.find(aims[0]))


# ---------------------------------------------------------------- anyone's

_trader("Day Trader", 1, 1, 2, 1)


def _prickly(f, me, other):
    f.hurt(other, 2, me.id)


_trader("Hedgehog", 2, 1, 4, 1, "Whoever fights it takes 2 more damage.", fights=_prickly)
_trader("Night Owl", 3, 2, 3, 2, "When it comes, draw a card.", play=_draws(),
        across="When it comes, they draw a card.")



def _groundhog(f, me, aims):
    if aims != LEAVE:
        f.tape[f.day + 1] = f.tape[f.day]
        f.tell("tape", day=f.day + 2, rate=f.tape[f.day])


def _tomorrow(f, seat):
    """The Rates as the weather cards show them, before a Dove or the like makes them another for one side."""
    return f"Rate {f.tape[f.day]} tomorrow", f"leave the Rate at {f.tape[f.day + 1]}"


_trader("Groundhog", 2, 2, 2, 1, "When it comes, you may make tomorrow's Rate the same as today's.", play=_groundhog,
        aim=lambda f, seat: [(), LEAVE] if f.tape[f.day + 1] != f.tape[f.day] else _nobody, ways=_tomorrow,
        across="When it comes, they may make tomorrow's Rate the same as today's.")

_order("Foreclose", 1, "Destroy a Trader with 3 or more Debt.", _destroy, aim=_aim("any", lambda f, p: p.debt >= 3),
        across="They destroy a Trader with 3 or more Debt.")


def _short_sale(f, me, aims):
    p = _at(f, aims)
    f.hurt(p, 4 if p.debt else 2)


_order("Short Sale", 1, "2 damage to a Trader; 4 if it has Debt.", _short_sale, aim=_aim("any"))
_order("Forced Sale", 3, "Destroy a Trader.", _destroy, aim=_aim("any"),
        across="They destroy a Trader.")


_gear("Umbrella", 1, 0, 1, 0, "", words=(INSURED,), aim=_aim("mine", lambda f, p: not p.has(INSURED)))


def _audit_aim(f, seat):
    return [(p.id,) for i in (1 - seat, seat) for p in f.seats[i].fixtures] + [(p.id,) for p in f.seats[1 - seat].hidden]


def _audit(f, me, aims):
    p = f.find(aims[0])
    if p is not None:
        f.leave(p, "discard")
    else:
        them = f.seats[_foe(me)]
        h = next(h for h in them.hidden if h.id == aims[0])
        them.hidden.remove(h)
        them.discard.append((h.id, h.card))
        f.tell("leave", id=h.id, to="discard", debt=0, card=h.card.name)
    f.draw(me.seat)


_order("Audit", 1, "Destroy a fixture or a face-down order. Draw a card.", _audit, aim=_audit_aim,
        across="They destroy a fixture or a face-down order. They draw a card.")


def _crash(f, me, aims):
    for p in f.traders():
        f.hurt(p, 3)


_order("Crash", 4, "3 damage to every Trader.", _crash)

# ---------------------------------------------------------------- Bull Run: borrow everything

_trader("Bull Calf", 2, 1, 3, 2, "Each Debt on it is +1 Health too.", BULL, (TRAMPLES,),
        aura=lambda f, me, p: (0, me.debt) if p is me else (0, 0))


def _calf_aura(f, me, p):
    return (1, 2) if p.debt and p.seat == me.seat and p is not me else (0, 0)


_trader("Golden Calf", 3, 2, 4, 1, "Your other Traders with Debt have +1/+2.", BULL, aura=_calf_aura,
        across="Their other Traders with Debt have +1/+2.")
_trader("Dove", 2, 2, 3, 1, "Your Rate is 1 lower.", BULL, rate=lambda f, me, seat: -1 if seat == me.seat else 0,
        across="Their Rate is 1 lower.")


def _stag(f, me, trader, n):
    if trader.seat == me.seat and f.active == me.seat and me.mark != f.turn:
        me.mark = f.turn
        f.draw(me.seat)


_trader("Stag", 3, 3, 3, 2, "The first time you borrow each turn, draw a card.", BULL, borrowed=_stag,
        across="The first time they borrow each turn, they draw a card.")


def _charge(f, me):
    for p in f.seats[me.seat].floor:
        if p is not me and p.debt and p.id in f.sent:
            f.for_now(p, 2)


_trader("Charging Bull", 4, 5, 5, 3, "When it attacks, the Traders with Debt beside it get +2 Attack this turn.", BULL,
        attacks=_charge)
_trader("Unicorn", 5, 2, 6, 8, "", BULL)


def _moon(f, me, aims):
    p = _at(f, aims)
    f.indebt(p, p.debt, cash=True)


_order("To the Moon", 2, "Double the Debt on a Trader of yours. You get the Cash.", _moon, BULL,
       aim=_aim("mine", lambda f, p: p.debt > 0),
        across="They double the Debt on a Trader of theirs. They get the Cash.")


_gear("Rocket Boots", 2, 0, 0, 3, "", BULL, (FAST,))
_gear("Golden Parachute", 2, 1, 1, 1, "When its wearer dies, you do not pay its Debt and you draw 2 cards.", BULL, (DEFAULTS,),
      dies=lambda f, me, debt: f.draw(me.seat, 2),
        across="When its wearer dies, they do not pay its Debt and they draw 2 cards.")


def _bailout(f, me, aims):
    for p in f.seats[me.seat].floor:
        f.clear(p)


_order("Bailout", 2, "Wipe out all your Debt.", _bailout, BULL, aim=lambda f, seat: _nobody if _owes(f, seat) else [],
        across="They wipe out all their Debt.")


TOO_BIG = 8
_fixture("Too Big to Fail", 2, f"While you have {TOO_BIG} Debt or more, your Rate is 0 and none of it falls due.", BULL, single=True,
         bails=lambda f, me, debt: debt >= TOO_BIG,
         rate=lambda f, me, seat: -99 if seat == me.seat and f.seats[seat].debt >= TOO_BIG else 0,
        across=f"While they have {TOO_BIG} Debt or more, their Rate is 0 and none of it falls due.")


def _buyout(f, me, aims):
    p = _at(f, aims)
    if f.take(p, me.seat):
        f.indebt(p, p.card.cost)


_order("Buyout", 4, "Take one of their Traders. It gets Debt equal to its cost.", _buyout, BULL,
       aim=lambda f, seat: _aim("theirs")(f, seat) if len(f.seats[seat].floor) < FLOOR_MOST else [],
        across="They take one of your Traders. It gets Debt equal to its cost.")


def _merger(f, me, aims):
    a, b = f.find(aims[0]), f.find(aims[1])
    f.seats[b.seat].floor.remove(b)
    f.tell("leave", id=b.id, to="discard", debt=0, into=a.id)
    if not b.id.startswith("t"):
        f.seats[b.owner].discard.append((b.id, b.card))
    a.attack += b.attack
    a.health += b.health
    a.damage += b.damage
    a.debt += b.debt
    a.fresh += b.fresh
    a.credit += b.credit
    a.words = a.words | b.words
    a.gear += b.gear
    f.tell("grow", id=a.id, attack=b.attack, health=b.health)


_order("Merger", 1, "Two Traders of yours become one: the first, with the numbers and Debt of both.", _merger, BULL,
       aim=_two_of_mine,
        across="Two Traders of theirs become one: the first, with the numbers and Debt of both.")

# ---------------------------------------------------------------- Bear Raid: make their Debt hurt

_trader("Bear Cub", 1, 1, 3, 0, "+2 Attack while one of theirs has Debt.", BEAR,
        aura=lambda f, me, p: (2, 0) if p is me and _owes(f, _foe(me)) else (0, 0),
        across="+2 Attack while one of yours has Debt.")


def _weasel(f, me, aims):
    if aims:
        me.link = aims[0]
        f.tell("link", id=me.id, to=aims[0])


def _weasel_paid(f, me, dead, debt):
    if me.link == dead.id:
        me.link = None
        f.lose(dead.seat, 4, me.card.name, me.id)


_trader("Weasel", 2, 2, 3, 1, "When it comes, bet against one of theirs: when that one dies, they lose 4 Capital.", BEAR,
        play=_weasel, any_dies=_weasel_paid, aim=_aim("theirs"), may_miss=True,
        across="When it comes, they bet against one of yours: when that one dies, you lose 4 Capital.")


def _toxic(f, me, aims):
    f.indebt(_at(f, aims), 3)
    f.draw(me.seat)


_order("Toxic Loan", 1, "Put 3 Debt on one of their Traders. They get no Cash. Draw a card.", _toxic, BEAR,
       aim=_aim("theirs"),
        across="They put 3 Debt on one of your Traders. You get no Cash. They draw a card.")


def _hound(f, me, aims):
    if aims:
        p = _at(f, aims)
        f.hurt(p, 1 + p.debt, me.id)


_trader("Bloodhound", 3, 3, 3, 2, "When it comes, 1 damage to one of theirs, and 1 more for each Debt on it.", BEAR,
        play=_hound, aim=_aim("theirs"), may_miss=True,
        across="When it comes, 1 damage to one of yours, and 1 more for each Debt on it.")


def _margin_call(f, me, aims):
    for p in f.seats[_foe(me)].floor:
        f.hurt(p, p.debt)


_order("Margin Call", 1, "Each of their Traders takes 1 damage for each Debt on it.", _margin_call, BEAR,
       aim=lambda f, seat: _nobody if _owes(f, 1 - seat) else [],
        across="Each of your Traders takes 1 damage for each Debt on it.")


def _downgrade(f, me, aims):
    p = _at(f, aims)
    p.credit = 0
    f.grow(p, -3, 0)


_order("Downgrade", 1, "A Trader has 3 less Attack and no more Credit, for good.", _downgrade, BEAR, aim=_aim("theirs"))


def _compound(f, me):
    clean = [p for p in f.seats[_foe(me)].floor if not p.debt]
    if clean:
        f.indebt(max(clean, key=f.attack), 2)


_fixture("Compound Interest", 2, "When your turn starts, their strongest Trader without Debt gets 2 Debt and no Cash.", BEAR,
         turn_start=_compound,
        across="When their turn starts, your strongest Trader without Debt gets 2 Debt and no Cash.")
_fixture("Bear Market", 2, "Their Traders without Debt have 2 less Attack.", BEAR,
         aura=lambda f, me, p: (-2, 0) if p.seat != me.seat and not p.debt else (0, 0),
        across="Your Traders without Debt have 2 less Attack.")


def _grizzly(f, me, dead, debt):
    if dead.seat != me.seat:
        f.lose(dead.seat, 3, me.card.name, me.id)


_trader("Grizzly", 5, 5, 5, 3, "Whenever one of their Traders dies, they lose 3 Capital.", BEAR, any_dies=_grizzly,
        across="Whenever one of your Traders dies, you lose 3 Capital.")


def _swan(f, me, aims):
    for p in f.traders():
        if p.debt and p is not me:
            f.kill(p)


_trader("Black Swan", 5, 4, 4, 0, "When it comes, every Trader with Debt dies.", BEAR, play=_swan)


def _hike(f, me, aims):
    f.extra.append((2, f.turn + 2))
    f.tell("rate", n=2)


_order("Rate Hike", 0, "Until your next turn the Rate is 2 higher.", _hike, BEAR,
        across="Until their next turn the Rate is 2 higher.")

# ---------------------------------------------------------------- Old Money: owe nothing

_trader("Squirrel", 1, 1, 2, 0, "When your turn starts and you have no Debt, it gets +1/+1.", CAT,
        turn_start=lambda f, me: None if _owes(f, me.seat) else f.grow(me, 1, 1),
        across="When their turn starts and they have no Debt, it gets +1/+1.")


def _piggy_save(f, me):
    n = min(f.seats[me.seat].cash, 6 - me.mark)
    if n > 0:
        f.cash(me.seat, -n)
        me.mark += n
        f.tell("mark", id=me.id, n=me.mark)


def _piggy_break(f, me, aims):
    n = me.mark
    f.leave(me, "discard")
    f.grow(f.find(aims[0]), n, n)


_fixture("Piggy Bank", 1, "Cash you do not spend goes in, up to 6. Break it: a Trader of yours gets +1/+1 for each, for good.",
         CAT, turn_end=_piggy_save, use=_piggy_break, use_aim=lambda f, seat, me: _aim("mine")(f, seat) if me.mark else [],
        across="Cash they do not spend goes in, up to 6. They can break it: a Trader of theirs gets +1/+1 for each, for good.")
_trader("Cash Cow", 3, 2, 5, 1, "When your turn starts, you get 1 more Cash.", CAT,
        turn_start=lambda f, me: f.cash(me.seat, 1),
        across="When their turn starts, they get 1 more Cash.")
_trader("Golden Goose", 3, 1, 5, 1, "When your turn ends and you have no Debt, draw a card.", CAT,
        turn_end=lambda f, me: None if _owes(f, me.seat) else f.draw(me.seat),
        across="When their turn ends and they have no Debt, they draw a card.")
_trader("Fat Cat", 4, 4, 5, 0, "When your turn ends and you have no Debt, gain 3 Capital.", CAT,
        turn_end=lambda f, me: None if _owes(f, me.seat) else f.gain(me.seat, 3, me.id),
        across="When their turn ends and they have no Debt, they gain 3 Capital.")
_trader("Hawk", 4, 4, 3, 1, "The Rate is 1 higher.", CAT, (SLIPS,), rate=lambda f, me, seat: 1)
_trader("Landlord", 3, 2, 5, 1, "Their Rate is at least 1. What they pay on their Debt, you gain.", CAT,
        rate_least=lambda f, me, seat: int(seat != me.seat),
        paid=lambda f, me, seat, n: f.gain(me.seat, n, me.id) if seat != me.seat else None,
        across="Your Rate is at least 1. What you pay on your Debt, they gain.")
_fixture("Trust Fund", 2, "Your Traders without Debt have +1/+1.", CAT,
         aura=lambda f, me, p: (1, 1) if p.seat == me.seat and not p.debt else (0, 0),
        across="Their Traders without Debt have +1/+1.")


def _clean(f: Floor, seat: int) -> int:
    return sum(not p.debt for p in f.seats[seat].floor)


_order("Dividend", 2, "Draw a card for each Trader of yours without Debt, 3 at most.",
       lambda f, me, aims: f.draw(me.seat, min(3, _clean(f, me.seat))), CAT,
       aim=lambda f, seat: _nobody if _clean(f, seat) else [],
        across="They draw a card for each Trader of theirs without Debt, 3 at most.")
_trader("Elephant", 7, 7, 8, 0, "Costs 1 less for each Trader of yours without Debt.", CAT, (TRAMPLES,),
        price=lambda f, seat: 7 - _clean(f, seat),
        across="Costs 1 less for each Trader of theirs without Debt.")


RENT = 1


def _rent(f, me, attacker):
    if attacker.seat != me.seat:
        f.lose(attacker.seat, RENT, me.card.name, me.id)
        f.gain(me.seat, RENT, me.id)


_fixture("Monopoly", 3, f"Whenever one of their Traders attacks, they pay you {RENT} Capital.", CAT, any_attacks=_rent,
        across=f"Whenever one of your Traders attacks, you pay them {RENT} Capital.")

# ---------------------------------------------------------------- Vulture Fund: your dead pay

BABY = _trader("Baby Roach", 0, 1, 1, 0, "", VULTURE)
LEMMING = _trader("Lemming", 0, 1, 1, 0, "", VULTURE)


def _roach(f, me, debt):
    f.make(BABY, me.seat)


_trader("Cockroach", 1, 1, 1, 0, "When it dies, a Baby Roach 1/1 takes its place.", VULTURE, dies=_roach)


def _lemmings(f, me, aims):
    for _ in range(3):
        f.make(LEMMING, me.seat)


_order("Lemmings", 2, "Three Lemmings 1/1 come to your floor.", _lemmings, VULTURE,
       aim=lambda f, seat: _nobody if len(f.seats[seat].floor) < FLOOR_MOST else [],
        across="Three Lemmings 1/1 come to their floor.")
_trader("Vulture", 3, 2, 3, 2, "Whenever another Trader dies, it gets +1/+1.", VULTURE,
        any_dies=lambda f, me, dead, debt: f.grow(me, 1, 1))


def _hyena(f, me, dead, debt):
    if dead.seat == me.seat:
        f.lose(_foe(me), 2, me.card.name, me.id)


_trader("Hyena", 3, 3, 3, 2, "Whenever another Trader of yours dies, they lose 2 Capital.", VULTURE, any_dies=_hyena,
        across="Whenever another Trader of theirs dies, you lose 2 Capital.")


def _magpie(f, me, aims):
    f.kill(f.find(aims[0]))
    f.settle()
    f.draw(me.seat, 1)


_trader("Magpie", 2, 2, 2, 1, "Once a turn: another Trader of yours dies and you draw a card.", VULTURE,
        use=_magpie, use_aim=lambda f, seat, me: [(p.id,) for p in f.seats[seat].floor if p is not me],
        across="Once a turn: another Trader of theirs dies and they draw a card.")
_trader("Zombie Company", 4, 3, 4, 6, "When it dies, they pay its Debt.", VULTURE, (DEFAULTS,),
        dies=lambda f, me, debt: f.lose(_foe(me), debt, me.card.name, me.id),
        across="When it dies, you pay its Debt.")


def _bounce_aim(f, seat):
    if len(f.seats[seat].floor) >= FLOOR_MOST:
        return []
    seen, out = set(), []
    for cid, card in f.seats[seat].discard:
        if card.kind == TRADER and card.name not in seen:
            seen.add(card.name)
            out.append((cid,))
    return out


def _bounce(f, me, aims):
    s = f.seats[me.seat]
    at = next(i for i, (c, _) in enumerate(s.discard) if c == aims[0])
    cid, card = s.discard.pop(at)
    p = f.make(card, me.seat, cid)
    p.words = p.words | {FAST, ONE_DAY}
    if card.play is not None and card.aim is None:
        card.play(f, p, ())


_order("Dead Cat Bounce", 2, "A dead Trader of yours comes back, Fast. It dies when your turn ends.", _bounce, VULTURE,
       aim=_bounce_aim,
        across="A dead Trader of theirs comes back, Fast. It dies when their turn ends.")


def _default(f, me, aims):
    p = _at(f, aims)
    n = f.clear(p)
    f.kill(p)
    f.settle()
    f.lose(_foe(me), n + 2, me.card.name)


_order("Default", 1, "A Trader of yours dies. They pay its Debt, and 2 more.", _default, VULTURE, aim=_aim("mine"),
        across="A Trader of theirs dies. You pay its Debt, and 2 more.")


def _estate(f, me, dead, debt):
    if dead.seat == me.seat and me.mark != f.turn:
        me.mark = f.turn
        f.draw(me.seat)


_fixture("Estate Sale", 2, "The first time each turn that a Trader of yours dies, draw a card.", VULTURE, any_dies=_estate,
        across="The first time each turn that a Trader of theirs dies, they draw a card.")


def _phoenix(f, me, debt):
    s = f.seats[me.owner]
    at = next((i for i, (c, _) in enumerate(s.discard) if c == me.id), None)
    if at is not None:
        s.hand.append(s.discard.pop(at))
        f.tell("draw", seat=me.owner)


_trader("Phoenix", 5, 4, 3, 3, "When it dies it goes back to your hand.", VULTURE, (FAST,), dies=_phoenix,
        across="When it dies it goes back to their hand.")


def _chapter(f, me, aims):
    p = _at(f, aims)
    s = f.seats[p.seat]
    f.clear(p)
    f.leave(p, "nowhere")
    q = f.make(p.card, p.seat, p.id, p.owner)
    if q.card.play is not None and q.card.aim is None:
        q.card.play(f, q, ())
    f.draw(me.seat)


_order("Chapter Eleven", 2, "A Trader of yours starts over, as if it just came. Its Debt is gone. Draw a card.", _chapter,
       VULTURE, aim=_aim("mine"),
        across="A Trader of theirs starts over, as if it just came. Its Debt is gone. They draw a card.")

# ---------------------------------------------------------------- Quick Money: one fast attacker

_trader("Hare", 1, 2, 2, 0, "", HARE, (FAST,))
_trader("Hummingbird", 2, 2, 1, 1, "When it takes Capital, you get 1 Cash.", HARE, (SLIPS,), hits=lambda f, me, n: f.cash(me.seat, 1),
        across="When it takes Capital, they get 1 Cash.")


def _fox(f, me, seat, card):
    if seat == me.seat:
        f.for_now(me, 2)


_trader("Fox", 2, 2, 3, 1, "Whenever you play an order, it gets +2 Attack this turn.", HARE, ordered=_fox,
        across="Whenever they play an order, it gets +2 Attack this turn.")


def _wolf(f, me):
    if len(f.sent) == 1:
        f.for_now(me, 3)


_trader("Lone Wolf", 3, 4, 4, 2, "When it attacks alone, it gets +3 Attack this turn.", HARE, attacks=_wolf)
_trader("Cheetah", 4, 4, 3, 3, "When it takes Capital, draw a card.", HARE, (FAST,),
        hits=lambda f, me, n: f.draw(me.seat),
        across="When it takes Capital, they draw a card.")


def _tip(f, me, aims):
    s = f.seats[me.seat]
    top = tuple(s.library[-3:][::-1])                  # held by the question until it is answered
    del s.library[-3:]
    if len(top) == 1:
        s.hand.append(top[0])
        f.tell("draw", seat=me.seat)
    elif top:
        f.ask = Ask(me.seat, me.card, "Take one", top)


def _tip_taken(f, ask, i):
    s = f.seats[ask.seat]
    s.hand.append(ask.options[i])
    s.library[:0] = [c for k, c in enumerate(ask.options) if k != i]
    f.tell("draw", seat=ask.seat)


_order("Hot Tip", 1, "Look at your next 3 cards. Take one; the others go to the bottom.", _tip, HARE, picked=_tip_taken,
        across="They look at their next 3 cards. They take one; the others go to the bottom.")
_trader("Grasshopper", 1, 2, 2, 0, "Slips past in a turn in which you have played an order.", HARE,
        gives=lambda f, me: (SLIPS,) if f.active == me.seat and f.seats[me.seat].orders else (),
        across="Slips past in a turn in which they have played an order.")
_order("After Hours", 1, "A Trader of yours is ready again, and you can attack once more.",
       lambda f, me, aims: ready_again(f, _at(f, aims)), HARE, aim=_aim("mine", lambda f, p: p.spent),
        across="A Trader of theirs is ready again, and they can attack once more.")


def _dump(f, me, aims):
    p = _at(f, aims)
    n = f.attack(p)
    f.kill(p)
    f.settle()
    f.lose(_foe(me), n, me.card.name)


_order("Pump and Dump", 2, "A Trader of yours dies. They lose Capital equal to its Attack.", _dump, HARE, aim=_aim("mine"),
        across="A Trader of theirs dies. You lose Capital equal to its Attack.")


def _split(f, me, aims):
    p = _at(f, aims)
    q = f.make(p.card, me.seat)
    q.attack, q.health, q.words, q.credit, q.new, q.spent = p.attack, p.health, p.words, p.credit, p.new, p.spent
    q.gear = tuple((f"{q.id}g{i}", card, me.seat) for i, (_, card, _) in enumerate(p.gear))
    half = p.debt // 2
    if half:
        f.clear(p, half)
        f.indebt(q, half)


_order("Stock Split", 2, "A Trader of yours becomes two of the same. The two share its Debt.", _split, HARE,
       aim=lambda f, seat: _aim("mine")(f, seat) if len(f.seats[seat].floor) < FLOOR_MOST else [],
        across="A Trader of theirs becomes two of the same. The two share its Debt.")


def _bluff(f, me, aims):
    f.for_now(_at(f, aims), words=("no block",))
    f.draw(me.seat)


_order("Bluff", 1, "One of their Traders cannot block this turn. Draw a card.", _bluff, HARE, aim=_aim("theirs"),
        across="One of your Traders cannot block this turn. They draw a card.")
_order("Overdraft", 0, "Put 3 Debt on a Trader of yours, over its Credit too. You get the Cash.",
       lambda f, me, aims: f.indebt(_at(f, aims), 3, cash=True), HARE, aim=_aim("mine"),
        across="They put 3 Debt on a Trader of theirs, over its Credit too. They get the Cash.")


def _ticker(f, me, seat, card):
    if seat == me.seat and f.seats[seat].orders > 1:
        f.draw(seat)


_fixture("Ticker", 1, "Every order you play in a turn after the first draws you a card.", HARE, ordered=_ticker,
        across="Every order they play in a turn after the first draws them a card.")

# ---------------------------------------------------------------- The Deep End: orders face down

_trader("Loan Shark", 3, 3, 3, 2, "Whenever a Trader of theirs gets Debt, borrowed or not, they lose 1 Capital for each.", POOL,
        indebted=lambda f, me, trader, n: f.lose(trader.seat, n, me.card.name, me.id) if trader.seat != me.seat else None,
        across="Whenever a Trader of yours gets Debt, borrowed or not, you lose 1 Capital for each.")


def _angler(f, me, aims):
    s = f.seats[me.seat]
    at = next((i for i in range(len(s.library) - 1, -1, -1) if s.library[i][1].kind == HIDDEN), None)
    if at is not None:
        s.hand.append(s.library.pop(at))
        f.tell("draw", seat=me.seat)




def _more(f: Floor, seat: int) -> bool:
    return len(f.seats[seat].floor) > len(f.seats[1 - seat].floor)


_trader("Pilot Fish", 1, 1, 2, 0, "When your turn starts and you have more Traders than they do, you get 1 more Cash.", POOL,
        turn_start=lambda f, me: f.cash(me.seat, 1) if _more(f, me.seat) else None,
        across="When their turn starts and they have more Traders than you do, they get 1 more Cash.")
_trader("Anglerfish", 2, 1, 3, 1, "When it comes, draw the next face-down order in your library.", POOL, play=_angler,
        across="When it comes, they draw the next face-down order in their library.")


def _sting(f, me, other):
    f.indebt(other, 2)


_trader("Jellyfish", 2, 0, 5, 1, "Whoever fights it gets 2 Debt and no Cash.", POOL, fights=_sting)
_trader("Crocodile", 5, 5, 5, 2, "Costs 1 less for each order you have face down.", POOL,
        price=lambda f, seat: 5 - len(f.seats[seat].hidden),
        across="Costs 1 less for each order they have face down.")
_trader("Pike", 3, 3, 2, 2, "Slips past while you have an order face down.", POOL,
        gives=lambda f, me: (SLIPS,) if f.seats[me.seat].hidden else (),
        across="Slips past while they have an order face down.")


def _whale(f, me, aims):
    for p in list(f.seats[_foe(me)].floor):
        if p.card.cost <= 3:
            f.leave(p, "hand")


_trader("Whale", 6, 5, 7, 4, "When it comes, their Traders that cost 3 or less go back to their hand.", POOL, play=_whale,
        across="When it comes, your Traders that cost 3 or less go back to your hand.")
_fixture("Dark Pool", 2, "The first order you lay face down each turn draws you a card.", POOL,
         ordered=lambda f, me, seat, card: _pool(f, me, seat, card),
        across="The first order they lay face down each turn draws them a card.")


def _pool(f, me, seat, card):
    if seat == me.seat and card.kind == HIDDEN and me.mark != f.turn:
        me.mark = f.turn
        f.draw(seat)


_hidden("Piranhas", 2, "When they play a Trader: 5 damage to it.", "comes",
        lambda f, me, what: f.hurt(what, 5),
        across="When you play a Trader: 5 damage to it.")
_hidden("Riptide", 2, "When they attack: their strongest attacker goes back to their hand.", "attack",
        lambda f, me, what: f.leave(what, "hand"),
        across="When you attack: your strongest attacker goes back to your hand.")
_hidden("Tripwire", 1, "When they borrow: the Trader they borrow on dies.", "borrow", lambda f, me, what: f.kill(what),
        across="When you borrow: the Trader you borrow on dies.")
_hidden("Undertow", 3, "When they play a Trader: it comes to you instead.", "comes", lambda f, me, what: f.take(what, me.seat),
        across="When you play a Trader: it comes to them instead.")


def _pill(f, me, what):
    for cid in f.sent:
        p = f.find(cid)
        if p is not None:
            f.indebt(p, 3)
            f.for_now(p, -3)


_hidden("Poison Pill", 1, "When they attack: each attacker gets 3 Debt, and no Cash or Attack from it this turn.", "attack", _pill,
        across="When you attack: each attacker gets 3 Debt, and no Cash or Attack from it this turn.")


# ---------------------------------------------------------------- the decks

DECKS: dict[str, dict[str, int]] = {
    "Bull Run": {"Day Trader": 2, "Bull Calf": 2, "Dove": 2, "Stag": 2, "Golden Calf": 2, "Charging Bull": 1, "Unicorn": 2,
                 "Night Owl": 1, "Groundhog": 2, "To the Moon": 2, "Rocket Boots": 2, "Golden Parachute": 2, "Merger": 2,
                 "Bailout": 2, "Buyout": 2, "Umbrella": 1, "Too Big to Fail": 1},
    "Bear Raid": {"Bear Cub": 2, "Weasel": 2, "Hedgehog": 2, "Bloodhound": 2, "Grizzly": 2, "Black Swan": 1, "Toxic Loan": 2,
                  "Margin Call": 2, "Downgrade": 1, "Rate Hike": 2, "Compound Interest": 1, "Night Owl": 2, "Bear Market": 2, "Audit": 1,
                  "Foreclose": 2, "Short Sale": 2, "Forced Sale": 2},
    "Old Money": {"Day Trader": 1, "Squirrel": 2, "Hedgehog": 1, "Night Owl": 1, "Cash Cow": 1, "Golden Goose": 2, "Fat Cat": 2, "Hawk": 2,
                  "Landlord": 2, "Elephant": 2, "Piggy Bank": 1, "Trust Fund": 2, "Monopoly": 1, "Dividend": 2, "Hot Tip": 2, "Short Sale": 2,
                  "Forced Sale": 2, "Crash": 2},
    "Vulture Fund": {"Day Trader": 1, "Cockroach": 2, "Hedgehog": 1, "Lemmings": 2, "Vulture": 2, "Hyena": 2, "Magpie": 2,
                     "Zombie Company": 2, "Phoenix": 1, "Night Owl": 2, "Dead Cat Bounce": 2, "Default": 2, "Chapter Eleven": 2, "Estate Sale": 2,
                     "Crash": 1, "Short Sale": 2, "Forced Sale": 2},
    "Quick Money": {"Hare": 2, "Day Trader": 1, "Grasshopper": 1, "Hummingbird": 2, "Fox": 2, "Lone Wolf": 2, "Cheetah": 1,
                    "Overdraft": 2, "After Hours": 2, "Bluff": 2, "Hot Tip": 2, "Stock Split": 2, "Ticker": 2, "Short Sale": 2, "Pump and Dump": 2,
                    "Umbrella": 2, "Forced Sale": 1},
    "The Deep End": {"Pilot Fish": 2, "Anglerfish": 2, "Jellyfish": 2, "Loan Shark": 2, "Pike": 2, "Crocodile": 2, "Whale": 2,
                     "Dark Pool": 2, "Piranhas": 2, "Riptide": 2, "Tripwire": 2, "Undertow": 2, "Poison Pill": 2,
                     "Foreclose": 1, "Forced Sale": 1, "Audit": 1, "Short Sale": 1},
}


def deck(name: str) -> list[Card]:
    return [CARDS[card] for card, n in DECKS[name].items() for _ in range(n)]


assert all(sum(d.values()) == 30 for d in DECKS.values())

DECK_LINE = {
    "Bull Run": "Borrow everything today and win before the bill comes.",
    "Bear Raid": "Lend them money, then call it in.",
    "Old Money": "Owe nothing, draw more, and own the place in the end.",
    "Vulture Fund": "Your dead pay, and somebody else covers their Debt.",
    "Quick Money": "One fast attacker and a handful of tricks.",
    "The Deep End": "Orders lie face down in the water until they come too close.",
}
DECK_FACE = {"Bull Run": "charging-bull", "Bear Raid": "grizzly", "Old Money": "fat-cat", "Vulture Fund": "vulture",
             "Quick Money": "cheetah", "The Deep End": "loan-shark"}
