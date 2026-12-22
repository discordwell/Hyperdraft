"""What surely wins this turn, and what surely loses the next: a search over the rules themselves, the shortest line first.

Nothing hidden is looked at. ``sight`` puts a blank for every card a seat may not see, and the worst is taken of it: an open
door nobody has read is closed as whichever unseen door the guards can pay for, a laid card nobody has seen is no way to
a win and no way out of a loss, a drawn card does nothing, a card burned out of an unseen hand may be the Volunteer Bell.
The other side may choose what it likes, and what is random is thrown ``THROWS`` times: a line counts if it holds every time.
"""
from __future__ import annotations

from typing import Optional

from src.engine.scp_core import (CREW, DOOR, GUARDS, JOB, MAX_TURNS, MONSTER, MOST_HEAT, OFFICE, TARGET, THIEVES, TRAP, WALL, Card,
                                 Move, Run, Site)

THROWS = 4
SPARE = 14  # blanks on top of each deck: more than anybody draws in a turn
DEEP = 9  # moves of a turn, more than anybody has
END: Move = ("end",)
# a laid card nobody has seen: whoever counts on it has lost, or (when the question is what is lost in plain sight) nothing comes of it
LAID = Card("?laid", "?", GUARDS, TRAP, on={"lied": lambda s, c, p, h: s.finish(GUARDS, "unseen"),
                                            "looked": lambda s, c, p: s.burn(s.cells[p].heat, "card")})
DULL = Card("?dull", "?", GUARDS, TRAP, on={"sting": lambda s, c, n: 0})
SHUT = Card("?door", "?", GUARDS, DOOR, door=WALL)  # costs nothing to close, so the rules always stop to ask before it
HELD = Card("?held", "?", GUARDS, TRAP)
DRAWN = Card("?drawn", "?", THIEVES, JOB, cost=99)
COMES_BACK = {"bell": 2, "god": 1}  # cards in hand again when it burns
#: What may be played on the way to a win this turn, a drawn card being a blank and a look telling nothing for sure.
TO_WIN = {"drill", "broadcast", "coverstory", "rotation", "relocation",
          "halokey", "borrowedlock", "motorcade", "briefcase", "van", "chapel", "blackout", "sideways", "oracle", "embassy", "coldtrail",
          "fire", "riot", "stampede", "injury", "shepherd", "bell"}
#: What else may keep the other side from winning in its next turn.
TO_STAY = {"lockdown", "rewrite", "anchor", "archivist", "picket"}


class Out(Exception):
    """The search has used up its positions."""


def sight(s: Site, eye: int, laid_is: Card) -> tuple[Site, list[Card]]:
    """The match as ``eye`` sees it, and what matters of the cards it does not: to the thieves the doors, to the guards
    what comes back to the hand when it burns. The worst come first. ``laid_is`` stands for a laid card the thieves have not seen."""
    w = s.clone()
    cards = list(s.cards)
    doors = {d for cell in s.cells for d in cell.doors}
    laid = {cell.card for cell in s.cells}
    unseen: dict[str, Card] = {}
    back: list[Card] = []
    for c, card in enumerate(s.cards):
        if card.side == eye or not s.hidden_from(eye, c):
            continue
        if eye == GUARDS:
            cards[c] = DRAWN
            if card.key in COMES_BACK:
                back.append(card)
        else:
            cards[c] = SHUT if c in doors else laid_is if c in laid else HELD
            if card.door:
                unseen[card.key] = card
    n = len(cards)
    for side, blank in ((GUARDS, HELD), (THIEVES, DRAWN)):
        w.deck[side] = sorted(w.deck[side]) + list(range(n, n + SPARE))
        cards += [blank] * SPARE
        n += SPARE
    w.cards = tuple(cards)
    if eye == GUARDS:
        return w, sorted(back, key=lambda card: -COMES_BACK[card.key])
    return w, sorted(unseen.values(), key=lambda card: (-card.strength, card.key))


def blinded(s: Site) -> Site:
    """The guards' sight as the thieves may use it: they do not know what lies in a cell they have not seen into."""
    w = s.clone()
    cards = list(s.cards)
    for cell in s.cells:
        if cell.card >= 0 and cell.card not in s.seen:
            cards[cell.card] = LAID
    w.cards = tuple(cards)
    return w


def key(s: Site) -> tuple:
    """What tells one position of a search from another."""
    cards = s.cards
    r: Optional[Run] = s.run
    hands = [tuple(sorted([cards[c].key for c in zone])) for zone in (s.hand[0], s.hand[1], s.gone[0], s.gone[1])]
    return (s.turn, s.acts, *s.money, *s.score, *hands, tuple(s.table[0]), tuple(sorted(s.table[1])), len(s.won[0]),
            tuple([(c.card, c.heat, c.laid == s.turn, tuple([(d, cards[d].key, d in s.shut) for d in c.doors])) for c in s.cells]),
            tuple(sorted(s.plus.items())), tuple(sorted(s.marks)), tuple(s.asks), frozenset(s.once), tuple(sorted(s.flags.items())),
            s.over is None, r if r is None else (r.place, r.at, len(r.path), r.heat, r.met, r.purse, r.trapped, r.dark, r.called, r.asked,
                                                 tuple(r.passed_by)))


def worth(s: Site, side: int, monsters: list[int]) -> int:
    """The most points these can be to ``side``."""
    own = sum([s.cards[c].key == "colony" for c in s.won[side]])
    out = 0
    for c in monsters:
        card = s.cards[c]
        if card.key == "colony":
            own += 1
            out += own
        else:
            out += card.worth
    return out


class Look:
    """One search, from what ``eye`` sees. ``nodes`` positions are looked at in all."""

    def __init__(self, s: Site, eye: int, nodes: int, laid_is: Card = LAID):
        self.eye, self.nodes = eye, nodes
        self.here, self.unseen = sight(s, eye, laid_is)
        # position -> the moves with which it is won (or safe), and those with which it is not; ``DEEP``: whatever is done
        self.won: dict[tuple, int] = {}
        self.lost: dict[tuple, int] = {}
        self.safe: dict[tuple, int] = {}
        self.unsafe: dict[tuple, int] = {}
        self.cut = False  # a line ended only for want of moves

    # ------------------------------------------------------------------ what follows a move
    def after(self, s: Site, m: Move) -> list[Site]:
        """The positions ``m`` may lead to: one, or some of what chance makes of it."""
        self.nodes -= 1
        if self.nodes < 0:
            raise Out
        out = []
        for throw in range(1, THROWS + 1):
            w = s.clone()
            w.rng = throw
            w.do(m)
            thrown = w.rng != throw
            if thrown:
                for deck in w.deck:
                    deck.sort()  # the blanks lie on top again
            if self.eye == GUARDS and w.over is None and len(w.gone[THIEVES]) > len(s.gone[THIEVES]):
                self.come_back(w, len(s.gone[THIEVES]))
            out.append(w)
            if not thrown:
                break
        return out

    def come_back(self, w: Site, before: int) -> None:
        """Cards have burned that the guards had not seen: as many are in the thieves' hand again as there can be."""
        for c in w.gone[THIEVES][before:]:
            used = w.flags.get("back", 0)
            if w.cards[c] is DRAWN and used < len(self.unseen):
                w.draw(THIEVES, COMES_BACK[self.unseen[used].key])
                w.flags["back"] = used + 1

    def replies(self, s: Site) -> list[Site]:
        """Every answer the other side may give. A door nobody has read may be any that has not been seen."""
        out: list[Site] = []
        run = s.run
        if run is not None and not s.asks and run.at < len(run.path) and s.cards[run.path[run.at]] is SHUT:
            d = run.path[run.at]
            for card in self.unseen:
                w = s.clone()
                cards = list(w.cards)
                cards[d] = card
                w.cards = tuple(cards)
                if w.price(d, run.place) <= w.money[GUARDS]:
                    out += self.after(w, ("close",))
            return out + self.after(s, ("leave",))
        for m in s.moves():
            out += self.after(s, m)
        return out

    # ------------------------------------------------------------------ winning
    def hope(self, s: Site, me: int) -> bool:
        """Whether there is enough in sight for ``me`` to win with at all."""
        cards, need = s.cards, TARGET[me] - s.score[me]
        laid = [cell.card for cell in s.cells if cell.card >= 0 and cards[cell.card].kind == MONSTER]
        if me == THIEVES:
            if s.turn >= MAX_TURNS:
                return True
            return s.seat == THIEVES and worth(s, me, laid) + self.office(s) >= need
        if s.seat == THIEVES:
            return s.run is not None or bool(s.asks)
        if s.flags.get("ending"):
            return False
        if worth(s, me, laid) >= need and self.in_time(s, need, laid):
            return True
        burns = 3 * sum([cards[c].key == "broadcast" for c in s.hand[GUARDS]]) + 2 * sum([cards[c].key == "knife" for c in laid])
        return burns > len(s.hand[THIEVES])

    @staticmethod
    def in_time(s: Site, need: int, laid: list[int]) -> bool:
        """Whether the actions left can heat and lock up monsters worth ``need``."""
        cards = s.cards
        if any([cards[c].key in ("drill", "rotation", "static", "moon", "heaven") for c in laid + s.hand[GUARDS]]):
            return True  # more than one heat for an action, or less heat needed
        own = sum([cards[c].key == "colony" for c in s.won[GUARDS] + laid])
        sets = [(0, 0)]
        for p, cell in enumerate(s.cells):
            if cell.card in laid and cell.laid < s.turn:
                cost = max(0, s.need(cell.card, p) - cell.heat) + 1
                points = own if cards[cell.card].key == "colony" else cards[cell.card].worth
                sets += [(a + cost, w + points) for a, w in sets if a + cost <= s.acts]
        return max([w for _a, w in sets]) >= need

    @staticmethod
    def office(s: Site) -> int:
        """What the thieves can be sure to find in the guards' hand: the most a monster there is worth, if they know every card
        of it and each is a monster."""
        hand = [s.cards[c] for c in s.hand[GUARDS] if s.watch[THIEVES] or c in s.seen]
        sure = len(hand) == len(s.hand[GUARDS]) and all([card.kind == MONSTER for card in hand])
        return max([card.worth for card in hand], default=0) if sure else 0

    def wins(self, s: Site, me: int, deep: int) -> bool:
        """Whether ``me`` surely wins in the turn that is on, with ``deep`` moves of its own outside a break-in."""
        if s.over is not None:
            return s.over[0] == me
        if not self.hope(s, me):
            return False
        k = key(s)
        if self.won.get(k, 99) <= deep:
            return True
        if self.lost.get(k, -1) >= deep:
            self.cut = self.cut or self.lost[k] < DEEP
            return False
        before, self.cut = self.cut, False
        seat, kind = s.to_move() or (me, "")
        if seat != me:
            sure = True
            for w in self.replies(s):
                if not self.wins(w, me, deep):
                    sure = False
                    break
        else:
            sure = False
            main = kind == "main"
            if main and deep <= 0:
                self.cut = True
            else:
                for m in self.useful(s, me, False) if main else s.moves():
                    if self.all_win(s, m, me, deep - main):
                        sure = True
                        break
        if sure:
            self.won[k] = deep
        else:
            self.lost[k] = deep if self.cut else DEEP
        self.cut = self.cut or before
        return sure

    def all_win(self, s: Site, m: Move, me: int, deep: int) -> bool:
        for w in self.after(s, m):
            if not self.wins(w, me, deep):
                return False
        return True

    def winning(self) -> Optional[Move]:
        """The first move of the shortest sure win, if one is found."""
        s, me = self.here, self.eye
        if not self.hope(s, me):
            return None
        moves = self.useful(s, me, False) if (s.to_move() or (me, ""))[1] == "main" else s.moves()
        try:
            for deep in range(DEEP):
                self.cut = False
                for m in moves:
                    if self.all_win(s, m, me, deep):
                        return m
                if not self.cut:
                    return None
        except Out:
            pass
        return None

    # ------------------------------------------------------------------ not losing
    def stays(self, s: Site, deep: int) -> bool:
        """Whether ``eye`` can bring its turn to an end after which the other side has no sure win in sight."""
        eye = self.eye
        if s.over is not None:
            return s.over[0] == eye
        if s.seat != eye:
            before, self.cut = self.cut, False
            dead = self.wins(blinded(s) if eye == GUARDS else s, 1 - eye, DEEP)
            self.cut = before
            return not dead
        k = key(s)
        if self.safe.get(k, 99) <= deep:
            return True
        if self.unsafe.get(k, -1) >= deep:
            self.cut = self.cut or self.unsafe[k] < DEEP
            return False
        before, self.cut = self.cut, False
        seat, kind = s.to_move() or (eye, "")
        if seat != eye:
            safe = True
            for w in self.replies(s):
                if not self.stays(w, deep):
                    safe = False
                    break
        elif kind == "main":
            safe = self.all_stay(s, END, deep)
            others = [] if safe else self.useful(s, eye, True)
            if deep <= 0 and others:
                self.cut = True
            else:
                for m in others:
                    if self.all_stay(s, m, deep - 1):
                        safe = True
                        break
        else:
            safe = False
            for m in s.moves()[:1] if kind == "drop" else s.moves():
                if self.all_stay(s, m, deep):
                    safe = True
                    break
        if safe:
            self.safe[k] = deep
        else:
            self.unsafe[k] = deep if self.cut else DEEP
        self.cut = self.cut or before
        return safe

    def all_stay(self, s: Site, m: Move, deep: int) -> bool:
        for w in self.after(s, m):
            if not self.stays(w, deep):
                return False
        return True

    def danger(self) -> bool:
        """Whether there is anything in sight for the other side to win with, next turn or in answer to a break-in."""
        s, foe = self.here, 1 - self.eye
        if foe == THIEVES:
            seen = [cell.card for cell in s.cells if cell.card in s.seen and s.cards[cell.card].kind == MONSTER]
            return worth(s, foe, seen) + self.office(s) >= TARGET[foe] - s.score[foe]
        laid = [cell.card for cell in s.cells if cell.card >= 0 and s.cards[cell.card].kind == MONSTER]
        lies = [s.lie_burns(cell.card, MOST_HEAT) for cell in s.cells if cell.card in s.seen and s.cards[cell.card].kind != MONSTER]
        return worth(s, foe, laid) >= TARGET[foe] - s.score[foe] or max(lies, default=0) > len(s.hand[THIEVES])

    def staying(self, moves: list[Move]) -> list[Move]:
        """Those of ``moves`` that leave a way to the end of the turn without a sure loss in sight. All, if there is none such."""
        if not self.danger():
            return moves
        safe: list[Move] = []
        bad: list[Move] = []
        threatened = False
        try:
            threatened = (self.here.to_move() or (0, ""))[1] == "main" and not self.all_stay(self.here, END, 0)
            for deep in range(DEEP):
                for m in moves:
                    if m not in safe and m not in bad:
                        self.cut = False
                        if self.all_stay(self.here, m, deep):
                            safe.append(m)
                        elif not self.cut:
                            bad.append(m)
                if len(safe) + len(bad) == len(moves):
                    break
        except Out:  # what is not settled counts as unsafe only if a loss stands there already
            if not threatened:
                safe = [m for m in moves if m not in bad]
        return [m for m in moves if m in safe] or moves

    # ------------------------------------------------------------------ the moves worth a look
    def useful(self, s: Site, me: int, to_stay: bool) -> list[Move]:
        """One of each kind, the likeliest first."""
        cards = s.cards
        moon = me == GUARDS and any([cell.card >= 0 and cards[cell.card].key == "moon" for cell in s.cells])
        back = me == THIEVES and "motorcade" not in s.once and any([cards[c].key == "motorcade" for c in s.table[THIEVES]])
        ranked: list[tuple[int, Move]] = []
        met = set()
        for m in s.moves():
            verb = m[0]
            if verb == "end":
                if s.turn >= MAX_TURNS and me == THIEVES and not to_stay:
                    return [m]
                continue
            rank = 5
            same: tuple = m
            if verb == "lock":
                rank = 0
            elif verb == "heat":
                if cards[s.cells[m[1]].card].kind != MONSTER and not moon:
                    continue
                rank = 1
            elif verb == "run":
                known = cards[s.cells[m[1]].card].kind == MONSTER if m[1] != OFFICE else self.office(s) > 0
                if not known and not back:
                    continue
                rank = 0 if known else 4
            elif verb == "door":
                if not to_stay or (m[2] != OFFICE and s.cells[m[2]].card not in s.seen):
                    continue
                same, rank = ("door", cards[m[1]].key, m[2]), 3
            elif verb == "lay":
                if not moon:
                    continue
                same = ("lay", cards[m[1]].kind == MONSTER, m[2])
            elif verb in ("play", "use"):
                name = cards[m[1]].key
                if name not in TO_WIN and cards[m[1]].kind != CREW and not (to_stay and name in TO_STAY):
                    continue
                same, rank = (name, *m[2:]), 2
                if name in ("injury", "briefcase"):
                    same = (name, *[cards[c].key for c in m[2:]])
            elif verb == "draw" and me == GUARDS:
                continue
            if same not in met:
                met.add(same)
                ranked.append((rank, m))
        ranked.sort(key=lambda t: t[0])
        return [m for _rank, m in ranked]


def winning(s: Site, seat: int, nodes: int) -> Optional[Move]:
    """The first move of a line that surely wins this turn for ``seat``, whose decision it is. None: none was found."""
    return Look(s, seat, nodes).winning()


def staying(s: Site, seat: int, moves: list[Move], nodes: int) -> list[Move]:
    """Those of ``moves`` after which ``seat`` need not lose to what lies in sight; all of them, if it is not in danger or cannot help it."""
    return Look(s, seat, nodes, DULL).staying(moves)
