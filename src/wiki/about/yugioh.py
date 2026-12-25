"""What people ask about the Yu-Gi-Oh! cards while they duel. `tests/wiki/about/test_about_yugioh.py` plays it.

When a face-down card can answer is made out of ``Card.answers`` for all of them alike (``_when``), and what one more
sentence says of it stands beside its name in ``_WAITS``.
"""
from __future__ import annotations

from src.cards.yugioh.core_decks import CARDS, DECKS
from src.engine import yugioh_core as Y
from src.wiki.about import Row, in_general, listed

_THEY = {"attack": "they attack", "summon": "they summon a monster", "end": "their turn ends", "stays": "they play a Continuous or an Equip card",
         "chain": "a card is being played", "hit": "a card of theirs is about to hit {} itself"}
_TYPHOON = "Mystical Space Typhoon"


def _held(deck: str, when) -> list[str]:
    """The cards of a deck of which this holds."""
    return [CARDS[n].name for n in dict.fromkeys(DECKS[deck].main) if when(CARDS[n])]


def _waiting() -> list[Y.Card]:
    """The spells and traps of the decks that can answer from face-down."""
    names = dict.fromkeys(n for deck in DECKS.values() for n in deck.main)
    return [CARDS[n] for n in names if CARDS[n].kind != Y.MONSTER and CARDS[n].answers]


def _when(card: Y.Card) -> str:
    """When it can be used, and what becomes of it when Typhoon comes for it."""
    said = f"When {listed([words.format(card.name) for moment, words in _THEY.items() if moment in card.answers], 'or when').replace(', ', ', when ')}"
    said += ", and on your own turn." if card.kind == Y.SPELL or card.own_turn else ", and not on your own turn."
    if card.name == "Chain Strike":
        return said
    return said if "hit" in card.answers else f"{said} Once {_TYPHOON} or Heavy Storm hits it, it is lost."


# what else one asks of a card that waits: a sentence or two, and more ways to ask
_WAITS: dict[str, tuple[str, tuple[str, ...]]] = {
    "Mirror Force": ("It destroys all their monsters that stand in attack, not only the one that attacks.",
                     ("should i keep mirror force", "does mirror force hit monsters in defence", "mirror force one attacker", "wait with mirror force")),
    "Sakuretsu Armor": ("It destroys only the attacker, before the fight.", ("sakuretsu armor", "stop one attack")),
    "Magic Cylinder": ("The attack is over, and they lose the whole ATK of the attacker. The monster stays.", ("magic cylinder does the monster die", "cylinder on a big monster")),
    "Dimension Wall": ("Your monster can still fall, but the life you would lose in that fight they lose.", ("dimension wall did not save my monster", "dimension wall direct attack")),
    "Waboku": ("It stops all battle of that turn, and nothing else: Solar Flare Dragon, Cannon Soldier or a card that destroys still work.",
               ("waboku was on and i still lost 500", "waboku and i still lost life", "waboku my monster died", "does waboku stop effects", "does waboku hold for the whole turn")),
    "Torrential Tribute": ("Your own summon does not let you use it. A monster that a card brings, or that they turn up, counts as summoned, and one laid face-down does not. Your monsters go too.",
                           ("torrential tribute when i summon myself", "can i use torrential on my own summon", "torrential destroys my monsters too", "when should i use torrential tribute")),
    "Bottomless Trap Hole": ("Only for a monster with 1500 ATK or more, also one that a card brings or that they turn up. It is banished and does not come back.",
                             ("bottomless trap hole did not work", "bottomless on 1500", "bottomless trap hole on a face down monster")),
    "Ring of Destruction": ("Both of you lose the ATK of that monster at the same moment: if that is the last life of both, nobody wins. A small monster of theirs costs you little, and your own works too.",
                            ("ring of destruction and we both have 1000 left", "ring of destruction draw", "both die by ring", "ring on my own monster", "win with ring of destruction")),
    "Call of the Haunted": ("Best as their turn ends: your monster is there when yours begins, and can attack. Turned face-down, the monster stays though the card goes.",
                            ("when do i use call of the haunted", "call of the haunted in my turn", "call of the haunted end of turn", "typhoon on call of the haunted")),
    "Compulsory Evacuation Device": ("The monster goes to its owner’s hand: a big one costs its Tributes again, a Token is gone, and one from outside the deck goes back there. It can save one of yours.",
                                     ("compulsory evacuation device on a fusion", "send a monster back", "evacuation device on my own monster")),
    "Raigeki Break": ("You discard a card for it, and it destroys any one card on the field.", ("raigeki break discard", "raigeki break without cards in hand")),
    "Nightmare Wheel": ("Held by it, a monster that attacks stops at once.", ("nightmare wheel timing",)),
    "Gravity Bind": ("It stays there and holds monsters of both sides.", ("gravity bind timing",)),
    "Ceasefire": ("Flip effects do not happen when it turns monsters up. It counts the monsters with an effect on both sides, 500 each.",
                  ("ceasefire flip effects", "how much does ceasefire do", "does ceasefire count my monsters")),
    "Just Desserts": ("It counts the monsters on their side, Tokens too, so play Ojama Trio first.", ("just desserts damage", "ojama trio and just desserts")),
    "Secret Barrel": ("It counts the cards in their hand and all on their side, face-down ones too. So it does most early in the match.", ("secret barrel damage", "secret barrel how much")),
    "Ojama Trio": ("They need three free places for monsters. The Ojamas fill them, and cannot be given up for a Tribute Summon.", ("ojama trio does not work", "what are the ojamas for")),
    "Scapegoat": ("Best as their turn ends: on the turn you play it you can summon nothing else, and not after a monster has come. It needs four free places, and does not stop the attack that is on.",
                  ("when do i play scapegoat", "scapegoat then i cant summon", "why cant i play scapegoat")),
    "Book of Moon": ("Turned face-down, an attacker’s attack is over, a flip monster of yours can flip again, and what held the monster falls off.",
                     ("book of moon what for", "book of moon on the attacker", "book of moon on my own monster", "why should i turn a monster face down")),
    "Enemy Controller": ("Turn the attacker to defence, and its attack is over. Or give up a monster of yours and take theirs: on your turn it can attack for you, or be given up for a monarch.",
                         ("enemy controller which one", "enemy controller take a monster", "stop an attack with enemy controller", "enemy controller face down monster")),
    "Mystical Space Typhoon": ("It does not stop a trap they have just turned up, such as Mirror Force, but one that stays, such as Gravity Bind, stops at once.",
                               ("when to use typhoon", "typhoon now or keep it", "does typhoon stop the trap", "typhoon on a face up trap")),
    "Poison of the Old Man": ("You choose each time: 1200 life for you, or 800 less for them.", ("poison of the old man 1200 or 800",)),
    "Chain Strike": ("They lose 400 for each card in the chain, itself too: 800 on one card, 1200 on two. In their turn your own card counts as well: play Poison of the Old Man and then this.",
                     ("why cant i play chain strike", "chain strike damage", "how do i get a longer chain")),
}


def _waits() -> list[Row]:
    return [(c.name, f"When can I use {c.name}?", f"{_when(c)} {_WAITS[c.name][0]}", *_WAITS[c.name][1]) for c in _waiting()]


def _typhoon() -> Row:
    """The answer to what most ask of a trap, made out of all of them."""
    works = listed([c.name for c in _waiting() if "hit" in c.answers and c.name != _TYPHOON])
    lost = listed([c.name for c in _waiting() if "hit" not in c.answers and c.name != "Chain Strike"])
    return (_TYPHOON, "Can I still use my card when Typhoon destroys it?", f"If it has the burst, the star with spikes, among its signs, and lay there since the turn before: {works}. "
            f"You are asked, and turn it up first. The others are lost: {lost}.",
            "can i still use my trap when typhoon destroys it", "typhoon on my trap", "heavy storm destroys my traps can i use them first", "breaker hits my face down card", "chain my trap to typhoon",
            "my trap was destroyed before i could use it")


def _bound() -> str:
    """Who may attack under Gravity Bind, out of all decks."""
    against = [deck for deck, d in DECKS.items() if "Gravity Bind" not in d.main]
    return listed(sorted({n for deck in against for n in _held(deck, lambda c: c.kind == Y.MONSTER and c.level <= 3 and c.atk >= 1000)}))


#: A row by hand says what is the matter with them, or it is no monster one fights.
_OWN_WAY = ("Elemental HERO Wildheart", "Spirit Reaper", "Thousand-Eyes Restrict", "Marshmallon", "Five-Headed Dragon", "Lava Golem", "Kuriboh")

#: What a fight with it brings besides.
_MIND = {
    "Marauding Captain": "While they have one, no other Warrior of theirs can be attacked, so begin with him.",
    "Command Knight": "She cannot be attacked while another monster stands beside her, so clear that one away first, or destroy her with a card.",
    "Solar Flare Dragon": "It cannot be attacked while another Pyro monster stands beside it, so destroy one of them with a card.",
    "D.D. Warrior Lady": "She may banish herself and the monster she fights, so attack with one you can spare.",
    "Amazoness Swords Woman": "You lose the life that they would lose, so use no more ATK than you need.",
    "Decoy Dragon": "With a Blue-Eyes White Dragon in their graveyard that one takes the attack instead, so destroy the little one with a card.",
    "Sinister Serpent": "It can come back to their hand each turn unless it is banished.",
    "Treeborn Frog": "It can come back each turn while they have no spell or trap, unless it is banished.",
    "Sangan": "They take a monster from their deck when it falls, by a card too, unless it is banished.",
    "The White Stone of Legend": "They take a Blue-Eyes White Dragon from their deck when it falls, by a card too, unless it is banished.",
    "Cannon Soldier": "They can still give him up on their turn, for 500 of your life, so do not wait.",
    "Exiled Force": "It destroys a monster of yours if it lives to their next turn, so do not wait.",
    "Blade Knight": "It has 400 more while they hold one card or none.",
    "Breaker the Magical Warrior": "It has 300 more until it uses them to destroy a spell or trap.",
}


def beaten() -> list[str]:
    names = dict.fromkeys(n for deck in DECKS.values() for n in (*deck.main, *deck.extra))
    return [n for n in names if CARDS[n].kind == Y.MONSTER and n not in _OWN_WAY]


def stronger(name: str) -> list[str]:
    """The monsters one summons without giving any up that have more ATK, the strongest first."""
    can = [n for n in beaten() if CARDS[n].atk > CARDS[name].atk and CARDS[n].level <= 4 and CARDS[n].sub != "flip"]
    return sorted(can, key=lambda n: (-CARDS[n].atk, n))


def _beat(name: str) -> Row:
    card, by = CARDS[name], stronger(name)
    if card.atk < 1600 or card.sub == "flip":
        says = [f"Attack it with more than {card.atk} ATK while it stands in attack, or with more than {card.df} when it lies in defence."]
    else:
        says = [f"It has {card.atk} ATK, and " + (f"{listed(by[:3])} {'has' if len(by) == 1 else 'have'} more without a tribute." if by else "no monster of four stars or fewer has more."),
                f"When it lies in defence, {f'more than {card.df} is enough' if card.df else 'any monster beats it'}.",
                "Sakuretsu Armor or Mirror Force destroys it when it attacks, and Smashing Ground if no other of theirs has more DEF."]
    if card.sub == "flip":
        says.append("Face-down it still does its Flip when you attack it, so banish it first with Nobleman of Crossout.")
    elif "When battle destroys it:" in card.text:
        says.append("What it does as it falls comes only after a fight, so destroy it with a card if you can.")
    elif name in _MIND:
        says.append(_MIND[name])
    short = "blue eyes" if name.startswith("Blue-Eyes") else name.split(" the ")[0].split(" - ")[0]
    return (name, f"How do I beat {name}?", " ".join(says), *([f"how do i beat {short}", f"what beats {short}"] if short != name else []), f"what beats {name}", f"how do i get rid of {name}", f"how do i destroy {name}", f"how do i kill {name}")


def about() -> list[Row]:
    earth = [n for n in _held("warrior", lambda c: c.race == "Warrior" and c.attribute == "EARTH" and c.atk <= 1500)]
    dragons = _held("dragon", lambda c: c.kind == Y.MONSTER and c.race == "Dragon" and c.atk <= 1500)
    cheap = _held("dragon", lambda c: c.kind == Y.MONSTER and c.race == "Dragon" and c.atk <= 1000)
    ones = _held("goat", lambda c: c.kind == Y.MONSTER and c.level == 1)
    return in_general([
        *(_beat(n) for n in beaten()),
        *_waits(), _typhoon(),
        ("#attack", "How do I beat a monster in defence?", "Attack it with more ATK than its DEF. They lose no life by it, unless your monster pierces. With less you lose the difference, and both monsters stay.",
         "how do i beat a monster in defense", "attack a monster in defence", "their monster lies on its side", "how do i get through their defence"),
        ("#guess", "Does the computer guess at my face-down cards too?", "Yes, once a turn, when it can be at least half sure what a card waits for. With little life left it guesses only when it is all but certain. So use a trap early: each attack or summon it lets pass tells more about it.",
         "does the computer guess my face down cards too", "can they guess my cards", "why did they destroy my face down card without a card", "how did they know my trap", "does the bot guess", "they guessed my trap"),
        ("#chain", "Can I save my monster from a card that is aimed at it?", "No. Your face-down cards answer an attack, a summon, the end of a turn, or a card that is about to hit them themselves. None answers a card that is about to hit a monster, so Book of Moon does not save "
         "yours from Ring of Destruction. Only Mystical Space Typhoon helps, and only against a card that stays: Snatch Steal or Nightmare Wheel.",
         "can book of moon save my monster from ring of destruction", "save my monster from smashing ground", "protect my monster from a spell", "can i answer when they destroy my monster", "stop snatch steal", "save my guy from a trap",
         "can i chain book of moon to save my monster", "why was i not asked when they destroyed my monster"),
        # ------------------------------------------------ Warriors
        ("Marauding Captain", "Two Marauding Captains, and I cannot attack anything. What now?", "Each keeps the other and all their other Warriors from being attacked, and while monsters stand there you cannot hit the player. Destroy one with a card, such as "
         "Smashing Ground, or turn one face-down with Book of Moon: then the other is open. A monster there that is no Warrior can be attacked.",
         "two captains and now i cant hit anything", "marauding captain lock", "why cant i attack their warriors", "they have two marauding captains", "cannot attack marauding captain"),
        ("Marauding Captain", "Whom can Marauding Captain bring?", "One monster up to level 4 out of your hand. It stands in attack and can attack this turn. What needs a Normal Summon does not happen for it: Breaker comes without his 300, and a second Captain brings nobody. "
         "Elemental HERO Stratos works either way.",
         "captain brought breaker but he has no +300", "captain brings captain", "second captain does nothing", "can the monster from captain attack", "marauding captain and stratos"),
        ("Command Knight", "Does Command Knight make herself stronger?", "Yes, all your Warriors, herself too: she is 1600. Two of them make it 800 more for each Warrior, and then neither can be attacked, because each is the other’s company. Alone on your side she can be attacked.",
         "two command knights", "command knight add up", "how do i attack command knight", "why cant i attack command knight", "command knight 1600"),
        ("Goblin Attack Force", "When can Goblin Attack Force attack again?", "Not on your next turn, but on the one after: turn it back to attack then, and it can attack at once. Until then it lies in defence with 0 DEF. Almost anything destroys it, but you lose no life by that, except to Airknight Parshath and Spear Dragon, which pierce.",
         "goblin attack force stuck in defence", "goblins wont get up", "goblin attack force 0 def", "is goblin attack force worth it"),
        ("Breaker the Magical Warrior", "Why has Breaker no 300 more?", "He gets it only when you summon him from your hand as your one monster of the turn. Brought by Marauding Captain, Monster Reborn or another card he is a plain 1600. He may use it up at once, in the same turn, to destroy a spell or a trap.",
         "breaker has only 1600", "breaker brought back", "breaker monster reborn", "should i use breaker at once", "breaker can not destroy a trap"),
        ("D.D. Warrior Lady", "Can D.D. Warrior Lady take a stronger monster with her?", "Yes, any monster she fights, on your turn or theirs. You are asked before one is destroyed, and both are banished for good. You still lose the life that the fight costs you. So attack their best monster with her.",
         "dd warrior lady against a big monster", "warrior lady banish both", "is it worth it to lose warrior lady", "attack blue eyes with dd warrior lady", "their warrior lady banished my monster"),
        ("Elemental HERO Wildheart", "What stops Elemental HERO Wildheart?", "No trap that would hit him: Mirror Force, Sakuretsu Armor, Bottomless Trap Hole, Torrential Tribute and Ring of Destruction leave him there, and Gravity Bind does not hold him. Spells work on him as on any other, "
         "and a monster with more ATK beats him.",
         "wildheart mirror force", "wildheart gravity bind", "traps do nothing to him", "how do i get rid of wildheart", "can wildheart be destroyed by ring"),
        ("Warrior Lady of the Wasteland", "Whom should Warrior Lady of the Wasteland bring?", f"One of these: {listed(earth, 'or')}. A second Lady holds longest. Exiled Force destroys a monster on your turn, if it lives so long. Marauding Captain brings nobody when he comes this way.",
         "warrior lady of the wasteland which monster", "wasteland fetch", "what can wasteland summon"),
        ("Amazoness Swords Woman", "Should I attack a stronger monster with Amazoness Swords Woman?", "You lose no life by it: they lose what you would. But she falls against one in attack that is stronger. Against a higher DEF she stays, and they still lose the difference.",
         "amazoness swords woman against a big monster", "amazoness they take the damage", "attacked amazoness and lost life", "should i attack amazoness"),
        ("Exiled Force", "When can I use Exiled Force?", "On your own turn, also in the turn you summon it. It destroys any one monster, a face-down one too, and is gone. It cannot do it on their turn, so if you leave it standing it may just be attacked.",
         "exiled force right away", "exiled force on a face down monster", "exiled force on their turn"),
        ("Don Zaloog", "Don Zaloog: their hand, or the top 2 of their deck?", "The hand: that is a card they could play next turn. If they hold none, it is the deck anyway. Two cards off the deck change little, and help a deck that uses its graveyard, such as Dragons or Monarchs. It works also when they attack him and lose life.",
         "don zaloog hand or top 2 of deck", "hand or deck with don zaloog", "which one should i take with don zaloog", "should i discard from the hand or the deck"),
        ("Elemental HERO Stratos", "Fetch a HERO or destroy a card with Stratos?", "With no other HERO there he can only fetch one: Wildheart, or a second Stratos. With another one there you choose, and may destroy one card for each other HERO. He does it however he comes, also from the graveyard or by Marauding Captain.",
         "stratos what to choose", "stratos can not destroy a card", "stratos monster reborn", "two stratos"),
        ("Reinforcement of the Army", "Whom should I fetch with Reinforcement of the Army?", "Any Warrior up to level 4 of your deck. Marauding Captain while you hold another monster to bring, Elemental HERO Stratos for one more card in your hand, or Exiled Force when a monster is in your way.",
         "reinforcement of the army who", "which warrior should i take", "rota best target"),
        ("The A. Forces", "How much do The A. Forces give?", "200 for each Warrior you have, to every Warrior: with three of them each has 600 more. It counts face-up Warriors only, and changes when one comes or goes. Two copies give twice as much. If the card is destroyed, all of it is gone.",
         "the a forces two copies", "a forces how much", "a forces stack", "why did all my warriors get weaker"),
        ("Smashing Ground", "Can I choose what Smashing Ground destroys?", "No. It takes their face-up monster with the highest DEF, also one that stands in attack. Face-down monsters do not count. You choose only between two with the same DEF. If you mean another one, Exiled Force destroys any one you like.",
         "smashing ground hit the wrong monster", "smashing ground face down", "smashing ground which monster", "smashing ground or exiled force on this one"),
        ("Nobleman of Crossout", "Why are all my copies gone from the deck?", "They played Nobleman of Crossout on a face-down one. A monster with a Flip effect is banished, and all copies of it in both decks as well. Copies in the hand stay.",
         "half my dekoichis are gone from the deck", "nobleman took cards from my deck", "my deck got smaller", "nobleman of crossout my copies", "all copies banished"),
        ("Nobleman of Crossout", "When should I play Nobleman of Crossout?", "On a face-down monster, before you attack: it is banished, and its Flip effect does not happen. It cannot touch one that is face-up. It takes your own copies too, if your deck has the same monster.",
         "nobleman on a flip monster", "what to do about a face down monster", "stop a flip effect", "nobleman of crossout on my own monster"),
        ("Snatch Steal", "What can I do with a monster I took with Snatch Steal?", "All you can do with your own: attack, use what it can do, or give it up, also for a Tribute Summon. Then it goes to their graveyard. Turn it face-down with Book of Moon, and it stays yours without Snatch Steal, and they gain no more life.",
         "tribute the monster from snatch steal", "keep the stolen monster", "snatch steal gives them 1000", "is snatch steal worth it"),
        ("Snatch Steal", "They took my monster with Snatch Steal. How do I get it back?", "Destroy Snatch Steal, with Mystical Space Typhoon or Heavy Storm, and it comes home. Do not turn it face-down: Snatch Steal falls off then, and the monster stays with them. As long as it holds, you gain 1000 at the start of each of your turns.",
         "book of moon on the monster they stole from me does it come back", "snatch steal and book of moon", "how do i get my monster back from snatch steal", "get my stolen monster back", "destroy snatch steal"),
        ("Premature Burial", "What happens to the monster when Premature Burial goes?", "It is destroyed with it. Turn the monster face-down with Book of Moon, and only the card goes. It can bring back any monster of your graveyard but those that say they come only one way, such as Black Luster Soldier.",
         "premature burial destroyed", "typhoon on premature burial", "premature burial and book of moon", "premature burial black luster soldier"),
        ("Heavy Storm", "Play Heavy Storm now or keep it?", "Now, if two or more of theirs lie there and none of yours, or right before the attack that wins. It destroys your own cards too, so play it before you lay any. Those of theirs that can answer being hit are still turned up.",
         "play heavy storm now or keep it", "when should i play heavy storm", "heavy storm destroyed my own traps", "heavy storm for one card", "does heavy storm hit my cards"),
        # ------------------------------------------------ Goat Control
        ("Black Luster Soldier - Envoy of the Beginning", "How do I bring out Black Luster Soldier?", "With a LIGHT and a DARK monster in your graveyard: both are banished for him. He is not your one monster of the turn, and can attack at once. Once in the graveyard no card brings him back.",
         "black luster soldier wont come out", "why cant i summon black luster soldier", "how do i summon the envoy", "monster reborn on black luster soldier", "chaos monster summon"),
        ("Black Luster Soldier - Envoy of the Beginning", "Banish a monster with Black Luster Soldier, or attack?", "One of the two each turn. Banish a face-down monster, or one he cannot beat. Otherwise attack: when he destroys a monster he may attack once more, and with no monster left there that hits the player with 3000.",
         "black luster soldier attack twice", "envoy banish or attack", "luster soldier second attack"),
        ("Chaos Sorcerer", "Can Chaos Sorcerer attack after he has banished a monster?", "No, he does one of the two each turn. He can banish in the turn he comes, but only a face-up monster. He comes for a LIGHT and a DARK monster out of your graveyard, besides your one summon of the turn.",
         "chaos sorcerer banish and attack", "how do i summon chaos sorcerer", "chaos sorcerer face down monster"),
        ("Airknight Parshath", "When does Airknight Parshath draw a card?", "Each time a fight of its costs them life: when it hits them directly, beats a weaker monster in attack, or beats one in defence, because it pierces. Against a monster with more DEF you draw nothing.",
         "airknight parshath no card", "airknight against defence", "parshath draw"),
        ("Tribe-Infecting Virus", "Does Tribe-Infecting Virus hit my own monsters?", "Yes, every face-up monster of the type you name, on both sides. Face-down ones stay. You may do it as often as you have cards to discard, and Sinister Serpent is a good one, because it comes back.",
         "tribe infecting virus my monsters", "virus which type", "how often can i use the virus", "tribe virus sheep"),
        ("Blade Knight", "When does Blade Knight have 2000 ATK?", "While you hold one card or none. So lay your spells and traps face-down before you attack with it. On their turn it keeps the 2000 if you still hold no more.",
         "blade knight only 1600", "why is blade knight weaker", "blade knight lost 400"),
        ("Cannon Soldier", "Whom can I give up to Cannon Soldier?", "Any monster on your side: himself, a Sheep Token, one that has attacked already, or one you took from them. Each does 500. Only on your own turn, and as often as you have monsters.",
         "cannon soldier sheep", "cannon soldier himself", "cannon soldier stolen monster", "cannon soldier on their turn", "finish them with cannon soldier"),
        ("Magician of Faith", "Which spell should I take back with Magician of Faith?", "One you can use soon: Graceful Charity for new cards, Snatch Steal or Heavy Storm when their side is in your way. It works also when they attack her and she falls, and you then play the spell on your turn.",
         "magician of faith which spell", "magician of faith attacked", "take back a spell"),
        ("Sangan", "Does Sangan work when I give it up?", "Yes. It works each time it goes from the field to the graveyard: destroyed, given up for a Tribute, or paid for a card. It does nothing when it is banished or discarded from your hand.",
         "sangan tribute", "sangan discarded", "sangan did nothing"),
        ("Sinister Serpent", "What is Sinister Serpent good for?", "It comes back to your hand at the start of each of your turns. So discard it for Graceful Charity, Raigeki Break or Tribe-Infecting Virus, or give it up for a strong monster. Banished it is gone.",
         "sinister serpent every turn", "what should i discard", "sinister serpent does not come back"),
        ("Spirit Reaper", "How do I get rid of Spirit Reaper?", "Any card that aims at it destroys it: Book of Moon, Enemy Controller, Snatch Steal, Brain Control, Blizzard Dragon. Cards that destroy work too, but no battle. While it stands in attack you can still attack it, and they lose the difference.",
         "purple guy with the sythe 300 wont die", "the reaper with the scythe wont die", "spirit reaper wont die", "300 atk monster can not be destroyed", "attack spirit reaper", "purple skeleton does not die"),
        ("Dekoichi the Battlechanted Locomotive", "How do I draw with Dekoichi?", "Lay him face-down. You draw when he is turned up: by you from the next turn on, or by their attack, though he falls. Summoned face-up he draws nothing.",
         "dekoichi no card", "dekoichi flip", "dekoichi draw"),
        ("Man-Eater Bug", "I destroyed Man-Eater Bug. Does it still destroy my monster?", "Yes. Your attack turned it up, so its Flip happens though it fell. They choose any monster, mostly your strongest. Attack a face-down monster with one you can spare, or take it away first with Nobleman of Crossout.",
         "attacked man eater bug and killed it, does it still get to kill mine", "man eater bug killed my monster", "does a flip effect happen when the monster dies", "beat man eater bug", "my monster died after it won"),
        ("Man-Eater Bug", "Can Man-Eater Bug hit my own monster?", "Yes. Where only your own are there, you may also let it be; else it destroys one of them, or itself. Lay it face-down first: summoned face-up it does nothing.",
         "man eater bug my own monster", "man eater bug summoned face up"),
        ("Metamorphosis", "Which monster can I use for Metamorphosis?", f"One of level 1 for Thousand-Eyes Restrict: a Sheep Token, {listed(ones)}. One of level 5 for Dark Balter the Terrible: Airknight Parshath. A monster you took from them counts as well.",
         "metamorphosis what level", "metamorphosis sheep", "why cant i play metamorphosis", "metamorphosis which monster", "metamorphosis on a stolen monster"),
        ("Thousand-Eyes Restrict", "Thousand-Eyes swallowed my monster. How do I get it back?", "Not at once. When Thousand-Eyes Restrict is destroyed or turned face-down, your monster goes to your graveyard. From there Monster Reborn, Premature Burial or Call of the Haunted bring it back.",
         "thousand eyes ate my dragon how do i get him back", "my monster is stuck to theirs", "swallowed monster back", "what happens to the monster thousand eyes took", "it ate my monster can i get it back", "they swallowed my blue eyes", "my monster was swallowed"),
        ("Thousand-Eyes Restrict", "How do I get rid of Thousand-Eyes Restrict?", "With a card, for no other monster can attack while it is face-up: Smashing Ground, Ring of Destruction, or Snatch Steal, and it is yours. Book of Moon turns it face-down: it lets go, and has 0 DEF when you attack it. "
         "In battle the swallowed monster falls in its place.",
         "thousand eyes restrict cannot attack", "beat thousand eyes", "why can nobody attack", "destroy thousand eyes", "thing with 0 atk ate my monster how to get rid of it", "the one that ate my monster how do i kill it", "how do i beat the thing that swallows monsters", "none of my monsters can attack because of thousand eyes"),
        ("Dark Balter the Terrible", "How do I get Dark Balter?", "By Metamorphosis on a monster of level 5: Airknight Parshath, or a level 5 one you took from them. He has no effect, only his 2000 ATK. Mostly Thousand-Eyes Restrict is the better use of the card.",
         "dark balter summon", "what is dark balter for"),
        ("Ojama Token", "How do I get rid of the Ojamas on my side?", "Give them up to Cannon Soldier or Enemy Controller. For a Tribute Summon they do not count. Or leave them there in defence: whoever attacks one hits nothing else, and it costs you 300 when it is destroyed.",
         "get rid of the ojamas", "ojamas block my field", "the ojamas take all my places", "can i give up an ojama", "are the ojamas bad for me"),
        ("Sheep Token", "Can I give up a sheep for a Tribute Summon?", "No. But a sheep can pay for Metamorphosis, Cannon Soldier or Enemy Controller. They lie in defence with 0 DEF: whoever attacks one destroys it, and you lose no life.",
         "can i sacrifice the sheep for a monarch", "tribute sheep", "what are the sheep for", "sheep token tribute", "use the goats"),
        # ------------------------------------------------ Monarchs
        ("Mobius the Frost Monarch", "Must Mobius destroy two cards?", "No: none, one or two, and yours can be chosen too. It happens only when you give up a monster for him. Brought back from the graveyard he destroys nothing. If a trap destroys him as he comes, it happens all the same.",
         "mobius my own cards", "mobius did nothing", "mobius monster reborn", "mobius one card"),
        ("Thestalos the Firestorm Monarch", "Which card does Thestalos take?", "One of their hand by chance. If it is a monster, they also lose 100 life for each of its levels. With no card in their hand, or when a card brings him back, nothing happens.",
         "thestalos random card", "thestalos did nothing", "thestalos damage"),
        ("Caius the Shadow Monarch", "What should Caius banish?", "Their best card, face-down ones too: it does not come back. A DARK monster costs them 1000 life besides. If no card but Caius lies there, nothing happens. Brought back by a card he does nothing.",
         "caius which card", "caius my own card", "caius 1000 damage", "caius face down card"),
        ("Raiza the Storm Monarch", "What does Raiza do to their next draw?", "The card he puts on their deck is the one they draw next, so they get nothing new. A monster that cost them Tributes costs them again. A Token is gone, and one from outside the deck goes back there.",
         "raiza top of the deck", "raiza which card", "do they draw it again", "raiza on a token"),
        ("Treeborn Frog", "Why does Treeborn Frog stay in the graveyard?", "You have a spell or a trap on your side, and a face-down one counts too. It comes only on your own turn, once a turn, when you call it out of your graveyard, and not while another one of yours is face-up. It is not your one summon, so give it up for a monarch.",
         "frog stays in the graveyard why", "treeborn frog does not come back", "how do i get the frog back", "treeborn frog and traps", "frog for a monarch"),
        ("Cyber Dragon", "When can I summon Cyber Dragon for free?", "While they have a monster and you have none. That is not your one summon, so you can give it up for a monarch in the same turn, or summon another monster beside it.",
         "cyber dragon without tribute", "cyber dragon wont come out", "cyber dragon and a monarch"),
        ("Gravekeeper's Spy", "Whom does Gravekeeper’s Spy bring?", "A second Spy or a Guard, face-up in defence. Its own Flip does not happen, because it comes face-up. It works also when they attack the Spy, and its 2000 DEF stops most of them.",
         "gravekeepers spy which monster", "spy brings guard", "gravekeeper spy attacked"),
        ("Gravekeeper's Guard", "What if Gravekeeper’s Guard sends a monster back?", "It goes to its owner’s hand, and they can summon it again. So take one that cost them Tributes, or a stolen or brought-back one. A Token is gone, and one from outside the deck goes back there.",
         "gravekeepers guard which monster", "guard send back", "gravekeeper guard on a fusion"),
        ("Mystic Tomato", "Whom should Mystic Tomato bring?", "A second Tomato holds longest, and Sangan fetches a monster when it falls. Spirit Reaper cannot be destroyed in battle, but he comes in attack with 300, so you lose the difference while he is attacked. It works only when battle destroys the Tomato.",
         "mystic tomato which monster", "tomato did nothing", "what can mystic tomato summon"),
        ("Kuriboh", "How do I use Kuriboh?", "Keep it in your hand. When they attack, discard it, and that one attack costs you no life. Your monster can still fall. It is the only monster that answers from the hand.",
         "kuriboh from the hand", "when do i discard kuriboh", "kuriboh did not save my monster"),
        ("Soul Exchange", "Can I give up their monster with Soul Exchange?", "Yes, for a Tribute Summon in this turn, instead of one of yours, also a face-down one. For a monarch it is enough alone. You cannot attack this turn, and Tokens cannot be taken. Play it before your one summon.",
         "soul exchange tribute their monster", "soul exchange cannot attack", "why cant i play soul exchange", "use their monster for my monarch"),
        ("Brain Control", "Can I give up a monster I took with Brain Control?", "Yes, for a monarch or anything else, and it goes to their graveyard. Then you need not give it back. You can attack with it first, but a summon after that ends your attacks. A face-down monster you cannot take.",
         "brain control then tribute it does that work", "brain control tribute", "brain control attack", "keep the monster from brain control", "sacrifice the monster i took"),
        ("Lightning Vortex", "Which monsters does Lightning Vortex destroy?", "All of theirs that are face-up, and none of yours. You must discard a card for it. Two monsters or more are worth it, one mostly not.",
         "lightning vortex face down", "lightning vortex discard", "is lightning vortex worth it"),
        ("Dark Hole", "Does Dark Hole destroy my own monsters?", "Yes, every monster of both sides, face-down ones too. Play it before you summon, when they have more there than you.",
         "dark hole my monsters", "when should i play dark hole", "dark hole face down"),
        ("Monster Reborn", "Whom can I bring back with Monster Reborn?", "Any monster from your graveyard or theirs, in attack or defence. Not those that say they come only one way, such as Black Luster Soldier, Lava Golem or Five-Headed Dragon. A monarch comes back without what it does.",
         "monster reborn their graveyard", "monster reborn on a monarch", "what can monster reborn bring back", "take a monster from their graveyard"),
        ("Graceful Charity", "Which two cards should I discard for Graceful Charity?", "Those that work from the graveyard, or come back: The White Stone of Legend, Blue-Eyes White Dragon for Monster Reborn, Treeborn Frog, Sinister Serpent, or a LIGHT and a DARK monster for Black Luster Soldier.",
         "graceful charity discard which", "what to throw away for graceful charity"),
        # ------------------------------------------------ Burn
        ("Stealth Bird", "How often does Stealth Bird do its 1000?", "Once on each of your turns: turn it up, they lose 1000, and in the same turn let it turn itself face-down again. It does it also when they attack it. To stop it, banish it with Nobleman of Crossout, or beat its 1700 DEF.",
         "stealth bird every turn", "how do i stop stealth bird", "stealth bird keeps doing 1000", "bird turns face down again"),
        ("Des Koala", "How do I lose less life to Des Koala?", "It takes 400 for each card in your hand when it is turned up, also by your own attack. So play your cards or lay them down first, or banish it face-down with Nobleman of Crossout.",
         "des koala damage", "des koala attacked", "lost life when i attacked the koala"),
        ("Marshmallon", "How do I get rid of Marshmallon?", "With a card, never in battle: Smashing Ground, Raigeki Break, Caius the Shadow Monarch. If you attack it while it is face-down, you lose 1000. Face-up and in attack you can hurt them through it, in defence only with a monster that Pierces.",
         "marshmallon wont die", "lost 1000 when i attacked", "the white blob wont die", "marshmallon attack"),
        ("Giant Germ", "Should I attack Giant Germ?", "Better not: it costs you 500 life, and the other Germs come out of the deck at once, three in all. Each costs 500 again. Destroy it with a card instead, and nothing happens.",
         "giant germ keeps coming", "giant germ 500", "another germ came"),
        ("Lava Golem", "They gave me a Lava Golem. What do I do with it?", "It cost you two monsters and takes 1000 life at the start of each of your turns. But it is yours: attack with its 3000 at once, and give it up as soon as you can, for a Tribute Summon, Enemy Controller or Cannon Soldier.",
         "burn just gave me a 3000 monster for free is that good", "why do i have a lava golem", "a 3000 monster on my side", "lose 1000 every turn", "how do i get rid of lava golem", "the lava monster on my side"),
        ("Lava Golem", "When can I play Lava Golem?", "When they have two monsters that are no Tokens: you give up those two, and it stands on their side. It takes the place of your one summon. Have a card ready that stops its 3000 ATK, such as Gravity Bind or Messenger of Peace.",
         "lava golem wont come out", "why cant i play lava golem", "is lava golem dangerous for me"),
        ("Solar Flare Dragon", "Why can’t I attack Solar Flare Dragon?", "Another monster of the Pyro type stands beside it, mostly a second one, and each covers the other. Destroy one with a card, and the last can be attacked. Each of them costs you 500 at the end of their turn.",
         "two solar flare dragons", "solar flare dragon cannot be attacked", "lose 500 every turn", "how do i beat solar flare dragon"),
        ("Messenger of Peace", "Who can still attack with Messenger of Peace there?", "Monsters with less than 1500 ATK, on both sides, counted as the number stands now. Its owner pays 100 life each turn, or it goes. Destroy it with Mystical Space Typhoon or Heavy Storm.",
         "messenger of peace cannot attack", "how do i attack with messenger of peace out", "messenger of peace 100"),
        ("Gravity Bind", "How can I still attack with Gravity Bind there?", f"With monsters up to level 3, such as {_bound()}. Elemental HERO Wildheart attacks too, because traps do nothing to him, and so does Thousand-Eyes Restrict. Or destroy it with Mystical Space Typhoon or Heavy Storm.",
         "gravity bind is out how can i still attack", "gravity bind who can attack", "my monsters cannot attack because of gravity bind", "get rid of gravity bind", "level 3 monsters gravity bind"),
        ("Swords of Revealing Light", "How long do the Swords of Revealing Light last?", "Three turns of the side that is held, then they are gone. The other side may attack all the while. Face-down monsters are turned up as the card comes, and their Flip happens. Mystical Space Typhoon ends it sooner.",
         "swords of revealing light how many turns", "their swords stop my attacks", "do swords trigger flip effects", "can i attack with my own swords"),
        ("Wave-Motion Cannon", "When should I fire Wave-Motion Cannon?", "On your own turn, when its charges are enough to finish them, or as soon as you fear a Heavy Storm: destroyed before that, it does nothing. It does 1000 for each of your turns that began since you played it.",
         "wave motion cannon when", "how much does the cannon do", "stop the wave motion cannon"),
        ("Nightmare Wheel", "How do I get Nightmare Wheel off my monster?", "Destroy the card with Mystical Space Typhoon or Heavy Storm, turn the monster face-down with Book of Moon, or give the monster up. Until then it neither attacks nor turns, and you lose 500 at the start of each of their turns.",
         "spiky wheel stuck on my monster how do i get it off", "a wheel on my monster", "my monster is on a wheel", "get rid of nightmare wheel", "tribute the monster on the wheel"),
        # ------------------------------------------------ Dragons
        ("Blue-Eyes White Dragon", "How do I get Blue-Eyes White Dragon out?", "Ancient Rules summons it out of your hand and nothing is given up. Or let it go to the graveyard, with Trade-In for two new cards, and bring it back with Monster Reborn, Premature Burial or Call of the Haunted. Without these it costs two of your monsters.",
         "2 blue eyes in hand and nothing else what now", "blue eyes stuck in my hand", "too many big monsters in my hand", "what do i do with blue eyes", "how do i summon the white dragon"),
        ("The White Stone of Legend", "When does The White Stone of Legend work?", "Each time it goes to the graveyard, from wherever: discarded, given up or destroyed. You take a Blue-Eyes White Dragon from your deck. With none left in the deck nothing happens. Best discard it for Cards of Consonance.",
         "white stone of legend discarded", "white stone does nothing", "how do i use the white stone"),
        ("Blizzard Dragon", "What does Blizzard Dragon stop?", "One monster of theirs, face-down ones too: it neither attacks nor turns through their next turn. What it can do otherwise still works, and it can be given up. Blizzard Dragon may still attack in the same turn. A Spirit Reaper is destroyed by it.",
         "blizzard dragon and attack", "my monster is frozen", "blizzard dragon every turn", "how long is my monster frozen"),
        ("Spear Dragon", "What about Spear Dragon after its attack?", "It turns to defence with 0 DEF, so almost anything destroys it, but you lose no life by that. On your next turn turn it back, and it can attack again. So attack with it last, when they have little left to hit back with.",
         "spear dragon turned to defence", "spear dragon 0 def", "protect spear dragon"),
        ("Masked Dragon", "Whom should Masked Dragon bring?", f"One of these: {listed(dragons, 'or')}. A second one holds longest. With The White Stone of Legend you take a Blue-Eyes when it falls in its turn. It works only when battle destroys it.",
         "masked dragon which dragon", "masked dragon did nothing"),
        ("Decoy Dragon", "When does Decoy Dragon work?", "When they attack it while it is face-up, and a Blue-Eyes White Dragon lies in your graveyard: that one comes and takes the attack. Face-down it does not work. Five-Headed Dragon does not come this way.",
         "decoy dragon did nothing", "decoy dragon face down", "should i attack decoy dragon", "attacked a small dragon and blue eyes came"),
        ("Dragon's Mirror", "How do I get Five-Headed Dragon?", "With Dragon’s Mirror and five Dragons on your side and in your graveyard together: they are banished, and it comes from beside your deck, with 5000 ATK. It is never drawn. Take the five from the graveyard first.",
         "five headed dragon", "why cant i play dragons mirror", "the small dragon under my deck", "how do i use dragons mirror", "the dragon under my deck with a 1"),
        ("Five-Headed Dragon", "How do I beat Five-Headed Dragon?", "With a card: Smashing Ground, Mirror Force, Snatch Steal, Bottomless Trap Hole. In battle only a LIGHT monster can destroy it, and none has 5000 ATK by itself. Once destroyed it does not come back.",
         "five headed dragon 5000", "5000 atk what now", "kill five headed dragon"),
        ("Ancient Rules", "Which monster can I summon with Ancient Rules?", "One of level 5 or higher that has no effect, out of your hand: in Dragons that is Blue-Eyes White Dragon. Nothing is given up for it, and it is not your one summon of the turn.",
         "ancient rules which monster", "ancient rules wont work"),
        ("Cards of Consonance", "What can I discard for Cards of Consonance?", f"A Dragon with 1000 ATK or less: {listed(cheap, 'or')}. The White Stone is best, because it fetches a Blue-Eyes White Dragon besides the two cards.",
         "cards of consonance which card", "why cant i play cards of consonance"),
        ("Trade-In", "What can I discard for Trade-In?", "A level 8 monster out of your hand, which is Blue-Eyes White Dragon. That is no loss: from the graveyard Monster Reborn, Premature Burial or Call of the Haunted bring it back.",
         "trade in which card", "why cant i play trade in", "should i discard blue eyes"),
        ("Stamping Destruction", "Why can’t I play Stamping Destruction?", "You need a Dragon that is face-up on your side, and a spell or trap to destroy. The 500 hits whoever has that card, so choose one of theirs.",
         "stamping destruction dragon", "stamping destruction 500"),
    ])
