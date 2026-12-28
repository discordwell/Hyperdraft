"""What people ask about the boats and orders of Depths while they play. `tests/table/test_depths_cards.py` plays the cards."""
from __future__ import annotations

from src.cards.depths.fleets import CARDS, FLEETS
from src.engine import depths_core as C
from src.wiki.about import Row, in_general, listed

_N = {name: card.n for name, card in CARDS.items()}
_FINDERS = "a look, Periscope Sweep, Sea Scout, Recon Drone or Listening Post"
_COUNTS = ("no", "one", "two", "three", "four", "five", "six")


def _boats(when) -> list[str]:
    """The boats of the fleets of which this holds, the cheapest first."""
    return [c.name for c in sorted({c for f in FLEETS.values() for c, _ in f.list if c.kind == C.BOAT and when(c)}, key=lambda c: (c.torpedoes, c.name))]


def _twice() -> list[Row]:
    """A second copy of a standing order, of those a fleet has two of."""
    said = {
        "Wolfpack Doctrine": "Yes. Each copy gives every boat 1 more for each shot already fired this turn, from the turn after you play it, and Pack comes on top. With two of them the third shot of a Wolf Cub has 7 power.",
        "Black Sea Doctrine": "Yes. Each copy does 1 damage for each dark boat, so two copies do twice as much.",
        "Crush-Depth Doctrine": "Yes. With two of them each dive does 2 damage to the Flagship. Diving is free with one already.",
    }
    return [(name, f"Does a second {name} add up?", answer, f"does {name} stack", f"two {name} at once") for name, answer in said.items()]


#: No boats one fires at as at others, or with a row by hand.
_OWN_WAY = ("Rubber Decoy", "Magnetic Mine", "Phantom")


def beaten() -> list[str]:
    return [n for n in _boats(lambda c: True) if n not in _OWN_WAY]


def sinks(name: str) -> list[str]:
    """From each fleet the cheapest boat whose shot sinks it at its own depth; none whose power hangs on something."""
    plain = [n for n in _boats(lambda c: c.power >= CARDS[name].hull and not c.keys & {"pressure", "pack", "aircraft"}) if n != name and n not in _OWN_WAY]
    fleets = [{c.name for c, _ in f.list} for f in FLEETS.values()]
    return [n for n in plain if any(n == next((x for x in plain if x in fleet), None) for fleet in fleets)]


def _beat(name: str) -> Row:
    card, by = CARDS[name], sinks(name)
    says = [f"It has a hull of {card.hull}. " + (f"One shot of {listed(by, 'or')} sinks it from the same depth." if by else "At the power printed on it no boat sinks it with one shot, only a [Phantom] that has stayed dark and grown for some turns. But damage stays on it, so fire with two or finish it next turn.")]
    says.append("It cannot leave the Surface, so it can hardly hide." if card.top == card.floor else f"It can go down to {C.DEPTH_NAMES[card.floor]}, so find it first.")
    if "aircraft" in card.keys:
        says.append("It never fires back.")
    elif card.power:
        back = "harder the deeper it lies" if "pressure" in card.keys else f"with {card.power + C.RAID} at the Surface and {card.power} below it" if "raider" in card.keys else f"with {card.power}"
        far = "from any depth" if "homing" in card.keys else "1 less for each depth between you"
        says.append(f"If it is loaded, it fires back {back}, {far}. Once it has fired in its own turn, it cannot.")
    return (name, f"How do I sink {name}?", " ".join(says), f"how do i beat {name}", f"what sinks {name}", f"how do i get rid of {name}", f"how do i destroy {name}", f"how do i kill {name}")


def about() -> list[Row]:
    return in_general([
        *(_beat(n) for n in beaten()),
        ("Drone", "How do I stop their Drones?", "Any shot sinks one, but with Flagship Aurora they get a Torpedo back for each. So sink the boat they come from first, Light Carrier or Fleet Carrier, and fire at Drones only with shots left over. "
         "Drones never guard and never fire back.",
         "how do i get rid of drones", "how do i kill drones", "how do i sink a drone", "too many drones", "drones keep hitting me"),
        ("#firing", "What can my Flagship do?", "All that a boat does: it fires, dives, rises and guards, but it cannot lie at every depth. A shot shows where it lies, and when it sinks you have lost.",
         "can my flagship shoot", "can my flagship attack", "can the flagship guard", "can i move my flagship"),
        ("#dark", "Why did I lose Sonar?", "You found a Rubber Decoy: it is gone, and 2 Sonar with it. Or a Patrol Bomber of theirs fired, which takes 1. A look, a dive and some orders cost Sonar too.",
         "my sonar is gone", "where did my sonar go", "they took my sonar"),
        # ------------------------------------------------ finding is not the same as seeing
        ("Hunter-Killer", "When does Hunter-Killer do its 2 damage?", f"Each time you find a boat that was dark: by {_FINDERS}. It costs no torpedo and nobody can guard against it. "
         "A boat that the light or a Star Shell shows is seen and not found, so it takes nothing.",
         "star shell with hunter killer no damage", "hunter killer did nothing", "hunter killer didnt trigger", "does the light trigger hunter killer", "does hunter killer work with recon drone"),
        ("Star Shell", "Does Star Shell count as finding a boat?", "No. It only lights the depth: you see what lies there until your next turn, and can fire at it. "
         "What happens when a boat is found does not happen, so a Rubber Decoy does not burst, and Hunter-Killer does no damage.",
         "star shell with hunter killer", "does star shell trigger echo repeater", "star shell and rubber decoy", "they are seen but not found", "is the boat still visible after star shell"),
        ("Echo Repeater", "What does Echo Repeater do to a boat I find?", "It cannot guard this turn: its torpedo is gone until its own next turn begins. It works each time you find a dark boat, "
         f"by {_FINDERS}, and not when the light shows one.",
         "echo repeater takes the torpedo", "can the boat still guard after i found it with echo repeater", "echo repeater and periscope sweep"),
        ("Periscope Sweep", "Is Periscope Sweep better than a look?", "For a deep boat, yes. It costs 1 Sonar however deep the boat lies, and you draw a card. It counts as finding. You cannot play it while you see all their boats.",
         "why cant i play periscope sweep", "sweep or look", "find a boat at crush cheaply", "cheap way to find a deep boat"),
        ("Rubber Decoy", "How do I get rid of a Rubber Decoy without losing Sonar?", "Let the light or a Star Shell show it. Then nothing bursts, and you can fire at it. If you find it, by a look or a card, you lose 2 Sonar more and they draw a card. "
         "A dark shape that cost 1 Torpedo and never fires may be one, or a Magnetic Mine.",
         "get rid of the fake sub", "the fake submarine", "fake boat burst and i lost sonar", "i looked at a boat and lost sonar", "decoy cost me sonar", "found boat disappeared", "which shadow is fake", "how do i tell the decoy from a real boat"),
        ("Diesel Whisper", "When does Diesel Whisper draw its cards?", "When they find it by a look or a card. If it shows itself by firing or guarding, or lies in the light, you draw nothing.",
         "diesel whisper no cards", "i fired with diesel whisper and drew nothing", "should i look at diesel whisper"),
        ("Listening Post", "What does Listening Post do?", "It finds every boat of theirs that comes to its depth after it: launched there, risen or dived there. One that they launch there has no torpedo until their next turn, so it cannot guard. What lay there before "
         "stays dark. It has no power to fire with, but it can guard once and take the hit with its 3 hull.",
         "listening post does not find the boat", "how does the listening post work", "they always find my boat when i go to that depth", "my new boat has no torpedo", "listening post 0 power", "can listening post guard"),
        ("Recon Drone", "Which boat does Recon Drone find?", "At the start of your turn the one that lies highest, and only at Periscope or the Surface. Boats lower than that it never finds. It counts as finding, so Hunter-Killer does its damage.",
         "recon drone finds nothing", "recon drone did nothing", "recon drone and hunter killer"),
        ("Sea Scout", "Can Sea Scout find the Flagship?", "Yes, any dark boat, however deep, and it costs no Sonar. If none is dark, it is launched all the same and finds nothing.",
         "use sea scout on the flagship", "sea scout with nothing to find", "who should i find with sea scout"),
        # ------------------------------------------------ firing twice, loading
        ("Quick Reload", "How can a boat fire twice in one turn?", "It must be loaded again after its shot: by Quick Reload, by firing Wolf Admiral, by Emergency Blow, or by rising if it is Shadow Vector. Your Flagship only Wolf Admiral loads. The Ace loads itself when its shot sinks a boat.",
         "fire twice with the same boat", "shoot again this turn", "two shots with one boat", "attack twice", "second shot in one turn", "reload a boat this turn"),
        ("Quick Reload", "What can I use Quick Reload on?", "On a boat of yours that has fired this turn, but not on your Flagship. It can then fire again, or keep the torpedo to guard on their turn. A boat launched this turn is loaded already and must wait for all that.",
         "quick reload on the flagship", "why cant i play quick reload", "quick reload on a new boat", "reload my flagship"),
        ("Wolf Admiral", "Does Wolf Admiral load the boats that have fired?", "Yes, all your other boats, your Flagship too, and they can fire again at once. Launch it a turn ahead: it must fire to load them. Then fire all the others first, then Wolf Admiral, then all the others again. It loads them once a turn, even if Quick Reload lets it fire twice.",
         "when to play wolf admiral", "wolf admiral before or after firing", "wolf admiral and boats launched this turn", "wolf admiral did not load my boats"),
        ("The Ace", "Why did The Ace not load again?", "It loads only when you fire it on your own turn and that shot sinks a boat, the guard that steps in too. What it fires back as a guard does not count.",
         "ace didnt reload when it killed something on their turn", "the ace sank a boat and has no torpedo", "how often can the ace fire", "does the ace reload when it guards"),
        ("Shadow Vector", "Can Shadow Vector fire twice?", "Yes. Fire, let it rise one depth, which is free, and it is loaded and fires again. It does so once a turn, and it must have a depth above it. Emergency Blow lets it rise and load too.",
         "how do i use shadow vector", "shadow vector rise and shoot", "shadow vector two shots"),
        ("Emergency Blow", "What can I use Emergency Blow on?", "On any boat of yours but the Flagship, one launched this turn too. It rises to the Surface and is loaded, so a boat that has fired can fire again. In the light they see it.",
         "emergency blow on the flagship", "emergency blow on a boat that has fired", "emergency blow on a boat launched this turn"),
        # ------------------------------------------------ guards
        ("Saturation Strike", "Can the boat I hit still fire back after Saturation Strike?", "No. Firing back is guarding, and nobody can guard against any of your shots this turn, the boat you fire at neither. So play it before your first shot.",
         "saturation strike does the target still shoot back", "does saturation strike last the whole turn", "saturation strike against silent hunter", "when to use saturation strike"),
        ("Crash Boat", "Can Crash Boat guard?", f"Yes, once. It takes the hit for another boat and fires back with up to {CARDS['Crash Boat'].power}. It has 1 hull, so it nearly always sinks, but it can take a much larger boat with it. When you fire it on your own turn it sinks after the shot in any case, "
         "and the boat it hits does not fire back.",
         "crash boat can it block", "crash boat as a guard", "does crash boat sink when it guards", "crash boat sank itself", "my crash boat is gone after shooting", "how do i use crash boat"),
        ("Escort Frigate", "Which shots can Escort Frigate guard against?", "Every shot at a boat of yours, even far below, though it lies at the Surface itself. That uses up its torpedo, so it does it once a turn. It loses nothing to distance when it fires back.",
         "can escort frigate protect my flagship", "escort frigate guard deep", "what does cover mean on escort frigate"),
        ("Bathyscaphe", "How often can Bathyscaphe guard?", "Against every shot that passes its depth, all turn long, as long as its 5 hull lasts. It never uses up its torpedo, and does no damage back.",
         "can bathyscaphe block more than once", "bathyscaphe 0 power what for", "best guard for my flagship", "bathyscaphe guard twice"),
        ("Drone", "Can Drones guard?", "No. They are aircraft, and aircraft never guard. They only fire: at once in the turn they come, and with full power at any depth.",
         "cant block with my planes", "drones block", "why wont my drones defend", "patrol bomber recon drone guard"),
        ("Air Cover", "Can they fire back at my Drones with Air Cover?", "No. Nobody can guard against a Drone or a Recon Drone then, and firing back is guarding. Patrol Bomber is no Drone, so against that they still can.",
         "air cover patrol bomber", "does air cover work for recon drone", "what does air cover do"),
        # ------------------------------------------------ the dark
        ("Phantom", "How do I stop a Phantom?", "Find it and sink it in the same turn. It gains 1 power at the end of each of its owner's turns in which it is dark, and keeps it. If you only find it, it dives and goes on growing.",
         "phantom gets stronger every turn", "phantom keeps growing", "what beats phantom", "does the phantom lose its power when i find it", "how strong is phantom now"),
        ("Black Sea Doctrine", "What can I do against Black Sea Doctrine?", "Find or sink their boats, and find them late in your turn, for each one counts only while it is dark at the end of their turn. Their Flagship counts too, a Magnetic Mine does not. The order itself cannot be taken away, nor guarded against.",
         "black sea doctrine keeps hurting me", "stop black sea doctrine", "which boats count for black sea doctrine", "does the flagship count for black sea doctrine", "i lose hull at the end of every turn"),
        ("Night Hunter", "Is Night Hunter hidden after it has fired?", "Only when its shot sinks a boat, and only outside the light. Then it is dark again without a dive. If the target lives, it is seen like any other.",
         "night hunter still visible", "night hunter goes dark"),
        ("Snorkel Boat", "Does Snorkel Boat have its 2 more power when it fires?", "Yes, if it was dark before the shot, and also when it guards from the dark. After that it is seen and has only 2, until it dives again.",
         "when does ambush count", "snorkel boat only does 2", "ambush bonus lost"),
        ("Stalker", "How do I guard against a boat I cannot see?", f"When it fires dark, you must look at it first, and only then may a boat of yours guard. So keep 2 or 3 Sonar for their turn. Boats that can do it: {listed([*_boats(lambda c: 'silent' in c.keys), 'Flagship Umbra'])}.",
         "they shot me and i didnt get to defend", "silent boat shot me", "i could not guard against the shot", "who shot me", "a torpedo out of the dark", "it did not let me block"),
        ("Jammer Boat", "Why does a look cost more?", "A Jammer Boat of theirs makes a look at each of their other boats 1 Sonar dearer, and a Cold Layer at that depth 2. A look at the Jammer Boat itself costs what it always does, so find and sink that first. As long as it lives your aircraft do 1 damage less.",
         "looking costs more sonar than before", "jammer boat flagship cost", "why is the number on the dark boat higher", "two jammer boats", "my drones do less damage"),
        ("Whisper Below", "Which boats does Whisper Below hide?", "All of yours that they have found, your Flagship too, without moving them. Those that lie in the light are still seen.",
         "whisper below did not hide my boat", "whisper below in the light", "hide my flagship without diving"),
        ("Cold Layer", "How long does a Cold Layer last?", "To the end of the match, at the depth you chose, even when the light has long passed it. A Star Shell shows your boats there all the same, and a boat they have already found stays found until it dives.",
         "cold layer and star shell", "does the light go through the cold layer", "which depth for cold layer", "cold layer and the light"),
        ("Nightfall", "Is Nightfall wasted while the light is at the Surface?", "No. It cannot go higher, but it stays there three rounds longer, and you draw a card.",
         "nightfall in the first round", "nightfall early", "when to play nightfall", "light back up"),
        ("Dawn Sortie", "Does Dawn Sortie show my own boats too?", "Yes. The light is the same for both sides, so your boats at that depth are seen as well. The next depths are lit earlier too.",
         "dawn sortie my flagship is visible", "does the light help both", "when to play dawn sortie"),
        ("Operational Brief", "Which boats count for Operational Brief?", "Every boat of yours that is dark when you play it, your Flagship too. A Magnetic Mine does not count. So play it before you fire.",
         "operational brief how many cards", "does the flagship count for operational brief"),
        ("Chart Plot", "What counts for Chart Plot?", "Each depth with at least one boat of yours, the Flagship's too. Two boats at one depth count once, so five cards are the most.",
         "chart plot how many cards", "how do i draw more with chart plot"),
        # ------------------------------------------------ mines, orders, damage without a shot
        ("Magnetic Mine", "Which shadow is the mine?", "One that cost 1 Torpedo and never moves or fires. It can also be a Rubber Decoy. When their turn begins it does 5 damage to the boat with the most hull at its depth, often the Flagship, and nobody can guard. So move the Flagship to another "
         "depth, or look at the shape and sink it: it has 1 hull.",
         "how do i find the mine", "is there a mine at this depth", "get rid of the mine", "sweep the mine", "can the mine hit my flagship", "whom does the mine hit", "mine did 5 damage"),
        ("Implosion", "Which boat can I use for Implosion?", "Any boat of yours that lies at Crush, also one that you launched there this turn or that has fired, but not the Flagship. The damage is the hull it still has: 8 with an unhurt Triton, 6 with Black Demon. "
         "Nobody can guard against it, and their Flagship need not be seen.",
         "can they use implosion on a boat they launched this turn", "implosion on a new boat", "implosion took 8 from my flagship", "how do i stop implosion", "why cant i play implosion", "how much damage does implosion do"),
        ("Charge Pattern", "Does Charge Pattern hit boats I cannot see?", f"Yes, every boat of theirs at that depth, mines and the Flagship too: {_N['Charge Pattern']} damage each, and nobody can guard. It cannot be sent to the Surface, and does not show you what lies there. Against it, spread your boats over two depths.",
         "is it safer to put everything at crush", "all my boats at one depth", "should i keep my boats together", "charge pattern hit all my boats", "charge pattern flagship"),
        ("Heavy Torpedo", "Can they guard against Heavy Torpedo?", f"No. It is an order and no shot: {_N['Heavy Torpedo']} damage at any depth, to the Flagship too, and distance takes nothing off. You only have to see the boat.",
         "heavy torpedo on the flagship", "heavy torpedo distance", "why cant i play heavy torpedo"),
        ("Ditching Run", "Which boat should I sink for Ditching Run?", f"A Drone that has already fired. With Flagship Aurora a lost Drone gives back 1 Torpedo, which is all that Ditching Run costs. It does {_N['Ditching Run']} damage to any boat you see, and nobody can guard.",
         "should i sacrifice drones for torpedos", "sacrifice a drone", "ditching run and flagship aurora", "is it worth losing a drone", "can i use my flagship for ditching run"),
        ("Hammerhead", "Does Ram hurt a Flagship they have hidden?", "Yes. What Hammerhead has left over after sinking a boat hits their Flagship, wherever it lies and dark or not. If a guard steps in and sinks, it counts for that one.",
         "hammerhead extra damage", "ram and the flagship", "what does ram do"),
        ("Triton", "Whom else does Triton hit?", f"Every other boat of theirs at the depth of its target takes {_N['Triton']} damage, dark ones and the Flagship too. That happens before anybody can guard. Its target is the boat you fired at, also when another one guards: the target then takes nothing. When Triton guards, it does not.",
         "triton hits all boats", "triton flagship at the same depth", "triton splash damage"),
        ("Long Hunter", "Can Long Hunter hit the Flagship from anywhere?", "Yes, from any depth with all its 5 power, if you see the Flagship. If another boat guards, that one is hit, and you draw no cards.",
         "long hunter did not draw", "long hunter distance"),
        # ------------------------------------------------ Drones and room
        ("Light Carrier", "Why did Light Carrier not launch a Drone?", f"There was no room. Only {_COUNTS[C.ROOM]} of your boats fit at one depth, and Drones can only be at the Surface, where Light Carrier lies too. Make room: fire a Crash Boat, which sinks then, or sink a Drone with Ditching Run.",
         "light carrier didnt make a drone this turn", "no new drone", "surface is full", "drone did not come", "how many drones can i have"),
        ("Drone Swarm", "What if there is no room for all three Drones?", "As many come as fit: six of your boats can lie at the Surface. If it is full, you cannot play Drone Swarm.",
         "drone swarm only gave me 2", "why cant i play drone swarm", "drone swarm with fleet carrier"),
        ("Drone Swarm", "Drone Swarm now, or save for Hunter-Killer?", "Drone Swarm if you see a boat worth three shots now, because Drones fire at once. Hunter-Killer comes later but goes on working: 2 damage for each boat you find from then on.",
         "drone swarm or save for hunter killer", "what should i buy with 3 torpedoes", "save up for the bigger boat"),
        ("Fleet Admiral", "Fleet Admiral or Hunter-Killer first?", "Hunter-Killer in the first three rounds: as long as the light only reaches the Surface, the Admiral adds nothing. Later the Admiral, if you have Drones there.",
         "fleet admiral first", "hunter-killer or fleet admiral", "when should i launch fleet admiral", "is fleet admiral good at the start"),
        ("Fleet Admiral", "How strong do my Drones get with Fleet Admiral?", "They have 1 more power for each depth the light has sunk: 5 power once it reaches Crush. Two Fleet Admirals add up, and Fleet Carrier adds 1 more. Recon Drones count as Drones, Patrol Bomber does not.",
         "fleet admiral and dawn sortie", "do two fleet admirals stack", "fleet admiral recon drone", "fleet carrier and fleet admiral"),
        ("Flagship Aurora", "When does Flagship Aurora give a Torpedo?", "Each time a Drone of yours is lost: shot down, or sunk by Ditching Run. Recon Drones count too, other aircraft do not.",
         "torpedo back for a lost drone", "why did they get a torpedo when i shot the drone", "should i shoot the drones"),
        # ------------------------------------------------ power
        ("Pack Leader", "Whom does Pack Leader make stronger?", "Every other boat of yours at its own depth, your Flagship too. Two Pack Leaders at one depth help each other. If it sinks or moves away, the others lose the power at once.",
         "pack leader flagship", "do two pack leaders stack", "why is my boat weaker now"),
        ("Wolf Cub", "How does Pack count?", "Each shot your side has already fired this turn gives 1 power, so fire the boats without Pack first. On their turn it does nothing: a boat that guards has its plain power.",
         "wolf cub power", "why is my wolf cub only 1", "pack when guarding", "which boat should fire first"),
        ("Coastal Raider", "Where should Coastal Raider lie?", "At the Surface it has 4 power, at Periscope only 2. In the light they see it, though, so rise in the turn in which you fire: rising is free.",
         "coastal raider power", "why did coastal raider get weaker", "coastal raider wont go down", "coastal raider wont go to the bottom"),
        ("Deep Lurker", "How strong is Deep Lurker?", "1 at the Surface and 1 more for each depth below it: 5 at Crush. Fired from there at a boat higher up, the shot still loses 1 for each depth on the way.",
         "deep lurker power", "deep lurker at crush"),
        ("Flagship Umbra", "Which boats does Flagship Umbra make stronger?", "All your other boats while they are dark: 2 more power, in the shot that shows them too. A boat they have found has to dive to get it back.",
         "flagship umbra bonus", "why is my boat weaker when they see it", "umbra and snorkel boat"),
        ("Old Campaigner", "Does Old Campaigner give a Torpedo when it guards?", "No, only when you fire it on your own turn. The Torpedo can be spent at once.",
         "old campaigner no torpedo"),
        ("Patrol Bomber", "When should I fire Patrol Bomber?", "Whenever you can see a target. Each shot also takes 1 Sonar from them, even when a guard steps in, so they can look and dive less on their next turn. It has 1 hull and cannot guard.",
         "patrol bomber sonar", "patrol bomber why"),
        # ------------------------------------------------ diving
        ("Twin Screws", "Does Twin Screws double Crush-Depth Doctrine?", "No. It doubles what the boat itself does when it dives, so Black Demon does 6 and Flagship Leviathan repairs 4. The Doctrine still does its 1 damage once for each dive.",
         "twin screws double crush depth doctrine", "twin screws and black demon", "twin screws flagship leviathan", "what does twin screws double", "twin screws pressure probe"),
        ("Crush-Depth Doctrine", "How do I stop Crush-Depth Doctrine?", "You cannot take it away, and nobody can guard against it. Each of their boats dives once a turn, once more with Dive Order, and not below Crush. So sink the boats that still have depths below them, and win soon.",
         "crush depth doctrine hurts me every turn", "how often can they dive", "what beats deep strike diving", "does dive order count for crush depth doctrine"),
        ("Dive Order", "Can a boat dive twice in one turn?", "Yes, with Dive Order: it lets every boat of yours dive one depth, also one that has moved or was launched this turn. All that happens on a dive happens again.",
         "dive order after i already dived", "dive order new boats", "dive order and black demon", "two dives in one turn"),
        ("Black Demon", "How often does Black Demon do its 3 damage?", "Each time it goes one depth down, seen or not, and nobody can guard. Launched at the Surface it has four dives in it, one a turn and one more with Dive Order. Rising brings a dive back.",
         "black demon damage", "where should i launch black demon", "how do i stop black demon", "black demon at crush does nothing"),
        ("Salvage Diver", "What does Salvage Diver bring back?", "The last boat of yours that sank, to your hand, and you pay for it again. It happens only as it dives from Deep to Crush. Nothing comes while your hand is full.",
         "salvage diver got nothing", "get a sunk boat back", "bring back a lost boat", "salvage diver launched at crush"),
        ("Flagship Leviathan", "How does Flagship Leviathan get its hull back?", f"It repairs {_N['Flagship Leviathan']} with each dive, 4 with Twin Screws, up to 25. It starts at Mid and can dive only as far as Crush, then it must rise first, and rising repairs nothing.",
         "repair my flagship", "how do i heal my flagship", "leviathan repair", "their flagship repairs itself"),
        ("Pressure Probe", "Is Pressure Probe free?", "Nearly. It costs 1 Torpedo and gives 1 with each dive, 2 with Twin Screws. A dive costs 1 Sonar unless Crush-Depth Doctrine makes it free.",
         "pressure probe torpedoes", "more torpedoes with deep strike"),
        ("Pressure Hull Veteran", "When does Pressure Hull Veteran draw a card?", "Each time it goes one depth down, by its own dive or by Dive Order, and twice with Twin Screws. Launch it high, so that it can dive for several turns.",
         "pressure hull veteran cards", "where should i launch pressure hull veteran"),
        ("Fleet Carrier", "Do the Drones of Fleet Carrier fire at once?", "Yes. Drones are Quick, so the two that come with it can fire in the same turn, each with 1 more power as long as Fleet Carrier lives. The carrier itself waits a turn.",
         "fleet carrier drones", "do two fleet carriers stack"),
        ("Resupply Run", "Is Resupply Run worth its Sonar?", "It turns 2 Sonar into 2 Torpedoes and a card. That is good in a turn in which you need not look or dive, and it lets you pay for a boat one turn earlier.",
         "when to play resupply run", "sonar into torpedoes"),
        *_twice(),
    ])
