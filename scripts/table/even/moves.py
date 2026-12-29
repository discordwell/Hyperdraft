"""What may be changed: cards out and in for each deck, and numbers on cards (name: (card, served, other..)); FIELD says how a number becomes a rule."""
from src.cards.finance import floor as F
from src.engine import finance_core as C

OUT = {"Old Money": {"Hawk": 2, "Golden Goose": 2, "Piggy Bank": 1, "Monopoly": 1, "Day Trader": 1, "Dividend": 2, "Hot Tip": 2, "Landlord": 2, "Short Sale": 1, "Trust Fund": 1, "Crash": 1, "Fat Cat": 1}, "Quick Money": {"Ticker": 2, "After Hours": 2, "Pump and Dump": 2, "Overdraft": 2, "Stock Split": 2, "Fox": 2, "Bluff": 2, "Hot Tip": 2, "Hummingbird": 2, "Lone Wolf": 2, "Umbrella": 2}}
IN = {"Old Money": {"Hedgehog": 1, "Night Owl": 1, "Cash Cow": 1, "Umbrella": 2, "Groundhog": 1, "Audit": 1, "Foreclose": 2}, "Quick Money": {"Grasshopper": 1, "Cheetah": 1, "Day Trader": 1, "Night Owl": 2, "Hedgehog": 2, "Forced Sale": 1, "Audit": 1, "Groundhog": 2}}
NUMBERS = {
    "Ticker cost": ("Ticker", 1, 2),
    "Ticker from": ("Ticker", 0, 1, 2),            # 1: from the turn after it came; 2: two of them do no more than one; 3: both
    "Fox bonus": ("Fox", 2, 1),
    "Overdraft debt": ("Overdraft", 3, 2),
    "Pump and Dump cost": ("Pump and Dump", 2, 3),
    "After Hours cost": ("After Hours", 1, 2),
    "Overdraft cost": ("Overdraft", 0, 1),
    "Stock Split cost": ("Stock Split", 2, 3),
    "Pump rested": ("Pump and Dump", 0, 1),        # 1: only a Trader that has not attacked this turn
    "Hummingbird health": ("Hummingbird", 1, 2),
    "Hare health": ("Hare", 2, 3),
    "Grasshopper health": ("Grasshopper", 2, 3),
    "Lone Wolf health": ("Lone Wolf", 4, 5),
    "Fox health": ("Fox", 3, 4),
}


def _ticker(kind):
    def ordered(f, me, seat, card):
        if seat != me.seat or f.seats[seat].orders <= 1:
            return
        if kind in (1, 3) and me.new:
            return
        if kind in (2, 3) and next(p for p in f.seats[seat].fixtures if p.card is me.card) is not me:
            return
        f.draw(seat)
    return ordered


def _fox(n):
    return lambda f, me, seat, card: f.for_now(me, n, by=me.id) if seat == me.seat else None


def _over(n):
    return lambda f, me, aims: f.indebt(f.find(aims[0]), n, cash=True)


def _pump(kind):
    return F._aim("mine", (lambda f, p: not p.spent) if kind else None)


FIELD = {"Pump rested": ("aim", _pump), "Ticker from": ("ordered", _ticker), "Fox bonus": ("ordered", _fox), "Overdraft debt": ("play", _over)}
