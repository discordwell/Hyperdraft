"""What people ask of both Magic games (`mtg.py`, `draft.py`), by the chapter it stands in: the question, its answer, and more ways to
ask it. The chapter's test plays the answers in each game. And what a card costs, in words, for `about/mtg.py` and `about/draft.py`."""
import re

_COLOUR = {"W": "white", "U": "blue", "B": "black", "R": "red", "G": "green"}
_MANY = ("no", "one", "two", "three", "four", "five", "six")


def price(printed: str) -> str:
    """{1}{G}{G} is "3 mana: two green and one of any colour"."""
    signs = re.findall(r"\{(.+?)\}", printed or "")
    any_, xs = sum(int(s) for s in signs if s.isdigit()), signs.count("X")
    of = [" or ".join(_COLOUR[c] for c in s.split("/")) for s in signs if not s.isdigit() and s != "X"]
    parts = [f"{_MANY[of.count(c)]} {c}" for c in dict.fromkeys(of)]
    if xs:
        return f"{parts[0]} mana and as much of any colour as you choose for X" if of else "twice as much mana as you choose for X, so at least 2"
    if any_ and parts:
        *first, last = [*parts, f"{_MANY[any_] if any_ < len(_MANY) else any_} of any colour"]
        return f"{any_ + len(of)} mana: {', '.join(first)} and {last}"
    return f"{' and '.join(parts)} mana" if parts else f"{any_} mana of any colour" if any_ else "nothing"


def played_when(quick: bool, answers: str = "") -> str:
    """When a card may be cast: at any time, only in one's own turn, or in answer to a spell of the kind it counters."""
    if answers:
        return f"It answers {'a creature' if 'creature' in answers else 'a spell'}, so it can be cast only while theirs waits to happen."
    return "Cast it at any time, in their turn too." if quick else "Cast it in your own turn, before or after the fight, while no other spell waits."


START = (
    ("Why did I not draw a card in the first turn?", "Whoever begins the match does not draw in their first turn.",
     "why didnt i draw a card first turn", "no card at the start"),
)
def lands(more: str = "") -> tuple[tuple[str, ...], ...]:
    """What is asked of lands. `more`: what a game says besides of how many one may lay."""
    (ask, answer, *also), *rest = LANDS
    return ((ask, answer.replace("turns. ", f"turns. {more}", 1), *also), *rest)


LANDS = (
    ("How many lands can I play?", "One in each of your turns. Do it every turn while you have one: each gives one mana more, and you can pay for larger cards.",
     "cant put down another mountain", "it wont let me play a second land", "only lets me put down one land", "wont let me put another land down", "two lands in a turn", "cant play another land", "one land a turn"),
    ("How do I get mana?", "From your lands: each gives one a turn. So lay a land every turn. Some creatures and cards give mana too, and say so.",
     "how do i get more mana", "get mana quicker", "not enough mana", "more lands", "what are lands for", "what is mana"),
    ("How do I pay for a card?", "Your lands do it by themselves when you drag the card onto the table. A coloured sign in its corner must be paid "
     "with that colour, the number with any.",
     "how do i pay for a spell", "how do i cast a card", "how do i play a card", "what does a card cost"),
)
CASTING = (
    ("Why can’t I play this card?", "You have too few lands that are not used yet, or none of the right colour. Or it is not your turn: then only instants "
     "and cards with flash can be cast. The cards you can play now have a bright edge.",
     "why is my card still dark", "i have lands but it wont play", "why cant i cast this", "cant play my card", "cant cast it", "it goes back to my hand", "not enough mana but i have lands", "my card is dark",
     "it wont let me play a creature in their turn",
         "dragging a spell does nothing", "dragging my lightning does nothing", "a grey card with enough lands", "i have the lands and it wont go",
         "why wont my creature play i have 3 lands", "why cant i play my big creature in my own turn", "why cant i play my dragon"),
    ("Can I play cards on their turn?", "Instants, and cards with flash. You are asked when you hold one you can pay for.",
     "when can i play cards on their turn", "can i respond to his spell", "answer their spell", "play something in their turn", "act in the enemy turn",
         "play a card while they are attacking", "how do i play a card while the other one is attacking"),
    ("What is the difference between an instant and a sorcery?", "An instant can be cast at any time, on their turn too. A sorcery only on your own turn, "
     "before or after the attack.",
     "instant vs sorcery", "what is an instant", "what is a sorcery"),
    ("I went to the attack. Can I still play a land?", "Yes. After the fight your second main phase comes: there you can lay your land and cast creatures and sorceries as before.",
     "pressed to combat now i cant play my land", "play a land after attacking", "cast a creature after the attack", "i attacked too early", "second main phase", "forgot to play my land before the attack"),
    ("Why did my spell do nothing?", "They answered it: they countered it, or what it was aimed at was gone.",
     "my spell got cancelled", "why did my spell not work", "my spell didnt work", "my card did nothing", "they stopped my spell", "my creature never came"),
)
FIGHT = (
    ("How do I attack?", "Drag your creatures to the middle, or press All attack. Then press Attack. They go for the player.",
     "attack with everyone at once", "attack with all", "send my creatures", "how does attacking work"),
    ("When can I attack?", "Once in each of your turns, with creatures that came in an earlier turn or have haste.",
     "attack in the first turn", "attack twice", "how often can i attack"),
    ("Why can’t my creature attack?", "It came this turn: it can attack in your next one, or at once if it has haste. In their turn before that it can already block. Or it is tapped, or its card says that "
     "it cannot.",
     "why cant i attack", "why cant i attack with my new guy", "why cant my creature attack yet", "creature does not attack", "cannot attack", "the creature i just played wont attack", "it came this turn and wont attack", "my <creature> wont attack"),
    ("Why is my creature tapped?", "It attacked, or you used what it can do, or one of their cards tapped it. It stands up when your next turn begins, unless a card says otherwise.",
     "why is my creature sideways", "my creature lies on its side", "how do i untap my creature", "when does my creature untap"),
    ("Can I attack a creature?", "No. You attack the player, and they choose who blocks. To hit a creature you need a spell or an ability.",
     "can i attack a creature directly", "hit their creature", "kill their creature with mine", "choose who i attack"),
    ("How do I block?", "When they attack, drag your creature onto the attacker. Only creatures that are not tapped can block.",
     "how to block", "stop their attack", "defend myself", "put a creature in front",
         "how do i pick who blocks who"),
    ("Why can’t I block?", "Your creature is tapped, because it attacked or was used. Or the attacker has something against it: only flying and reach can block "
     "one that flies, and menace takes two blockers.",
     "why cant my creature block", "it does not block", "blocker cant block the bird", "cannot block",
         "i attacked and now it cant block", "i attacked with it and now it cant block",
         "attacked with all of them and then i had nobody to defend"),
    ("Why did my creature die?", "It took damage as high as its second number, in a fight or from a spell, or a card destroyed it. In a fight both hit at once, so both can die. The"
         " clock at the top of the table shows what it was.",
     "why did my creature die when i attacked", "my creature is gone", "we both attacked and both died", "both creatures died", "my creature was killed",
         "both died in the fight is that normal", "it died right away", "why did my <creature> die"),
    ("Why did a small creature kill my large one?", "It has deathtouch: any damage it does to a creature kills it. Or they added something in the fight.",
     "tiny creature killed my huge one", "small one kills big one"),
    ("Why did they lose no life when I attacked?", "One of theirs blocked: then the two creatures fight each other, and nothing reaches the player unless yours has trample. Or a "
     "spell stopped it.",
     "i attacked and they lost no life", "my creature attacked and they didnt lose any life", "my lizard attacked and nothing happened to them", "my attack did nothing", "my attack did no damage", "they still have the same life"),
    ("I blocked and still lost life. Why?", "The attacker has trample: what is left after killing the blocker hits you. Or another attacker was not blocked.",
     "blocked but lost life", "damage went through my blocker"),
    ("Can one creature block an attacker with menace?", "No, two of yours must block it together. If you have put only one in front of it, add a second or take the first away again. With nobody else to block, kill the attacker with a spell or take the damage.",
     "one blocker against the mask sign cant block why", "why cant my one creature block it", "one blocker is not enough", "it needs two blockers", "how do i block menace"),
    ("What if I attack with everything?", "Then all of yours lie tapped in their next turn and cannot block, unless they have vigilance. The computer always looks for an attack that wins. "
     "So add up the power of its creatures first: if that is as much as your life, keep somebody home.",
     "if i attack with everything will the pc just kill me back", "will they strike back", "leave nobody home", "attack with all my creatures and have no blockers", "can they kill me next turn if i attack"),
    ("Does damage from two spells add up?", "Yes. All the damage a creature takes in one turn adds up, from spells and from a fight: two and two kill one with a toughness of four. When the turn "
     "ends, the damage is gone.",
     "shock and then burst on the same guy does it add up", "two burn spells on one creature", "finish off a hurt creature", "does damage add up"),
    ("Why did their creature not get hurt?", "It struck first: with first strike or double strike it deals its damage before the others, and what it kills does "
     "not hit back.",
     "my guy killed theirs without getting hurt", "no damage to their creature", "it did not hit back"),
    ("Do creatures heal?", "Yes: what survives is whole again when the turn ends.",
     "creature was damaged but now its fine again", "it got hurt and next turn it was whole again", "does damage stay", "is my creature healed", "heal a creature"),
    ("How do I stop a creature that flies?", "Only creatures with flying or reach can block it. So keep your kill spells for those that fly. With neither, attack on the ground and be faster than they are: what attacks you in the air is tapped then and cannot block.",
     "how to beat all these flyers", "they have so many flying creatures", "little flying tokens hit me every turn", "can i block a flying creature with a spider", "how do i stop a flying creature", "kill a big flying thing", "flying creature hits me"),
)
CARDS = (
    ("How do I draw more cards?", "You draw one at the start of each of your turns. More come only from cards that say so.",
     "get more cards", "ran out of cards in my hand", "my hand is empty", "how many cards do i draw", "always run out of cards in the match"),
    ("What is a counter?", "A number laid on a creature: so much more power and toughness, for as long as the creature is on the table. "
     "To counter a spell is something else: then the spell does not happen.",
     "make a creature bigger permanently", "what do counters do", "make my creature stronger"),
    ("Why did my creature shrink after the turn?", "What lasts until end of turn is over then. Only counters stay.",
     "my creature is smaller again", "the bonus is gone", "creature lost its numbers"),
)
WINNING = (
    ("How do I gain life?", "Through cards that say so, and through creatures with lifelink: you gain as much as the damage they do.",
     "how to gain life", "get life back", "how to heal", "get more life"),
    ("What happens when my library is empty?", "Whoever has to draw a card and has none left loses the match.",
     "what happens when i run out of cards", "no cards left in the deck", "deck is empty", "run out of deck"),
    ("I lost life without being attacked. Why?", "A card or an ability took it. The clock at the top of the table shows which.",
     "lost life and nobody attacked", "why did i lose life"),
)
