"""The forty cats of the house, the six heads and the six decks (``DECKS``). The rules are ``src/engine/cat_house.py``.

A cat is a number, a breed and one power. The power's text stands beside the code that does it, with a ``short`` one of
a few words for under a cat in the hand, and each power is one cat's alone. A cat that is won lies in the winner's house, whoever played it, and what it does there it does for the
house it lies in.
"""
from __future__ import annotations

from dataclasses import dataclass

from src.engine.cat_house import (BOWL, COUCH, FLUFFY, FULL_SUN, PASS, SCRAPPY, SLEEK, SLEEK_LEADS, SNEAKY, SUN_POINTS,
                                  SUNBEAM, BOWL_HOLDS, Adds, Cat, Head, Power, cats_at, score)

BREED_SHORT = {  # the same in a few words, for the label of a cat that fights
    SLEEK: f"Leads: {SLEEK_LEADS} better",
    FLUFFY: "Loses: stays with its owner",
    SCRAPPY: "Leads: the smaller number wins",
    SNEAKY: "Leads under a blanket",
}
BREED_TEXT = {
    SLEEK: f"Leads {SLEEK_LEADS} better.",
    FLUFFY: "Too heavy to take: stays with its owner when it loses.",
    SCRAPPY: "When it leads, the smaller number wins.",
    SNEAKY: "Leads under a blanket: nobody sees it until it is answered.",
}


# ── Sleek ────────────────────────────────────────────────────────────────────


class SleepsForAll(Power):
    text = "When he wins, the next cat of your deck comes to lie down beside him."
    short = "Wins: brings a friend"

    def brings(self, h, t, side):
        return h.visit(side, t.place)


class Unimpressed(Power):
    text = "The other cat's power does nothing in this trick."
    short = "Ignores their power"
    quiets = True


class Rent(Power):
    rent = 1
    text = f"{rent} point for each cat on their couch."
    short = f"{rent} point per cat on their couch"
    adds = Adds(rent=rent)


class HasOpinions(Power):
    text = "When he wins, you pick the place."
    short = "Wins: you pick the place"
    picks = True


class Encore(Power):
    text = "When she wins, you lead the next round too."
    short = "Wins: you lead again"
    again = True


class ShowsTheDoor(Power):
    text = "When she wins, you may move one of your cats to another place."
    short = "Wins: move one of your cats"
    offers = ("Move {cat} to the {to}", "Move nobody")

    def asks(self, h, t):
        return [PASS] + [4 * cat + to for cat, place in cats_at(h, t.winner) for to in (0, 1, 2) if to != place]

    def chose(self, h, t, move):
        side, place = h.where(move >> 2)
        h.move(move >> 2, side, place, side, move & 3)


class HerCouch(Power):
    each = 2
    text = f"While she is on the couch, every cat on it is worth {each} points."
    short = f"Her couch: {each} points a cat"
    adds = Adds(on=COUCH, couch_each=each)


class Sits(Power):
    text = "Win or lose, she sits on your couch."
    short = "Always sits on your couch"

    def goes(self, h, t, side, place, won):
        return (t.winner if won else 1 - t.winner), COUCH


class Dignity(Power):
    consolation = 4
    text = f"{consolation} points when he loses."
    short = f"Loses: {consolation} points"

    def lost(self, h, t, side):
        h.score_more(side, self.consolation, t.other)


class Treasure(Power):
    worth = 5
    text = f"{worth} points to the house she lies in."
    short = f"{worth} points where she lies"
    adds = Adds(points=worth)


# ── Fluffy ───────────────────────────────────────────────────────────────────


class Admired(Power):
    text = "When she wins: 1 point for each cat already lying there."
    short = "Wins: 1 point per cat there"

    def won(self, h, t, side):
        h.score_more(side, h.totals[side][t.place], t.best)


class GuardsTheBowl(Power):
    room = 2
    text = f"The bowl he eats at holds {room} more."
    short = f"His bowl holds {room} more"
    adds = Adds(on=BOWL, room=room)


class Kneads(Power):
    gift = 3
    text = f"When he lies down, your next cat is {gift} better."
    short = f"Lies down: your next cat +{gift}"

    def lands(self, h, side, place, cat):
        h.next[side] += self.gift


class Furniture(Power):
    soft = 3
    text = f"On the couch he makes your cats {soft} better, not 1."
    short = f"On the couch: +{soft}, not +1"
    adds = Adds(on=COUCH, couch_better=soft - 1)


class Wronged(Power):
    anger = 4
    text = f"{anger} better while you are behind."
    short = f"+{anger} while you are behind"

    def better(self, h, cat, side, place, leads, other):
        return self.anger if score(h, side) < score(h, 1 - side) else 0


class LongLoaf(Power):
    more = 1
    text = f"The sunbeam he lies in is worth {SUN_POINTS + more} a cat, once {FULL_SUN} lie there."
    short = f"{FULL_SUN} in his sun: {SUN_POINTS + more} each"
    adds = Adds(on=SUNBEAM, sun_full=more)


class Bun(Power):
    worth = 5
    text = f"Worth {worth} at the bowl, sick or not."
    short = f"{worth} at the bowl, sick or not"
    adds = Adds(own_points=worth)


class DoctorsOrders(Power):
    text = "When he lies down, everyone at your bowl goes to the sunbeam."
    short = "Lies down: your bowl moves to the sun"

    def lands(self, h, side, place, cat):
        for eater in h.lie[side][BOWL][:]:
            h.move(eater, side, BOWL, side, SUNBEAM)


class Squishes(Power):
    each = 2
    text = f"{each} better for each of your cats already lying there."
    short = f"+{each} per cat of yours there"

    def better(self, h, cat, side, place, leads, other):
        return self.each * h.totals[side][place]


class Large(Power):
    text = "Counts as two cats."
    short = "Counts as two"
    adds = Adds(counts=2)


# ── Scrappy ──────────────────────────────────────────────────────────────────


class RuinsTheCouch(Power):
    text = "Everyone else runs off the couch he lands on."
    short = "Clears the couch he lands on"

    def lands(self, h, side, place, cat):
        if place == COUCH:
            for other in h.lie[side][COUCH][:]:
                if other != cat:
                    h.leave(other, side, COUCH)


class Yowls(Power):
    worse = 3
    text = f"Your cats are {worse} worse while he is in your house."
    short = f"Where he lives, cats are {worse} worse"
    adds = Adds(better=-worse)


class BlocksTheSun(Power):
    less = 1
    text = f"The sunbeam she lies in is worth {less} less a cat."
    short = f"Her sunbeam pays {less} less"
    adds = Adds(on=SUNBEAM, sun_each=-less)


class Loud(Power):
    text = "When he lies down, the others there run on to the next place."
    short = "Lies down: the others there move on"

    def lands(self, h, side, place, cat):
        for other in h.lie[side][place][:]:
            if other != cat:
                h.move(other, side, place, side, (place + 1) % 3)


class EatsNextDoor(Power):
    text = "When he wins, you may send both cats to eat at their bowl."
    short = "Wins: send both to their bowl"
    offers = ("Send {both} to their bowl", "Take them home")

    def asks(self, h, t):
        home = [cat for cat in (t.best, t.other) if (h.where(cat) or (None,))[0] == t.winner]  # one may have run off
        return [PASS, 4 * home[0]] if home else [PASS]

    def chose(self, h, t, move):
        for cat in (t.other, t.best):
            home = h.where(cat)
            if home is not None and home[0] == t.winner:
                h.move(cat, *home, 1 - t.winner, BOWL)


class CloseEnough(Power):
    close = 3
    text = f"Wins when it is close: {close} apart or less."
    short = f"Wins if {close} apart or less"

    def claims(self, mine, theirs):
        return abs(mine - theirs) <= self.close


class TradesPlaces(Power):
    text = "When she wins, first trade every cat at that place with theirs."
    short = "Wins: swaps that place with theirs"

    def won(self, h, t, side):
        place, mine, theirs = t.place, h.lie[side][t.place][:], h.lie[1 - side][t.place][:]
        for cat in mine:
            h.move(cat, side, place, 1 - side, place)
        for cat in theirs:
            h.move(cat, 1 - side, place, side, place)


class SpoilsTheBowl(Power):
    fewer = 2
    text = f"The bowl it lies at holds {fewer} fewer."
    short = f"Its bowl holds {fewer} fewer"
    adds = Adds(on=BOWL, room=-fewer)


class ComesBack(Power):
    text = "Comes back to your hand when she loses."
    short = "Loses: back to your hand"

    def goes(self, h, t, side, place, won):
        return (side, place) if won else None


class Watches(Power):
    text = "While he is in your house, you see their hand."
    short = "In your house: you see their hand"
    adds = Adds(eyes=1)


# ── Sneaky ───────────────────────────────────────────────────────────────────


class NotEvenThePlace(Power):
    text = "When she leads, the place is a secret too."
    short = "Leads: the place is secret too"
    hides_place = True


class SacrificesWereMade(Power):
    price = 4
    text = f"When she wins, you may send one of your cats away for {price} points."
    short = f"Wins: a cat of yours for {price} points"
    offers = ("Send {cat} away", "Keep them all")

    def asks(self, h, t):
        return [PASS] + [4 * cat for cat, _ in cats_at(h, t.winner)]

    def chose(self, h, t, move):
        side, place = h.where(move >> 2)
        h.leave(move >> 2, side, place)
        h.score_more(side, self.price, t.best)


class BothWorlds(Power):
    text = "Counts on your couch as well, wherever she lies."
    short = "Counts on your couch as well"
    adds = Adds(couch_too=True)


class DoNotPet(Power):
    text = "When she loses, the cat that beat her runs off."
    short = "Loses: the winner runs off"
    leaves_with_winner = True


class WakesSomebody(Power):
    text = "When she wins, you may wake one of your cats: it goes to your hand."
    short = "Wins: take one cat back"
    offers = ("Wake {cat}", "Let them sleep")

    def asks(self, h, t):
        return [PASS] + [4 * cat for cat, _ in cats_at(h, t.winner)]

    def chose(self, h, t, move):
        h.wake(move >> 2, *h.where(move >> 2))


class TwoDinners(Power):
    text = "Eats at both houses: counts at that place on both sides."
    short = "Counts in both houses"
    adds = Adds(both=True)


class Jealous(Power):
    text = "While she is in your house, their couch helps nobody."
    short = "In your house: their couch is off"
    adds = Adds(hush=1)


class Burgles(Power):
    text = "When she wins, take one cat from their house."
    short = "Wins: steal a cat"
    offers = ("Take {cat} from their {place}", "Take nobody")

    def asks(self, h, t):
        return [4 * cat for cat, _ in cats_at(h, 1 - t.winner)] + [PASS]

    def chose(self, h, t, move):
        side, place = h.where(move >> 2)
        h.move(move >> 2, side, place, t.winner, place)


class LooksLikeNothing(Power):
    leading = 11
    text = f"{leading} when she leads."
    short = f"{leading} when she leads"

    def better(self, h, cat, side, place, leads, other):
        return self.leading - h.cats[cat].number if leads else 0


class BestNotSteppedOn(Power):
    big = 8
    text = f"Beats any cat that is {big} or better."
    short = f"Beats {big} or more"

    def claims(self, mine, theirs):
        return theirs >= self.big


def _cat(key: str, name: str, number: int, breed: str, power: type[Power], flavor: str) -> Cat:
    return Cat(key, name, number, breed, power(), flavor)


CATS: dict[str, Cat] = {c.key: c for c in (
    _cat("bartholomew", "The Magnificent Bartholomew", 8, SLEEK, SleepsForAll, "He sleeps for all of us."),
    _cat("brigadier", "The Brigadier", 9, SLEEK, Unimpressed, "A cat of considerable bearing."),
    _cat("landlord", "The Landlord", 8, SLEEK, Rent, "The couch is his. All couches are his."),
    _cat("whiskers", "Mister Whiskers", 7, SLEEK, HasOpinions, "He has Opinions."),
    _cat("primadonna", "The Prima Donna", 7, SLEEK, Encore, "She is not finished."),
    _cat("duchess", "Duchess Velvet", 6, SLEEK, ShowsTheDoor, "Velveteen is a lifestyle."),
    _cat("mittens", "Mittens McSophisticated", 6, SLEEK, HerCouch, "The couch is HERS."),
    _cat("crumpet", "Crumpet", 4, SLEEK, Sits, "Crumpet, as is her birthright, sits."),
    _cat("tufts", "Lord Tufts", 3, SLEEK, Dignity, "The dignity remains."),
    _cat("tabitha", "Tabitha", 5, SLEEK, Treasure, "Just Tabitha."),
    _cat("pomf", "Empress Pomf", 8, FLUFFY, Admired, "The fluff has spoken."),
    _cat("snuggles", "Sergeant Snuggles", 6, FLUFFY, GuardsTheBowl, "Reporting for duty. Duty is dinner."),
    _cat("biscuit", "Biscuit", 7, FLUFFY, Kneads, "Biscuit kneads the air. Biscuit IS the bakery."),
    _cat("ottoman", "Ottoman", 7, FLUFFY, Furniture, "People have put their feet on him."),
    _cat("pillow", "Pillow Princess", 6, FLUFFY, Wronged, "She has been wronged."),
    _cat("loafington", "Sir Reginald Loafington II", 3, FLUFFY, LongLoaf, "The loaf legacy continues."),
    _cat("cinnamon", "Cinnamon Bun", 4, FLUFFY, Bun, "A bun, you understand."),
    _cat("doctor", "Doctor Naptime", 4, FLUFFY, DoctorsOrders, "Plenty of sleep, and no more chicken."),
    _cat("marshmallow", "Marshmallow", 3, FLUFFY, Squishes, "He squishes most pleasingly."),
    _cat("toby", "Toby the Tubster", 1, FLUFFY, Large, "Toby is large. Toby has feelings about this."),
    _cat("carnage", "Maximum Carnage", 10, SCRAPPY, RuinsTheCouch, "The curtains are ruined."),
    _cat("stranger", "The Yowling Stranger", 9, SCRAPPY, Yowls, "The neighborhood weeps at 4 a.m."),
    _cat("eclipse", "Eclipse", 8, SCRAPPY, BlocksTheSun, "She likes the window. All of it."),
    _cat("kevin", "Loud Kevin", 7, SCRAPPY, Loud, "KEVIN."),
    _cat("earl", "The Bedraggled Earl", 5, SCRAPPY, EatsNextDoor, "Title intact. Dignity, less so."),
    _cat("eduardo", "One-Tooth Eduardo", 5, SCRAPPY, CloseEnough, "Eduardo has one tooth. It's enough."),
    _cat("mayhem", "Princess Mayhem the Fourth", 4, SCRAPPY, TradesPlaces, "The Mayhem dynasty endures."),
    _cat("hairball", "Hairball", 9, SCRAPPY, SpoilsTheBowl, "Nobody is hungry now."),
    _cat("phantom", "The Alley Phantom", 2, SCRAPPY, ComesBack, "She prefers the shadows anyway."),
    _cat("garyjunior", "Gary Junior", 2, SCRAPPY, Watches, "Gary's son. Gary's eye. (Different eye.)"),
    _cat("unobserved", "The Unobserved", 9, SNEAKY, NotEvenThePlace, "By the time you see this cat, it has already won."),
    _cat("inkblot", "Madam Inkblot", 6, SNEAKY, SacrificesWereMade, "Sacrifices were made."),
    _cat("twin", "The Penumbra Twin", 6, SNEAKY, BothWorlds, "She sleeps in both worlds."),
    _cat("knives", "Knives", 6, SNEAKY, DoNotPet, "Yes, the name fits. No, do not pet her."),
    _cat("dinners", "Two Dinners", 8, SNEAKY, TwoDinners, "Nobody has fed him. Ask anyone."),
    _cat("pancake", "Midnight Pancake", 5, SNEAKY, WakesSomebody, "The hours between 1 and 4 a.m. belong to Pancake."),
    _cat("delilah", "Jealous Delilah", 7, SNEAKY, Jealous, "Your couch looks softer."),
    _cat("burglar", "The Cat Burglar", 3, SNEAKY, Burgles, "She was never here. Neither was your cat."),
    _cat("whispertoes", "Whispertoes", 3, SNEAKY, LooksLikeNothing, "Looks like nothing. Bites like everything."),
    _cat("shadowloaf", "The Shadow Loaf", 1, SNEAKY, BestNotSteppedOn, "A loaf in the dark. Best not stepped on."),
)}


# ── Heads of the house ───────────────────────────────────────────────────────


class Karen(Head):
    couch_gives = 2
    text = f"Each cat on your couch makes the others {couch_gives} better, not 1."
    theirs = f"Each cat on their couch makes the others {couch_gives} better, not 1."
    short = f"Couch cats give {couch_gives}, not 1"


class Reginald(Head):
    keeps = SUNBEAM
    text = "Nothing goes wrong in the sunbeam: your cats lie down in yours even when they lose."
    theirs = "Nothing goes wrong in the sunbeam: their cats lie down in theirs even when they lose."
    short = "Losers keep the sunbeam"


class MayhemTheThird(Head):
    room = 3
    text = f"Your bowl holds {BOWL_HOLDS + room}."
    theirs = f"Their bowl holds {BOWL_HOLDS + room}."
    short = f"The bowl holds {BOWL_HOLDS + room}"


class Gary(Head):
    eyes = True
    text = "You always see their hand."
    theirs = "They always see your hand."
    short = "Sees the other hand"


class Greg(Head):
    hits_back = True
    after_loss = 2
    text = f"After you lose a trick you lead the next, and that cat is {after_loss} better."
    theirs = f"After they lose a trick they lead the next, and that cat is {after_loss} better."
    short = f"Loses: leads next, {after_loss} better"


class Zoomies(Head):
    their_sun = -1
    text = f"Nobody naps: their sunbeam is worth {SUN_POINTS + their_sun} a cat."
    theirs = f"Nobody naps: your sunbeam is worth {SUN_POINTS + their_sun} a cat."
    short = f"The other sunbeam pays {SUN_POINTS + their_sun}"


HEADS: dict[str, Head] = {h.key: h for h in (
    Karen("karen", "Karen the Dignified Calico", "She would like to speak to the manager."),
    Reginald("reginald", "Sir Reginald Loafington", "The loaf shall be loafed at length."),
    MayhemTheThird("mayhem3", "Princess Mayhem the Third", "Tiny tyrant."),
    Gary("gary", "Gary the One-Eyed Tabby", "The eye that remains sees enough."),
    Greg("greg", "Greg", "Greg is just Greg."),
    Zoomies("zoomies", "The 3 a.m. Zoomies", "Tonight, everyone is unhinged."),
)}


@dataclass(frozen=True)
class CatDeck:
    name: str
    line: str
    head: Head
    cats: tuple[Cat, ...]


def _deck(name: str, line: str, head: str, cats: str) -> CatDeck:
    return CatDeck(name, line, HEADS[head], tuple(CATS[key] for key in cats.split()))


DECKS: dict[str, CatDeck] = {d.name: d for d in (
    _deck("Couch Empire", "Fill the couch early and win everything after.", "karen",
          "mittens crumpet ottoman snuggles toby brigadier whiskers primadonna pomf biscuit inkblot duchess burglar bartholomew"),
    _deck("Naptime Tyrants", "Pile them up in the sunbeam, where nothing can go wrong.", "reginald",
          "bartholomew loafington landlord pomf marshmallow toby doctor biscuit whiskers tabitha duchess cinnamon knives delilah"),
    _deck("Snack Rush", "Eat more than anybody should.", "mayhem3",
          "snuggles cinnamon dinners kevin mayhem pomf eduardo earl whiskers brigadier carnage delilah toby eclipse"),
    _deck("Shadow Cats", "You see every cat they hold. They see a blanket.", "gary",
          "unobserved delilah twin knives whispertoes shadowloaf burglar eclipse pancake dinners mayhem phantom eduardo kevin"),
    _deck("Greg's Diary", "Lose well, then win big.", "greg",
          "tufts phantom knives crumpet cinnamon brigadier biscuit loafington pillow kevin hairball inkblot mayhem garyjunior"),
    _deck("Naptime Denial", "Their house is the one that suffers.", "zoomies",
          "eclipse hairball earl kevin inkblot landlord dinners phantom snuggles mayhem shadowloaf whispertoes stranger doctor"),
)}
