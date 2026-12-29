"""What people ask about the creatures, charms and places of Kindling while they play.

What a creature can become and how to reach a form is made out of ``Book.grows`` and ``Card.needs`` for all of them alike;
``_BETTER`` adds which one is good for what.
"""
from __future__ import annotations

from src.cards.kindling import BOOK, DECKS
from src.cards.kindling.decks import Deck
from src.engine.kindling_core import ANY, KIN, LIGHTS, Card
from src.wiki.about import Row, in_general, listed

_CARDS = [c for c in BOOK.cards.values() if c.kind == KIN]


def _lights(card: Card) -> str:
    """"3 ember and 1 more of any kind"."""
    parts = [f"{card.needs.count(x)} {x}" for x in LIGHTS if x in card.needs]
    return listed(parts + [f"{card.needs.count(ANY)} more of any kind"] * (ANY in card.needs))


def _small_ones(form: Card) -> list[str]:
    """The names of the small ones it comes from."""
    return [c.name for c in _CARDS if c.size == 1 and form.id in {f.id for f in BOOK.grows.get(c.id, ())}]


# which of its grown forms is good for what, by the family
_BETTER = {
    "Dragonets": "Skyfork also hits the bench, Stormchaser is for a turn in which you feed several cards.",
    "Orchard": "Twinbough heals all of yours every turn, and can stay on the bench for it. Leaffall hits harder at once.",
    "Fen": "Rustguard bears the most and costs one candle less. Fenwarden is better while ghosts of yours lie there.",
    "Crawlers": "Drainsting hurts whoever attacks it. Webmother keeps their front from stepping back, and can do that from the bench.",
    "Night Flyers": "Coinfang draws a card with each attack. Moonwing leaves the front after his.",
    "Hoods": "Maskling hits as hard as the hardest of theirs. Dreamthief eats a ghost every turn.",
    "Tent": "Ringmistress makes your small ones stronger, best from the bench. Jack of Knives hits harder, and goes back to your hand after it.",
    "Red Table": "Chainhound attacks with a single light and loses it. Redeye hits harder the more he is hurt.",
    "Chicks": "Helmbeak hits hard in the turn he comes to the front. Sunplume lets all of yours step back for nothing.",
}


def _forms(forms: tuple[Card, ...]) -> str:
    return ", or ".join(f"{f.name} with {_lights(f)}" for f in forms)


def _becomes(card: Card) -> Row:
    forms = BOOK.grows[card.id]
    which = f" {_BETTER[card.family]}" if len(forms) > 1 else ""
    return (card.name, f"What can {card.name} become?", f"{_forms(forms)}.{which} After that {_forms(BOOK.grows[forms[0].id])}.",
            f"what does {card.name} grow into", f"which form for {card.name}", f"what should i feed {card.name}", f"what does {card.name} evolve to",
            *([f"{forms[0].name} or {forms[1].name}"] if len(forms) > 1 else []))


def _reached(form: Card) -> Row:
    small = listed(_small_ones(form) or _small_ones(BOOK.cards[form.after[0]]), "or")
    if form.size == 2:
        how = f"Feed {small} until it holds {_lights(form)}. Then press the shadow behind it."
    else:
        before = listed([BOOK.cards[c].name for c in form.after], "or")
        how = (f"It grows out of {before}, once that one holds {_lights(form)}. Begin with {small}: the lights stay each time it grows. "
               "A creature grows once a turn, so it takes two turns.")
    return (form.name, f"How do I get {form.name}?", how, f"how do i make {form.name}", f"where does {form.name} come from", f"lights for {form.name}")


#: A row by hand says what to do about them.
_OWN_WAY = ("Grandroot",)
_WORDS = ("no", "one", "two", "three", "four", "five", "six", "seven")


def _always(form: Card, what: str) -> int:
    return sum(d.n for p in form.powers if p.when == "always" for d in p.does if d.op == what)


def _heals(form: Card) -> bool:
    return any(d.op == "heal" and d.who in ("self", "mine", "front") for does in (*(p.does for p in form.powers), *(a.does for a in form.attacks)) for d in does)


def attacks(form: Card, hard: int) -> int:
    """So many attacks for this much bring it down."""
    each = hard - _always(form, "hide") - _always(form, "all hide")
    return -(-form.health // each) if each > 0 else 0


def beaten() -> list[Card]:
    return [c for c in _CARDS if c.name not in _OWN_WAY]


def _beat(form: Card) -> Row:
    small, large = attacks(form, 2), attacks(form, 4)
    less = _always(form, "hide") + _always(form, "all hide")
    says = [f"It has {form.health} health" + (f", and every attack does {less} less to it." if less else ", and damage stays on it."),
            (f"One attack for {form.health + less} brings it down" if large == 1 else f"{_WORDS[large].capitalize()} attacks for 4 bring it down")
            + (f", or {_WORDS[small]} for 2." if small > 1 and form.size == 1 else ".")]
    if less:
        says.append("Firecracker does its full 2.")
    if back := _always(form, "sting"):
        says.append(f"Whoever attacks it takes {back}.")
    if _heals(form):
        says.append("It can heal, so do not leave it alone in between.")
    if form.size == 1:
        forms = BOOK.grows.get(form.id, ())
        says.append(f"Do it before it grows: as {listed([f.name for f in forms], 'or')} it has {min(f.health for f in forms)} health{' or more' if len({f.health for f in forms}) > 1 else ''}." if forms else "It never grows.")
    else:
        gone = form.size - _always(form, "dim")
        says.append(f"Keep a small one of yours in front meanwhile: if it falls, only one candle goes out. When {form.name} falls, {_WORDS[gone]} {'does' if gone == 1 else 'do'}.")
    return (form.name, f"How do I beat {form.name}?", " ".join(says), f"what beats {form.name}", f"what kills {form.name}", f"how do i fell {form.name}", f"how do i kill {form.name}", f"how do i get rid of {form.name}")


def _crystal(card: Card) -> Row:
    forms = [f for f in _CARDS if f.size == 2 and set(card.lights) <= set(f.needs)]
    small = list(dict.fromkeys(n for f in forms for n in _small_ones(f)))
    return (card.name, f"What is {card.name} good for?", f"Fed to a creature it gives two lights at once, {listed(card.lights)}, where any other card gives one. "
            f"Both help {listed(small)} to grow. By itself it does nothing.",
            f"what does {card.name} do", f"who should get {card.name}", f"when do i feed {card.name}")


def _raised(deck: Deck) -> Row:
    """The larger forms are among no deck's forty, so its page did not name them (a new player, 2026-12-27)."""
    alike: dict[tuple[Card, ...], list[str]] = {}
    for card in deck.counts:
        if forms := BOOK.grows.get(card):
            alike.setdefault(tuple(forms), []).append(BOOK.cards[card].name)
    says = [f"{listed(small)} {'becomes' if len(small) == 1 else 'become'} {listed([f.name for f in forms], 'or')}, and after that {listed([f.name for f in BOOK.grows[forms[0].id]], 'or')}." for forms, small in alike.items()]
    return (f"d:{deck.id}", f"What do the creatures of {deck.name} become?", f"{' '.join(says)} You draw none of the larger ones: a small one grows into them on the table.",
            f"where are the big creatures of {deck.name}", f"what can {deck.name} grow", f"large creatures of {deck.name}")


def _wins(deck: str, plan: str, *also: str) -> Row:
    """The page of these three decks did not say how one wins with them (a new player, 2026-12-29); of the others a way to win in `hints/kindling.json` says it."""
    return (f"d:{deck}", f"How do I win with {DECKS[deck].name}?", plan, f"{DECKS[deck].name} plan", f"tips for {DECKS[deck].name}", f"i always lose with {DECKS[deck].name}", *also)


def about() -> list[Row]:
    return in_general([
        *(_becomes(c) for c in _CARDS if c.size == 1 and c.id in BOOK.grows),
        *(_reached(c) for c in _CARDS if c.size > 1),
        *(_beat(c) for c in beaten()),
        *(_raised(d) for d in DECKS.values()),
        _wins("fen", "Stand small creatures in front that you can spare, and leave a few ghosts on the table. The Wake feeds one to a creature besides the card you feed that turn. "
              "Grow The Fen King when three or more ghosts lie there, theirs or yours: he is fed all of them as he comes, and his attack does 2 more damage for each haunt he carries. With three it does 11.",
              "how does the fen king win", "when do i grow the fen king"),
        _wins("thieves", "Take the light they need next. Snitch takes the newest one of whoever it attacks, and Light Fingers moves two of theirs to one of your creatures. "
              "Homesick makes a vast creature a grown one again. Meanwhile grow Nobody on your bench: his attack does 6 damage, and the enemy in front goes back one size.",
              "how do the thieves win", "how do i keep them small"),
        _wins("storm", "Keep Bellows and Storm Glass until you can use them in one turn. Sizzle does 1 damage to the enemy in front each time it is fed. As Stormchaser it lets you feed one more card, "
              "and does more damage for each you have fed. A Monsoon Wyrm draws you a card for each one you feed it.",
              "how does the storm win", "how do i feed many cards in one turn"),
        *(_crystal(c) for c in BOOK.cards.values() if len(c.lights) > 1),

        # Dragonets
        ("Sizzle", "When does Sizzle do its 1 damage?", "Each time you feed Sizzle, on the bench too: the enemy in front takes 1. With Bellows you can feed it three cards in one turn. Once it has grown it no longer does that.",
         "sizzle 1 damage", "sizzle on the bench", "what does the small dragon do"),
        ("Skyfork", "Whom does Skyfork hit on the bench?", "Any one of theirs, for 2, in the same attack that hits the one in front. What adds to an attack or takes off it does so with these 2 as well. While Acornguard stands in front, their bench is safe.",
         "skyfork bench damage", "forked lightning two targets", "can my dragon hit the ones behind"),
        ("Stormchaser", "What counts for Stormchaser’s attack?", "Every card and ghost you have fed this turn, to whomever: 1 more damage each. In the turn it becomes Stormchaser you may feed one card more. So feed first, then attack.",
         "chase the storm damage", "stormchaser feed more", "how do i make stormchaser stronger"),
        ("Furnace Wyrm", "Can Furnace Wyrm burn everything every turn?", "Only if you bring it 2 new lights each time: Burn Everything asks for 4 and loses 2. One Storm Glass a turn is enough. In between it can use Stoke, which asks for 2 lights and loses none.",
         "can the red dragon do the 12 every turn", "burn everything again next turn", "does furnace wyrm lose its lights", "red dragon big attack every turn", "the stronger attack of the dragon is grey now"),
        ("Furnace Wyrm", "Furnace Wyrm or Monsoon Wyrm?", "Furnace Wyrm to bring down one large creature: 12 damage with 4 lights, and already 5 with 2. Monsoon Wyrm when small or hurt ones wait on their bench: 6 in front and 2 to each of the others. It also draws you a card whenever you feed it.",
         "which wyrm is better", "which dragon should i take", "red dragon or blue dragon"),
        ("Monsoon Wyrm", "When does Monsoon Wyrm draw a card?", "Each time you feed it, on the bench too, and a ghost counts as well. With Bellows that is three cards in one turn.",
         "monsoon wyrm draw", "feed the blue dragon"),

        # The workbench
        ("Bookdrop", "How do I use Bookdrop’s power?", "Press it, once a turn: a card of your hand goes under your deck and you draw another. It works on the bench and in the turn it came, and is not your feeding.",
         "bookdrop swap a card", "change a card in my hand", "put a card under my deck", "get rid of a bad card"),
        ("Windup", "Why does Windup do 0?", "It does 1 damage for each light it holds, and it holds none yet. Feed it, and the number goes up. While it is 0, nothing else makes the attack stronger, not even Temper.",
         "clockwork bear has a 0 on his paw", "there is a 0 on the paw", "my creature does 0 damage", "windup does nothing"),
        ("Cogbubble", "What is Cogbubble’s power good for?", "Once a turn one of your creatures gives its newest light to another one, also while Cogbubble sits on the bench. So a light can go where it finishes a form. It is not your feeding.",
         "move a light from one to another", "cogbubble from the bench"),
        ("The Clockwright", "What can The Clockwright take back?", "One card from your used pile: a charm you played, or a card you fed to somebody. A crystal is good for the next feeding, Deep Breath when your hand is empty.",
         "rewind which card", "get a used card back", "take a card from the used pile"),
        ("Lady Glasswater", "What does Lady Glasswater wash away?", "The 2 newest lights of the enemy in front, after 7 damage. It keeps its form, but a large one then often cannot attack or step back.",
         "glasswater lights", "wash away"),
        ("The Clockwright", "The Clockwright or Lady Glasswater?", "Both do 7 damage with 4 lights. Lady Glasswater against a large creature, because it loses 2 lights and mostly cannot hit back. The Clockwright when you miss a card you have used.",
         "which vast one for cogbubble", "clockwright vs glasswater"),

        # The orchard
        ("Twiglet", "Why does Twiglet get no more light?", "It finds a leaf light only on the bench, and only while it holds none. So lay it on the bench and let it find the first one before you feed it.",
         "twiglet has no light", "twiglet in front gets no light", "twiglet light every turn", "should i feed twiglet"),
        ("Twinbough", "Does Twinbough heal from the bench?", "Yes. At the start of your turn each of your creatures heals 1, wherever Twinbough stands, and two of them heal 2. Its attack does 1 more for each creature on your bench.",
         "twinbough on the bench", "heal all my creatures every turn"),
        ("Leaffall", "Must Leaffall give a light away?", "Yes, as long as somebody sits on your bench: with each attack its newest light goes to one of them. The attack asks for 2, so feed it again before the next one.",
         "leaffall lost its light", "scatter light"),
        ("Threesister", "How much damage does Threesister do?", "2, and 2 more for each creature on your bench, so 10 when it is full. Each of your creatures then heals 2.",
         "three songs damage", "threesister does little damage"),
        ("Grandroot", "How do I beat Grandroot?", "It has 18 health and heals 3 with each attack. Take its lights, with Pinch the Wick for example: with fewer than 3 it neither attacks nor heals. The Quiet Judge fells it in one blow once it is hurt. Undertow and Follow the Lantern do nothing while it stands in front.",
         "the big tree wont die", "grandroot heals all the time", "pull grandroot off the front", "undertow does not work on the tree", "beat the tree with 18 health"),
        ("Grandroot", "Threesister or Grandroot?", "Threesister hits harder, up to 10 with a full bench, and heals everybody. Grandroot is harder to bring down, attacks with 3 lights and not 4, and cannot be pulled off the front. But it only does 5.",
         "which tree is better", "which vast tree"),

        # The reading room
        ("Quillkit", "When do I draw for Quillkit?", "Once, as it grows: 2 cards, also when it grows on the bench or through Sudden Spring.",
         "quillkit draw", "quillkit 2 cards"),
        ("Gatepaw", "Whom does Gatepaw protect?", "All of your creatures, also while it sits on the bench: each attack does 1 less to them, and 2 less with two Gatepaws. That goes for whatever an attack hits, on the bench too. It does nothing against charms, burns and what a power does.",
         "gatepaw on the bench", "why does my attack do 1 less"),
        ("The Quiet Judge", "Why did The Quiet Judge fell my creature in one blow?", "It was hurt already. The Quiet Judge fells whoever is hurt, however much health is left, and no shield helps. To an unhurt one it does only 4. So heal yours fully with Mending, or put one without a scratch in front.",
         "lost my tree in one hit to that judge", "judge killed my 18 health creature", "how do i beat the quiet judge", "how does verdict work", "protect against the judge"),
        ("The Quiet Judge", "The Quiet Judge or Nightreader?", "The Quiet Judge against large creatures: once they are hurt, one blow is enough. Nightreader while you hold many cards: 2 damage and 1 for each of them, with 3 lights and not 4.",
         "judge or nightreader", "which vast cat"),
        ("Nightreader", "When does Nightreader draw a card?", "At the start of your turn, but only while he sits on the bench. In front he draws none, and there each card in your hand is 1 more damage.",
         "nightreader does not draw", "nightreader damage"),

        # The fen
        ("Mossling", "Who gets Mossling’s lights?", "Whoever comes to the front after it, when it falls in front: all its lights, and its ghost lies there besides. On the bench it does not work. With Bad Bargain you can make it happen yourself.",
         "mossling fell and where are the lights", "mossling lights on the bench", "mossling and bad bargain"),
        ("Fenwarden", "Which ghosts count for Fenwarden?", "Those of your own creatures, as long as they lie on the table: 1 more damage for each. Once somebody has eaten one, it counts no more.",
         "fenwarden ghosts", "old names damage"),
        ("Rustguard", "How many candles does Rustguard cost?", "One, though it is grown. When it has become a vast one, three go out as always.",
         "rustguard candle fewer", "only one candle went out for a grown one", "killed a grown one and only 1 candle went out", "only one candle went out for a big one", "why did only one candle go out", "it was grown and just one candle"),
        ("The Fen King", "Does The Fen King eat ghosts every turn?", "No, only as he becomes The Fen King: all that lie on the table, yours and theirs, with their lights and haunts. Each haunt is 2 more damage. Later ghosts you feed him one by one. So wait with him until several lie there.",
         "fen king ghosts again", "when should i grow the fen king", "fen king damage", "fen king ate all ghosts"),
        ("The Fen King", "The Fen King or Mirewyrm?", "The Fen King when several ghosts lie on the table: he does 5, and 2 more for each haunt. Mirewyrm without ghosts: it does 2, and 1 more for each light it holds, and attacks with 3 lights already.",
         "which vast one for the fen", "fen king vs mirewyrm"),
        ("Mirewyrm", "Does a candle go out when Mirewyrm swallows one of mine?", "No. It takes all the lights of that creature and heals 4. No ghost is left, and you draw no card for it. Best is one that would fall anyway.",
         "mirewyrm swallow my own creature", "should mirewyrm eat my creature", "mirewyrm power"),

        # Crawlers
        ("Eightlet", "How do I get free from Eightlet’s web?", "On your next turn the one in front cannot step back, and Slip Away or Changing of the Guard do not help either. With Sunplume there it is free, and Capelet’s power still changes it. After that turn it is over.",
         "eightlet web", "my creature is held what can i do", "stuck in front by the spider", "slip away does not work while held"),
        ("Munch", "When does Munch heal?", "Each time you feed it: 3, in front or on the bench. Second Helping feeds it twice, so it heals 6, and The Wake counts too.",
         "munch heal", "munch and second helping"),
        ("Drainsting", "Why did I lose health when I attacked?", "Drainsting and Musketeer do 2 damage to whoever attacks them, and somebody who carries the haunt Sting does 1. It happens with every blow. What hits by a power or a charm is not stung.",
         "my creature got hurt by attacking", "attacked the scorpion and took damage", "they hurt me on my own attack", "who hits back"),
        ("Webmother", "How do I get away from Webmother?", "As long as she is on their side, on the bench too, the one in front cannot step back. Slip Away and Changing of the Guard still change it, and so does Capelet. With Sunplume all of yours step back as always.",
         "webmother holds me", "cannot step back because of the spider woman", "webmother on the bench"),
        ("The Carrion Priest", "What does The Carrion Priest get when somebody falls?", "It heals 2 and you draw a card, for every creature that falls, yours or theirs, also while it sits on the bench. Its attack does 1 more for each of your candles that is out.",
         "carrion priest draw", "carrion priest on the bench", "last rites damage"),

        # Night flyers
        ("Flitter", "What is Flitter’s power good for?", "Not much: every small creature steps back without losing a light. Flitter is good because Moonwing and Coinfang come from it, and its ghost brings the haunt Fang, which heals.",
         "flitter steps back for free", "flitter power"),
        ("Moonwing", "Who comes to the front after Moonwing’s attack?", "One from your bench, whom you choose as you attack. It costs no light, and they then have that one in front of them and not Moonwing. With an empty bench he stays.",
         "hit and run", "moonwing goes to the bench", "moonwing swaps after attacking"),
        ("Coinfang", "Moonwing or Coinfang?", "Coinfang does 4 and draws you a card with each attack. Moonwing does 5 and then goes to the bench, where nothing hits him, so he is good when a small one can take his place.",
         "coinfang draw a card", "collect"),
        ("Count Hush", "How much does Count Hush heal?", "As much as his attack took, so 6 mostly. The enemy in front falls asleep and cannot attack or step back on its next turn, unless it grows.",
         "hush attack", "count hush puts to sleep", "how do i beat count hush"),

        # Hoods
        ("Snitch", "Which light does Snitch take?", "The newest one of the enemy in front, with every attack, and Snitch keeps it. If they hold none, it only does its 2 damage.",
         "snitch stole my light", "steal a light", "pickpocket"),
        ("Capelet", "Does Capelet’s power count as stepping back?", "No. Once a turn it brings one from your bench to the front, from the bench as well, for no light, and you can still step back besides. It works even when your front is held.",
         "capelet change twice", "capelet power", "change the front twice in a turn"),
        ("Maskling", "How much damage does Maskling do?", "As much as the hardest attack of any of theirs, in front or on the bench, even one they lack the lights for. What makes theirs stronger only sometimes does not count.",
         "borrowed face damage", "maskling number changes", "how hard does maskling hit"),
        ("Dreamthief", "Can I feed a card when Dreamthief has eaten a ghost?", "Yes, its power is not your feeding. Once a turn it eats a ghost of either side, on the bench too. Each haunt it carries makes its attack 2 stronger.",
         "dreamthief ghost every turn", "dreamthief power", "dreamthief damage"),
        ("Nobody", "What does Nobody do to a large creature?", "6 damage, and then it goes back one size and keeps all its damage. If that is too much for the smaller form, it falls, and only the candles of the smaller form go out.",
         "nobody shrinks my creature", "forget attack", "my creature got smaller"),

        # The tent
        ("Rattle", "When does Rattle do 3?", "When one of your creatures fell in this turn or since your last one. Bad Bargain makes it happen in your own turn.",
         "rattle damage", "rattle stronger"),
        ("Cackle", "Whom does Cackle hurt when it falls?", "The enemy in front takes 2, however Cackle fell, also on the bench or by Bad Bargain.",
         "cackle falls", "why did i take damage when i killed the small one"),
        ("Ringmistress", "Does Ringmistress work from the bench?", "Yes, and that is the best place for her: the attacks of your small creatures do 2 more, with two of her 4 more. Alley Reaper’s too.",
         "ringmistress on the bench", "make my small creatures stronger", "why do their small ones hit so hard"),
        ("Jack of Knives", "Where did Jack of Knives go after his attack?", "Back into your hand, as the small one he was and without his lights. No candle goes out for it, and one from your bench comes to the front. You can lay him again and feed him anew.",
         "jack is gone", "jack went back to my hand", "punchline"),
        ("Old Ruin", "How long does Old Ruin’s fire burn?", "At the end of their next turn it takes 3, then 2, then 1. It stops as soon as that creature leaves the front. A second attack adds 3 more.",
         "old ruin burn", "encore fire"),
        ("Grand Finale", "Does Grand Finale hurt my own creatures too?", "Yes. As he comes, every creature but himself takes 3, on both sides and both benches. Whoever has 3 health or less left falls and puts out candles, yours as well.",
         "grand finale my own bench", "finale killed my creatures", "3 damage to everybody"),
        ("Grand Finale", "Old Ruin or Grand Finale?", "Both do 8. Grand Finale when small or hurt ones fill their bench, and yours can bear 3 damage. Old Ruin against one large creature, which goes on burning.",
         "which vast one for the tent", "finale or ruin"),

        # The red table
        ("Sip", "When does Sip do 3?", "When the enemy in front is hurt already, and 1 damage is enough. So use Firecracker first.",
         "sip damage", "sip stronger"),
        ("Redeye", "Should I heal Redeye?", "Not before he attacks: he does 3, and 1 more for each damage on him. He has 8 health, so with 5 damage he hits for 8 and falls to almost anything.",
         "redeye damage", "cornered"),
        ("Chainhound", "Can Chainhound attack every turn?", "He needs 1 light for it and loses one each time. He grows with 2, so he can attack twice before you must feed him again.",
         "chainhound loses light", "lunge"),
        ("The Crimson Host", "How much does The Crimson Host heal?", "As much as his attack took, so 6 mostly, and less when something takes damage off it.",
         "crimson host heal", "toast"),

        # Chicks
        ("Downy", "When does Downy heal?", "Each time it comes to the front, however it gets there: each of your creatures heals 1. Laid on the bench it does nothing yet.",
         "downy heal", "downy on the bench"),
        ("Emberchick", "Does a candle go out when Emberchick falls?", "Yes, one, as for every small creature. But its card comes back to your hand, you draw another one, and there is no ghost for them to eat.",
         "emberchick came back", "emberchick candle", "the bird is back in my hand"),
        ("Helmbeak", "When does Helmbeak do 5?", "Only in the turn he comes to the front: 3 and 2 more. Later he does 3, until he has stepped back and come again. Changing of the Guard brings him forward too, and he needs 2 lights to attack.",
         "helmbeak damage", "helmbeak just came", "why does helmbeak do only 3"),
        ("Sunplume", "Does Sunplume work from the bench?", "Yes. All of yours step back without losing a light, and nothing holds them. It is still only once a turn, and one that is asleep stays.",
         "sunplume free step", "sunplume on the bench"),
        ("Twinblade", "How do I use Twinblade best?", "Bring her to the front and attack in the same turn: 3 damage as she comes, then twice 3. Temper makes each of her blows 3 stronger, and Swoop 2. She does the first 3 again whenever she comes back to the front.",
         "twinblade damage", "both blades", "twinblade and temper"),
        ("Highsun", "When does Highsun light a candle again?", "Only as it becomes Highsun: one candle, and none if all six still burn. So wait with it until one is out.",
         "highsun candle", "get a candle back with highsun"),
        ("Highsun", "Twinblade or Highsun?", "Twinblade to win: 9 damage in the turn she comes to the front. Highsun when some of your candles are out: one burns again, and its attack does 7.",
         "which vast one for the chicks", "twinblade vs highsun"),

        # Loners
        ("Sparkwright", "When does Sparkwright do its 1 damage?", "After each charm you play, if it stands in front by then. A charm you feed to somebody does not count, and on the bench it does nothing.",
         "sparkwright charm", "sparkwright on the bench"),
        ("Prism Weasel", "How do I make Prism Weasel stronger?", "Feed it different lights: 2 damage for each kind, and a second light of the same kind adds nothing. One Night Stone makes it 4 at once.",
         "prism weasel damage", "rainbow", "prism weasel does 0"),
        ("Index Owl", "Which card should I take with Index Owl?", "One whose light is missing for a form, or the creature you want to feed. The other two go under your deck. It works as you lay it, also on the bench.",
         "index owl look at cards", "owl top 3 cards"),
        ("Lamplighter", "Whom should Lamplighter give a light?", "One that needs sun for its next form. It is not your feeding. Lay Lamplighter only when another creature of yours is there, or its light is lost.",
         "lamplighter alone", "lamplighter light"),
        ("Acornguard", "Why does my creature take 2 as it comes to the front?", "Acornguard stands across from it: whoever comes to the front there takes 2, also one you lay into an empty front. While it is there, you cannot hurt their bench either. So change nobody, and bring it down first. It has 6 health.",
         "lost 2 health just for walking to the front", "how do i get past acornguard", "my creature was hurt when it came forward", "cant hurt their bench", "damage for stepping forward"),
        ("Petal", "Whom does Petal heal?", "Your creature in front, by 4, each time you feed Petal itself. It can sit on the bench for that.",
         "petal heal", "how does petal work"),
        ("Alley Reaper", "Why does Alley Reaper do nothing?", "It hits only somebody who is hurt already: 3 damage, on their bench too. As long as nobody of theirs is hurt, its attack does nothing. What makes attacks stronger adds to it, and Gatepaw and Hold Fast take their part off, as with every attack.",
         "alley reaper cant attack", "alley reaper bench", "reaper does 0"),
        ("Candle Eater", "How much damage does Candle Eater do?", "1, and 1 more for each of their candles that is out. So it is weak at first and strong at the end.",
         "candle eater damage", "snuff"),
        ("Gryphon Rider", "When does Gryphon Rider do 2 damage?", "Each time it comes to the front, however it gets there, and Changing of the Guard counts too. The enemy in front takes it at once, and Gryphon Rider can still attack for 1.",
         "gryphon rider damage", "gryphon came to the front"),
        ("Musketeer", "How do I attack Musketeer without being hurt?", "Every attack on it costs the attacker 2. Firecracker does its 2 without that. Or attack with one who can bear it: Musketeer has only 4 health.",
         "musketeer hurts me", "riposte"),
        ("Three Halberds", "Why do Three Halberds do 0?", "They do 1 damage for each other small creature of yours, wherever it stands. Grown and vast ones do not count, and alone they do nothing.",
         "three halberds damage", "together"),
        ("Doorstone", "What is Doorstone good for if it cannot attack?", "It stands in front with 9 health while you grow others on the bench, and there it draws you a card more each turn. They cannot pull it off the front, and if it falls only one candle goes out.",
         "doorstone no attack", "doorstone has no paw", "what does the door do"),
        ("Greenwolf", "When does Greenwolf do 4?", "When the enemy in front is larger than small. Against a small one it does 2.",
         "greenwolf damage", "bring it down"),

        # Charms
        ("Bellows", "How many cards can I feed with Bellows?", "Three this turn: the one you may always feed, and 2 more. It does not matter whether to one creature or to several. A second Bellows makes it five.",
         "bellows feed", "feed more cards in one turn", "two bellows"),
        ("Firecracker", "Can Firecracker hit the bench?", "Yes, any one of theirs. Only while Acornguard stands in front their bench takes nothing. Keep it for one that has 2 health left, or for one that must be hurt first, for Sip or Alley Reaper.",
         "firecracker now or keep it", "firecracker on the bench", "when should i use firecracker"),
        ("Temper", "When should I play Temper?", "Right before an attack that then fells somebody: 3 more damage, only this turn. An attack that does 0 stays at 0.",
         "temper now or keep it", "temper does nothing", "is temper for the whole game"),
        ("Call the Pack", "What if Call the Pack finds no creature?", "Then you get nothing, and all six cards go under your deck. With one or more you take one, and the rest go under.",
         "call the pack got nothing", "call the pack"),
        ("Deep Breath", "When should I play Deep Breath?", "When your hand is nearly empty: you draw until you hold 4 cards. So lay, feed and play the others first. While you hold 4 others you cannot play it.",
         "deep breath how many cards", "why cant i play deep breath", "deep breath now or later"),
        ("Undertow", "When should I play Undertow?", "To bring a hurt or a valuable creature of theirs from the bench to the front, and strike it in the same turn. It does nothing while Grandroot or Doorstone stands in front. What they do as they come to the front happens too, such as the 2 damage of Gryphon Rider.",
         "undertow now or keep it", "pull a creature from their bench", "undertow on gryphon rider", "undertow does not work"),
        ("Follow the Lantern", "Undertow or Follow the Lantern?", "Both bring one of theirs from the bench to the front. Follow the Lantern also holds it there: on its next turn it cannot step back. Neither works while Grandroot or Doorstone stands in front.",
         "follow the lantern now or keep it", "lantern hold", "what does follow the lantern do"),
        ("Slip Away", "Does Slip Away count as stepping back?", "No, so you can do both in one turn. It costs no light, works even when the one in front is asleep, and draws you a card. It does not work while Eightlet or Follow the Lantern holds your front.",
         "slip away and step back", "slip away while asleep", "slip away twice"),
        ("Changing of the Guard", "Can I play Changing of the Guard after stepping back?", "Yes, it is a charm and not your step back. It costs no light, and the one in front heals 2 before it goes. It works even while that one is asleep, but not while it is held.",
         "already stepped back can i still use the guard", "the guard woman", "swap a second time this turn", "changing of the guard asleep"),
        ("Prism", "What is Prism good for?", "When the light a form needs is missing: the newest light of one of your creatures becomes the one you choose, and you draw a card. It is not your feeding.",
         "change the colour of a light", "wrong light in my creature", "prism"),
        ("Pour Over", "What is Pour Over good for?", "All the lights of one creature go to another, which can then grow at once. The first one keeps its form, but has no lights left to attack with.",
         "pour over lights", "move all lights to another creature"),
        ("Sudden Spring", "Why would I play Sudden Spring on their creature?", "A larger one costs them more candles when it falls: three for a vast one, two for a grown one. It keeps its damage, so do it only when you then fell it in the same turn. Otherwise use it on one of yours.",
         "sudden spring on their creature", "why would i want sudden spring on their creature", "grow the creature of the enemy", "sudden spring on theirs"),
        ("Sudden Spring", "When should I play Sudden Spring on my own creature?", "When it should grow now: it needs no lights for it, and may have come this turn or have grown already. But most larger forms lack the lights to attack then, so feed it as well.",
         "sudden spring now or keep it", "grow twice in a turn", "grow in the turn it came"),
        ("#ghosts", "Why does Swoop not add its 2 damage?", "It adds them only in the turn the creature comes to the front. If it stood there already, or came forward in their turn because another fell, it adds nothing now. Step it back, and bring it forward again in a later turn.",
         "ate the ghost with the arrow but still only 3 damage", "swoop does nothing", "the arrow haunt gives no damage", "ate the ghost and he is not stronger", "my attack is not stronger after the ghost"),
        ("Second Helping", "Does Second Helping count as my feeding?", "No, you can still feed a card. The next 2 cards of your deck go into one creature, whatever they are, and you do not see them before. A crystal gives both its lights.",
         "second helping which cards", "second helping lost a good card"),
        ("Morning Dew", "Whom does Morning Dew give a light?", "Each creature on your bench that holds none gains a leaf light. The one in front gets nothing. So lay your small ones first.",
         "morning dew", "dew on the bench"),
        ("Harvest", "When should I play Harvest?", "When it gives the one in front the lights for its next form or its attack: each on your bench gives it their newest. They lose it, so not when somebody there is about to grow.",
         "harvest lights", "harvest now or keep it"),
        ("Mending", "Can my creature attack after Mending?", "No, it sleeps for this turn, unless it grows after that. So heal one on the bench, or one in front that cannot win its fight now anyway.",
         "mending and attack", "mending now or keep it", "heal it completely"),
        ("Relight", "Relight, or feed the ghost to somebody?", "Relight when only two or three of your candles still burn. Earlier the ghost is worth more as food, because its lights and its haunt stay. With all six burning you cannot play it. Any ghost of yours will do, so take the smallest.",
         "use relight or feed the ghost", "relight now or keep it", "why cant i play relight", "which ghost for relight"),
        ("Hold Fast", "Can I attack after Hold Fast?", "No, it puts your own creature in front to sleep: no attack and no step back this turn. If it grows after that, it is awake again and keeps the protection. Attacks do 5 less to it until your next turn, burns and charms do not.",
         "hold fast and then attack same turn", "hold fast now or keep it", "when should i play hold fast", "hold fast against a charm"),
        ("The Archive", "Which card should I take with The Archive?", "One of the top 4: mostly the light that is missing for a form, or a small creature when you have none on the bench. The other three go under your deck.",
         "archive which card", "the archive"),
        ("Homesick", "Does a hurt creature fall through Homesick?", "Often. It goes back one size and keeps its damage: if that is as much as the smaller form can bear, it falls. Then only the candles of the smaller form go out, two and not three for a vast one. It also loses its newest light. A small one cannot go back.",
         "homesick on a small creature", "homesick on a damaged dragon does he die", "homesick on a hurt one", "homesick now or keep it", "make their creature smaller", "shrink a big creature"),
        ("Call Them Back", "Does a vast creature come back vast with Call Them Back?", "Yes, as what it was when it fell, unhurt and on your bench, with one light for each size, so 3. Its haunts are gone. Most vast attacks ask for 4 lights, so feed it one. The candles that went out stay out.",
         "does call them back relight my candle",
         "call them back on a big one", "does it come back big", "call back a grown one", "revive a creature", "bring a dead creature back"),
        ("The Wake", "Does The Wake count as my feeding?", "No, you can still feed a card besides. Take a ghost of theirs with it, and they cannot eat that one.",
         "the wake ghost", "two ghosts in one turn"),
        ("Lullaby", "When should I play Lullaby?", "The turn before their big attack, while the one in front lacks the lights to grow, because growing wakes it. Asleep it cannot attack or step back on its next turn. A card can still bring another one forward. For a small one it is mostly not worth it.",
         "lullaby now or save it", "lullaby did not work", "put them to sleep", "lullaby on a small one"),
        ("Bad Bargain", "Does a candle go out with Bad Bargain?", "Yes, your creature really falls: one candle for a small one, two for a grown one, three for a vast one. For that you draw 3 cards, and one more because it fell, and may feed one card more. So take a small one that is nearly gone.",
         "bad bargain do i lose a candle", "bad bargain on which creature", "is bad bargain worth it", "bad bargain now or keep it"),
        ("Pinch the Wick", "When should I play Pinch the Wick?", "When one of theirs then lacks the lights for its attack or its next form: it loses the 2 newest, on the bench too. It stays as large as it is.",
         "pinch the wick now or keep it", "take their lights away", "stop a big creature from attacking"),
        ("Light Fingers", "Who gets the lights that Light Fingers takes?", "Any one of yours, on the bench too: it gets the 2 newest lights of one of theirs, and can grow with them at once. It is not your feeding.",
         "light fingers", "steal two lights"),

        # Places
        ("Floating Workshop", "Does the Floating Workshop help them too?", "Yes, each side may feed one card more in each of its turns. You can use it in the turn you lay it, so you have it first.",
         "floating workshop both sides", "why can they feed two cards"),
        ("Stairway Tree", "Who gets a light from the Stairway Tree?", "Every small creature as it is laid, yours and theirs: one leaf light. Those that lay there before get none.",
         "stairway tree light", "stairway tree both sides"),
        ("The Tangle", "What does The Tangle change?", "Every ghost gives one light more when it is fed, on both sides. It counts for The Wake too, and for each ghost The Fen King eats. It does not for Call Them Back, which feeds nobody.",
         "the tangle both sides", "tangle ghost light"),
        ("Moonless House", "Why can’t my small creature attack any more?", "The Moonless House lies there: no attack is free, and a small creature needs one light too, on both sides. Feed it one, it is not used up. Or lay another place, and the house is gone.",
         "small guy cant attack anymore", "there is a dark house on the wall", "get rid of the moonless house", "small creature needs a light to attack", "what does the dark house do"),
        ("The Red Tent", "Does The Red Tent help them too?", "Yes, small creatures of both sides do 1 more damage. Grown and vast ones do not, and an attack that does 0 stays at 0.",
         "red tent both sides", "red tent small creatures"),
        ("Sunrise Fort", "Whom does the Sunrise Fort make stronger?", "Whoever has come to the front this turn, on both sides: 2 more damage until the turn ends. So change your front before you attack.",
         "sunrise fort both sides", "sunrise fort damage"),
    ])

