"""The forty cats of the house, the six heads and the six decks (``DECKS``). The rules are ``src/engine/cat_house.py``.

A cat is a number, a breed and one power. What the power does is one sentence, ``says``, beside the code that does it. In
it a sign stands before the words it stands for, ``{plate:+4}``: the signs alone, in their order, are the row under a cat
in the hand, and the sentence comes to who points at it, so that the two cannot differ. ``text`` is the same without signs.
``theirs`` is the same as the side across the table reads it on a cat that is not its own, wherever it names a side: "you"
is always who reads, and a sign with the hedge before it is always the house beyond.
WHEN comes first (it wins, loses, lies down, leads; no sign: always), then where, then what with its number. One sign is
one thing in the whole game; ``paint/marks.ts`` of the client draws them and holds the list. ``short`` is what stood under
a cat until 23 December 2026, when the owner asked for signs in place of sentences: no page shows it, and it is kept, for
only the owner takes anything out of a set. Each power is one cat's alone. A cat that is won lies in the winner's house,
whoever played it, and what it does there it does for the house it lies in.
"""
from __future__ import annotations

from dataclasses import dataclass

from src.engine.cat_house import (BOWL, COUCH, FLUFFY, FULL_SUN, PASS, SCRAPPY, SLEEK, SLEEK_LEADS, SNEAKY, SUN_POINTS,
                                  SUNBEAM, BOWL_HOLDS, Adds, Cat, Head, Power, cats_at, score)

BREED_SHORT = {  # the same in a few words, beside the patch each cat wears
    SLEEK: f"Leads: {SLEEK_LEADS} better",
    FLUFFY: "Loses: goes home",
    SCRAPPY: "Leads: smaller wins",
    SNEAKY: "Leads unseen",
}
BREED_TEXT = {
    SLEEK: f"{SLEEK_LEADS} better when it leads.",
    FLUFFY: "Too heavy to take: stays with its owner when it loses.",
    SCRAPPY: "When it leads, the smaller number wins.",
    SNEAKY: "Leads under a blanket: nobody sees it until it is answered.",
}


# ── Sleek ────────────────────────────────────────────────────────────────────


class SleepsForAll(Power):
    says = "{rosette}When he wins, {friend}the next cat of your deck comes to lie down beside him."
    theirs = "{rosette}When he wins, {friend:theirs}the next cat of their deck comes to lie down beside him."
    short = "Wins: brings a friend"

    def brings(self, h, t, side):
        return h.visit(side, t.place)


class Unimpressed(Power):
    says = "{hushed}The other cat wins or loses without its power. Once it lies down, that works again."
    short = "Ignores their power"
    quiets = True


class Rent(Power):
    rent = 1
    says = f"{{sofa:theirs}}While he is in your house, {{plate:+{rent} each}}you get {rent} point for each cat on their couch."
    theirs = f"{{sofa}}While he is in their house, {{plate:+{rent} each}}they get {rent} point for each cat on your couch."
    short = f"{rent} point per cat on their couch"
    adds = Adds(rent=rent)


class HasOpinions(Power):
    says = "{rosette}When he wins, {signpost}you pick where both cats go."
    theirs = "{rosette}When he wins, {signpost:theirs}they pick where both cats go."
    short = "Wins: you pick the place"
    picks = True


class Encore(Power):
    says = "{rosette}When she wins, {arrow}you lead the next round too."
    theirs = "{rosette}When she wins, {arrow:theirs}they lead the next round too."
    short = "Wins: you lead again"
    again = True


class ShowsTheDoor(Power):
    says = "{rosette}When she wins, you may move {head}one of your cats {signpost}to another place."
    theirs = "{rosette}When she wins, they may move {head:theirs}one of their cats {signpost:theirs}to another place."
    short = "Wins: move one of your cats"
    offers = ("Move {cat} to the {to}", "Move nobody")
    wants = "Move one of yours?"

    def asks(self, h, t):
        return [PASS] + [4 * cat + to for cat, place in cats_at(h, t.winner) for to in (0, 1, 2) if to != place]

    def chose(self, h, t, move):
        side, place = h.where(move >> 2)
        h.move(move >> 2, side, place, side, move & 3, sent_by=t.best)


class HerCouch(Power):
    each = 2
    says = f"{{sofa}}While she is on the couch, {{plate:{each} each}}every cat on it is worth {each} points."
    theirs = f"{{sofa:theirs}}While she is on their couch, {{plate:{each} each}}every cat on it is worth {each} points."
    short = f"Her couch: {each} points a cat"
    adds = Adds(on=COUCH, couch_each=each)


class Sits(Power):
    says = "{sofa:to}Win or lose, she sits on your couch."
    theirs = "{sofa:to theirs}Win or lose, she sits on their couch."
    short = "Always sits on your couch"

    def goes(self, h, t, side, place, won):
        return (t.winner if won else 1 - t.winner), COUCH


class Dignity(Power):
    consolation = 4
    says = f"{{torn}}When he loses, {{plate:+{consolation}}}you get {consolation} points."
    theirs = f"{{torn}}When he loses, {{plate:+{consolation}}}they get {consolation} points."
    short = f"Loses: {consolation} points"

    def lost(self, h, t, side):
        h.score_more(side, self.consolation, t.other)


class Treasure(Power):
    worth = 5
    says = f"{{plate:+{worth}}}{worth} points to the house she lies in."
    short = f"{worth} points where she lies"
    adds = Adds(points=worth)


# ── Fluffy ───────────────────────────────────────────────────────────────────


class Admired(Power):
    says = "{rosette}When she wins, {plate:+1 each}1 point for each cat already lying there."
    short = "Wins: 1 point per cat there"

    def won(self, h, t, side):
        h.score_more(side, h.totals[side][t.place], t.best, among=True)


class GuardsTheBowl(Power):
    room = 2
    says = f"{{room:+{room}}}The bowl he eats at holds {room} more."
    short = f"His bowl holds {room} more"
    adds = Adds(on=BOWL, room=room)


class Kneads(Power):
    gift = 3
    says = f"{{nap}}When he lies down, {{gift:+{gift}}}your next cat is {gift} better."
    theirs = f"{{nap}}When he lies down, {{gift:+{gift}}}their next cat is {gift} better."
    short = f"Lies down: your next cat +{gift}"

    def lands(self, h, side, place, cat):
        h.next[side] += self.gift


class Furniture(Power):
    more = 2  # than another cat on that couch
    says = f"{{sofa}}On the couch {{brass:+{1 + more}}}he makes your cats {1 + more} better, not 1."
    theirs = f"{{sofa:theirs}}On their couch {{brass:+{1 + more}}}he makes their cats {1 + more} better, not 1."
    short = f"On the couch: +{1 + more}, not +1"
    adds = Adds(on=COUCH, couch_better=more)

    def told(self, head, mine):
        """With a head whose cats on the couch give more, he gives more too (a player read 3 where he gave 4, 2026-12-27)."""
        return super().told(head, mine).replace("not 1.", f"not {head.couch_gives}.").replace(f"{1 + self.more}", f"{head.couch_gives + self.more}")


class Wronged(Power):
    anger = 4
    says = f"{{behind}}While you are behind, {{brass:+{anger}}}she is {anger} better."
    theirs = f"{{behind:theirs}}While they are behind, {{brass:+{anger}}}she is {anger} better."
    short = f"+{anger} while you are behind"

    def better(self, h, cat, side, place, leads, other):
        return self.anger if score(h, side) < score(h, 1 - side) else 0


class LongLoaf(Power):
    more = 1
    says = f"{{sun}}In his sunbeam, {{head:{FULL_SUN}}}once {FULL_SUN} cats lie there, {{plate:+{more} each}}each is worth {more} more."
    short = f"{FULL_SUN} in his sun: {SUN_POINTS + more} each"
    adds = Adds(on=SUNBEAM, sun_full=more)


class Bun(Power):
    worth = 5
    says = f"{{dish}}At the bowl {{plate:{worth}}}he is worth {worth}, sick or not."
    short = f"{worth} at the bowl, sick or not"
    adds = Adds(own_points=worth)


class DoctorsOrders(Power):
    says = "{nap}When he lies down, everyone at {dish}your bowl goes {sun:to}to the sunbeam."
    theirs = "{nap}When he lies down, everyone at {dish:theirs}their bowl goes {sun:to theirs}to the sunbeam."
    short = "Lies down: your bowl moves to the sun"

    def lands(self, h, side, place, cat):
        for eater in h.lie[side][BOWL][:]:
            h.move(eater, side, BOWL, side, SUNBEAM, sent_by=cat)


class Squishes(Power):
    each = 2
    says = f"{{brass:+{each} each}}{each} better for each of your cats already lying there."
    theirs = f"{{brass:+{each} each}}{each} better for each of their cats already lying there."
    short = f"+{each} per cat of yours there"

    def better(self, h, cat, side, place, leads, other):
        return self.each * h.totals[side][place]


class Large(Power):
    says = "{head:2}Counts as two cats."
    short = "Counts as two"
    adds = Adds(counts=2)


# ── Scrappy ──────────────────────────────────────────────────────────────────


class RuinsTheCouch(Power):
    says = "{nap}When he lands {sofa}on a couch, {off:all}everyone else runs off it."
    short = "Clears the couch he lands on"
    does = "drives"

    def lands(self, h, side, place, cat):
        if place == COUCH:
            for other in h.lie[side][COUCH][:]:
                if other != cat:
                    h.leave(other, side, COUCH, sent_by=cat)


class Yowls(Power):
    worse = 3
    says = f"Whichever house he lives in, {{quilt}}the cats of its hand are {{brass:-{worse}}}{worse} worse."
    short = f"Where he lives, cats are {worse} worse"
    adds = Adds(better=-worse)


class BlocksTheSun(Power):
    less = 1
    says = f"{{sun}}The sunbeam she lies in is worth {{plate:-{less} each}}{less} less a cat."
    short = f"Her sunbeam pays {less} less"
    adds = Adds(on=SUNBEAM, sun_each=-less)


class Loud(Power):
    says = "{nap}When he lies down, {on}the others there run on to the next place."
    short = "Lies down: the others there move on"
    does = "drives"

    def lands(self, h, side, place, cat):
        for other in h.lie[side][place][:]:
            if other != cat:
                h.move(other, side, place, side, (place + 1) % 3, sent_by=cat)


class EatsNextDoor(Power):
    says = "{rosette}When he wins, you may send all you take home to eat {dish:to theirs}at their bowl."  # not "both cats": a heavy one stays with its owner (a player, 2026-12-29)
    theirs = "{rosette}When he wins, they may send all they take home to eat {dish:to}at your bowl."
    short = "Wins: send both to their bowl"
    offers = ("Send {both} to their bowl", "Take {both} home")
    wants = "To their bowl?"

    def asks(self, h, t):
        home = [cat for cat in (t.best, t.other) if (h.where(cat) or (None,))[0] == t.winner]  # one may have run off
        return [PASS, 4 * home[0]] if home else [PASS]

    def chose(self, h, t, move):
        for cat in (t.other, t.best):
            home = h.where(cat)
            if home is not None and home[0] == t.winner:
                h.move(cat, *home, 1 - t.winner, BOWL, sent_by=t.best)


class CloseEnough(Power):
    close = 3
    says = f"{{brass:±{close}}}When it is close, {close} apart or less, {{rosette}}he wins."
    short = f"Wins if {close} apart or less"

    def claims(self, mine, theirs):
        return abs(mine - theirs) <= self.close


class TradesPlaces(Power):
    #: So many of your own have to lie there: a trade needs something to give, and both see it a round before. Without it her trade was the
    #: largest swing in every third match, for nothing, and nobody could answer it (2026-12-29).
    needs = 2
    says = f"{{rosette}}When she wins where {{head:{needs}}}{needs} or more of your cats lie, {{swap}}first trade every cat there with theirs."
    theirs = f"{{rosette}}When she wins where {{head:{needs} theirs}}{needs} or more of their cats lie, {{swap}}they first trade every cat there with yours."
    short = f"Wins with {needs} there: swaps that place with theirs"

    def won(self, h, t, side):
        if h.totals[side][t.place] < self.needs:
            return
        place, mine, theirs = t.place, h.lie[side][t.place][:], h.lie[1 - side][t.place][:]
        for cat in mine:
            h.move(cat, side, place, 1 - side, place, sent_by=t.best)
        for cat in theirs:
            h.move(cat, 1 - side, place, side, place, sent_by=t.best)


class SpoilsTheBowl(Power):
    fewer = 2
    says = f"{{room:-{fewer}}}The bowl it lies at holds {fewer} fewer."
    short = f"Its bowl holds {fewer} fewer"
    adds = Adds(on=BOWL, room=-fewer)


class ComesBack(Power):
    says = "{torn}When she loses, {quilt:to}she comes back to your hand."
    theirs = "{torn}When she loses, {quilt:to theirs}she comes back to their hand."
    short = "Loses: back to your hand"

    def goes(self, h, t, side, place, won):
        return (side, place) if won else None


class Watches(Power):
    says = "{peek}While he is in your house, you see their hand."
    theirs = "{peek:quilt}While he is in their house, they see your hand."
    short = "In your house: you see their hand"
    adds = Adds(eyes=1)


# ── Sneaky ───────────────────────────────────────────────────────────────────


class NotEvenThePlace(Power):
    says = "{arrow}When she leads, {secret}the place is a secret too."
    short = "Leads: the place is secret too"
    hides_place = True


class SacrificesWereMade(Power):
    price = 4
    says = f"{{rosette}}When she wins, {{off}}you may send one of your cats away {{plate:+{price}}}for {price} points."
    theirs = f"{{rosette}}When she wins, {{off:theirs}}they may send one of their cats away {{plate:+{price}}}for {price} points."
    short = f"Wins: a cat of yours for {price} points"
    offers = ("Send {cat} away", "Keep them all")
    wants = "Send one away?"

    def asks(self, h, t):
        return [PASS] + [4 * cat for cat, _ in cats_at(h, t.winner)]

    def chose(self, h, t, move):
        side, place = h.where(move >> 2)
        h.leave(move >> 2, side, place, sent_by=t.best)
        h.score_more(side, self.price, t.best)


class BothWorlds(Power):
    says = "{sofa:also}Counts on your couch as well, wherever she lies."
    theirs = "{sofa:also theirs}Counts on their couch as well, wherever she lies."
    short = "Counts on your couch as well"
    adds = Adds(couch_too=True)


class DoNotPet(Power):
    says = "{torn}When she loses, {off:theirs}the cat that beat her runs off."
    theirs = "{torn}When she loses, {off}your cat that beat her runs off."
    short = "Loses: the winner runs off"
    does = "drives"
    leaves_with_winner = True


class WakesSomebody(Power):
    says = "{rosette}When she wins, you may wake {head}one of your cats: {quilt:to}it goes to your hand."
    theirs = "{rosette}When she wins, they may wake {head:theirs}one of their cats: {quilt:to theirs}it goes to their hand."
    short = "Wins: take one cat back"
    offers = ("Wake {cat}", "Let them sleep")
    wants = "Wake one of yours?"

    def asks(self, h, t):
        return [PASS] + [4 * cat for cat, _ in cats_at(h, t.winner)]

    def chose(self, h, t, move):
        h.wake(move >> 2, *h.where(move >> 2))


class TwoDinners(Power):
    says = "{both}Eats at both houses: counts at that place on both sides."
    short = "Counts in both houses"
    adds = Adds(both=True)


class Jealous(Power):
    says = "{sofa:theirs none}While she is in your house, their couch helps nobody."
    theirs = "{sofa:none}While she is in their house, your couch helps nobody."
    short = "In your house: their couch is off"
    adds = Adds(hush=1)


class Burgles(Power):
    says = "{rosette}When she wins, {steal}take one cat from their house."
    theirs = "{rosette}When she wins, {steal:theirs}they take one cat from your house."
    short = "Wins: steal a cat"
    does = "takes"
    offers = ("Take {cat} from their {place}", "Take nobody")
    wants = "Take one of theirs?"

    def asks(self, h, t):
        return [4 * cat for cat, _ in cats_at(h, 1 - t.winner)] + [PASS]

    def chose(self, h, t, move):
        side, place = h.where(move >> 2)
        h.move(move >> 2, side, place, t.winner, place, sent_by=t.best)


class LooksLikeNothing(Power):
    leading = 11
    says = f"{{arrow}}When she leads, {{brass:{leading}}}she is {leading}."
    short = f"{leading} when she leads"

    def better(self, h, cat, side, place, leads, other):
        return self.leading - h.cats[cat].number if leads else 0


class BestNotSteppedOn(Power):
    big = 8
    says = f"{{brass:{big}+ theirs}}Against a cat of {big} or better {{rosette}}she wins."
    theirs = f"{{brass:{big}+}}Against your cat of {big} or better {{rosette}}she wins."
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
    says = f"{{sofa}}Each cat on your couch {{brass:+{couch_gives} each}}makes the others {couch_gives} better, not 1."
    short = f"Couch cats give {couch_gives}, not 1"
    theirs = f"{{sofa:theirs}}Each cat on their couch {{brass:+{couch_gives} each}}makes the others {couch_gives} better, not 1."


class Reginald(Head):
    keeps = SUNBEAM
    says = "Nothing goes wrong in {sun}the sunbeam: {home}your cats lie down in yours even when they lose."
    short = "Losers keep the sunbeam"
    theirs = "Nothing goes wrong in {sun:theirs}the sunbeam: {home}their cats lie down in theirs even when they lose."


class MayhemTheThird(Head):
    room = 3
    says = f"{{room:{BOWL_HOLDS + room}}}Your bowl holds {BOWL_HOLDS + room}."
    short = f"The bowl holds {BOWL_HOLDS + room}"
    theirs = f"{{room:{BOWL_HOLDS + room} theirs}}Their bowl holds {BOWL_HOLDS + room}."


class Gary(Head):
    eyes = True
    says = "{peek}You always see their hand."
    short = "Sees the other hand"
    theirs = "{peek:quilt}They always see your hand."


class Greg(Head):
    hits_back = True
    after_loss = 2
    says = f"{{torn}}After you lose a round {{arrow}}you lead the next, {{gift:+{after_loss}}}and that cat is {after_loss} better."
    short = f"Loses: leads next, {after_loss} better"
    theirs = f"{{torn:theirs}}After they lose a round {{arrow:theirs}}they lead the next, {{gift:+{after_loss}}}and that cat is {after_loss} better."


class Zoomies(Head):
    their_sun = -1
    says = f"Nobody naps: {{sun:theirs}}their sunbeam is worth {{plate:{their_sun} each}}{-their_sun} less a cat."
    short = f"The other sunbeam pays {SUN_POINTS + their_sun}"
    theirs = f"Nobody naps: {{sun}}your sunbeam is worth {{plate:{their_sun} each}}{-their_sun} less a cat."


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
    _deck("Couch Empire", "Get cats onto your couch first. Each one there adds 2 to the number of your other cats, so you win more rounds.", "karen",
          "mittens crumpet ottoman snuggles toby brigadier whiskers primadonna unobserved twin inkblot duchess burglar bartholomew"),
    _deck("Naptime Tyrants", "Fill the sunbeam: 2 points for each cat, and there your cats come home even when they lose.", "reginald",
          "bartholomew loafington landlord pomf marshmallow toby doctor biscuit whiskers cinnamon crumpet snuggles knives delilah"),
    _deck("Snack Rush", "Win rounds for the bowl. It gives the most points, and yours feeds 7 cats before they get sick.", "mayhem3",
          "snuggles cinnamon dinners kevin mayhem pomf landlord biscuit whiskers brigadier carnage delilah toby eclipse"),
    _deck("Shadow Cats", "You see their hand, so you know which rounds you can win. Your cats steal, hide and come back.", "gary",
          "unobserved landlord snuggles knives whispertoes shadowloaf burglar eclipse pancake tufts mayhem phantom eduardo doctor"),
    _deck("Greg's Diary", "Lose a round with a cat that is good at losing. In the next one you play first, and your number is 2 higher.", "greg",
          "tufts phantom knives crumpet cinnamon brigadier inkblot loafington pillow kevin burglar tabitha mayhem garyjunior"),
    _deck("Naptime Denial", "Spoil their house: the sunbeam gives them 1 point a cat, and an overfull bowl costs them points.", "zoomies",
          "eclipse hairball earl kevin inkblot landlord dinners phantom snuggles mayhem shadowloaf whispertoes stranger doctor"),
)}
