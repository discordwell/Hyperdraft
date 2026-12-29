"""What the ten colour pairs are up to, and which cards do something for which others.

``PLANS``: a pair, its name, what it does in one line, and the gold card that says so. ``GIVES`` and ``WANTS``: a card
that gives "fodder" is one more reason to take a card that wants it, and the other way round. The drafting bots and the
deck laid out for you read these; no rule does."""
from __future__ import annotations

from dataclasses import dataclass

from src.engine.draft_core import CARDS


@dataclass(frozen=True)
class Plan:
    pair: str       # two colours in WUBRG order
    name: str
    line: str
    sign: str       # the gold card that says it
    tags: tuple[str, ...]


PLANS: dict[str, Plan] = {p.pair: p for p in (
    Plan("WU", "Blink", "Play creatures that do something when they arrive, then send them away and back so that they do it again.",
         "Soulherder", ("enters", "blink")),
    Plan("UB", "Ninjas", "Attack with small creatures that are hard to block, then swap one that got through for a ninja from your hand.",
         "Ingenious Infiltrator", ("sneak", "ninja")),
    Plan("BR", "Sacrifice", "Sacrifice your own small creatures for cards and damage. Some of your cards hurt them whenever anything dies.",
         "Mayhem Devil", ("fodder", "altar", "death")),
    Plan("RG", "Heavyweights", "Play creatures with power 4 or more as early as you can, and attack. Damage spells clear the way.",
         "Leafkin Avenger", ("big", "bigs")),
    Plan("GW", "Counters", "Play many small creatures and keep putting +1/+1 counters on them, until they are too big to block.",
         "Good-Fortune Unicorn", ("counter", "counters", "tokens")),
    Plan("WB", "Lifegain", "Gain a little life every turn. Some of your creatures grow or hurt them each time you do.",
         "Indulging Patrician", ("gain", "gains")),
    Plan("UR", "Spells", "Play a few creatures that get stronger with every spell, then cast several cheap spells in a turn and attack.",
         "Balmor, Battlemage Captain", ("spell", "spells")),
    Plan("BG", "Graveyard", "Put your own cards into your graveyard. Some can be played from there, and others make a creature of yours bigger.",
         "Dreg Mangler", ("dig", "grave")),
    Plan("RW", "All out", "Play many small creatures fast, then one card that makes all of them bigger, and attack with everything.",
         "Heroic Reinforcements", ("tokens", "wide")),
    Plan("UG", "Evolve", "Play small creatures first and larger ones after them: each larger one makes the small ones grow.",
         "Shambleshark", ("grows", "counter", "counters")),
)}
PLANS["WG"], PLANS["WR"] = PLANS["GW"], PLANS["RW"]     # the same two in the order the core writes colours


def _tags(text: str) -> dict[str, tuple[str, ...]]:
    """``tag: card; card`` lines turned round: each card's tags."""
    out: dict[str, tuple[str, ...]] = {}
    for line in text.strip().splitlines():
        tag, _, names = line.partition(":")
        for name in names.split(";"):
            assert name.strip() in CARDS, name
            out[name.strip()] = out.get(name.strip(), ()) + (tag.strip(),)
    return out


GIVES = _tags("""
enters: Thraben Inspector; Kor Skyfisher; Charming Prince; Flickerwisp; Blade Splicer; Banisher Priest; Inspiring Overseer; Cloudgoat Ranger; Faerie Seer; Augur of Bolas; Man-o'-War; Pestermite; Archaeomancer; Sower of Temptation; Mulldrifter; Cloudblazer; Solemn Simulacrum; Phyrexian Rager; Ravenous Chupacabra; Gray Merchant of Asphodel; Gorging Vulture; Elvish Visionary; Eternal Witness; Thragtusk; Flametongue Kavu; Siege-Gang Commander; Beetleback Chief; Baleful Strix; Zegana, Utopian Speaker; Attended Knight; Wall of Omens; Lone Missionary; Angel of Invention; Cloudkin Seer; Moonsnare Specialist; Whirler Rogue; Frost Lynx; Cloudreader Sphinx; Stitcher's Supplier; Liliana's Specter; Goblin Instigator; Pia and Kiran Nalaar; Merfolk Branchwalker; Jadelight Ranger; Reflector Mage; Pilgrim's Eye; Filigree Familiar; Myr Battlesphere; Meteor Golem; Briarhorn; Gatekeeper of Malakir
gain: Soul Warden; Healer's Hawk; Charming Prince; Inspiring Overseer; Archangel of Thune; Fumigate; Vampire Nighthawk; Gray Merchant of Asphodel; Blood Artist; Gorging Vulture; Vraska's Contempt; Vicious Offering; Bottle Gnomes; Loxodon Warhammer; Indulging Patrician; Ayli, Eternal Pilgrim; Lightning Helix; Armadillo Cloak; Thragtusk; Scavenging Ooze; Lone Missionary; Seeker of the Way; Angel of Invention; Kokusho, the Evening Star; Cruel Celebrant; Filigree Familiar; Sylvok Lifestaff
sneak: Healer's Hawk; Faerie Seer; Looter il-Kor; Changeling Outcast; Pteramander; Thrummingbird; Cloudfin Raptor; Baleful Strix; Pestermite; Hangarback Walker; Spectral Sailor; Slither Blade; Dauthi Marauder; Ornithopter; Whirler Rogue; Tetsuko Umezawa, Fugitive; Cloudkin Seer; Pilgrim's Eye; Liliana's Specter; Hypnotic Specter
fodder: Mogg Fanatic; Shambling Ghast; Reassembling Skeleton; Raise the Alarm; Hordeling Outburst; Beetleback Chief; Siege-Gang Commander; Legion Warboss; Young Pyromancer; Claim the Firstborn; Zealous Conscripts; Perilous Myr; Bottle Gnomes; Hangarback Walker; Blade Splicer; Grave Titan; Sakura-Tribe Elder; Penumbra Spider; Strangleroot Geist; Solemn Simulacrum; Call of the Herd; Thraben Inspector; Murmuring Mystic; Cloudgoat Ranger; Kari Zev, Skyship Raider; Attended Knight; Eyes in the Skies; Ophiomancer; Stitcher's Supplier; Goblin Instigator; Pia and Kiran Nalaar; Whirler Rogue; Filigree Familiar; Elephant Guide; Myr Battlesphere; Ornithopter; Kokusho, the Evening Star; Imperious Perfect; Cemetery Reaper
altar: Carrion Feeder; Village Rites; Goblin Bombardment; Fling; Skullclamp; Victimize; Vicious Offering; Ayli, Eternal Pilgrim; Siege-Gang Commander; Mogg Fanatic; Bone Splinters; Pia and Kiran Nalaar; Falkenrath Aristocrat; Jarad, Golgari Lich Lord
tokens: Raise the Alarm; Blade Splicer; Cloudgoat Ranger; Hero of Bladehold; Young Pyromancer; Legion Warboss; Hordeling Outburst; Beetleback Chief; Siege-Gang Commander; Kari Zev, Skyship Raider; Heroic Reinforcements; Call of the Herd; Kessig Cagebreakers; Grave Titan; Hangarback Walker; Murmuring Mystic; Mogg Fanatic; Boros Elite; Soul Warden; Llanowar Elves; Attended Knight; Eyes in the Skies; Angel of Invention; Goblin Instigator; Pia and Kiran Nalaar; Whirler Rogue; Myr Battlesphere; Ophiomancer; Ornithopter; Imperious Perfect; Cemetery Reaper
counter: Abzan Falconer; Unbreakable Formation; Ajani's Pridemate; Angel of Vitality; Cloudfin Raptor; Experiment One; Rishkar, Peema Renegade; Verdurous Gearhulk; Travel Preparations; Good-Fortune Unicorn; Shambleshark; Zegana, Utopian Speaker; Rapid Hybridization; Electrostatic Infantry; Scavenging Ooze; Strangleroot Geist; Triskelion; Hangarback Walker; Archangel of Thune; Carrion Feeder; Pteramander; Luminarch Aspirant; Angel of Invention; Merfolk Branchwalker; Jadelight Ranger; Renegade Krasis; Crocanura; Domri's Ambush; Sprite Dragon; Master Biomancer; Walking Ballista; Tireless Tracker; Managorger Hydra; Deadbridge Goliath; Dreg Mangler; Lotleth Troll
grows: Cloudfin Raptor; Experiment One; Shambleshark; Renegade Krasis; Crocanura
dig: Gorging Vulture; Faithless Looting; Looter il-Kor; Sakura-Tribe Elder; Village Rites; Thrummingbird; Chart a Course; Mogg Fanatic; Shambling Ghast; Smuggler's Copter; Reassembling Skeleton; Unearth; Stitcher's Supplier; Merfolk Branchwalker; Jadelight Ranger; Burnished Hart; Lotleth Troll
return: Archaeomancer; Eternal Witness; Unearth; Victimize; Reanimate
""")
WANTS = _tags("""
enters: Soulherder; Brago, King Eternal; Ephemerate; Restoration Angel; Flickerwisp; Kor Skyfisher; Charming Prince; Man-o'-War; Ninja of the Deep Hours; Ingenious Infiltrator; Throat Slitter; Unearth; Victimize; Impact Tremors; Mist-Syndicate Naga; Moonsnare Specialist; Reanimate
gain: Ajani's Pridemate; Angel of Vitality; Archangel of Thune; Indulging Patrician; Ayli, Eternal Pilgrim
sneak: Ninja of the Deep Hours; Okiba-Gang Shinobi; Throat Slitter; Ingenious Infiltrator; Fallen Shinobi; Curiosity; Prosperous Thief; Bonesplitter; Moon-Circuit Hacker; Moonsnare Specialist; Mist-Syndicate Naga; Dokuchi Silencer; Silver-Fur Master; Sylvok Lifestaff; Vulshok Morningstar
fodder: Carrion Feeder; Blood Artist; Village Rites; Midnight Reaper; Victimize; Goblin Bombardment; Fling; Mayhem Devil; Judith, the Scourge Diva; Skullclamp; Vicious Offering; Tragic Slip; Ayli, Eternal Pilgrim; Bone Splinters; Cruel Celebrant; Pia and Kiran Nalaar; Falkenrath Aristocrat; Jarad, Golgari Lich Lord
altar: Blood Artist; Claim the Firstborn; Zealous Conscripts; Mayhem Devil; Judith, the Scourge Diva; Midnight Reaper; Reassembling Skeleton; Penumbra Spider; Perilous Myr; Shambling Ghast; Stitcher's Supplier; Ophiomancer; Kokusho, the Evening Star; Filigree Familiar; Cruel Celebrant
tokens: Glorious Anthem; Goblin Bushwhacker; Heroic Reinforcements; Impact Tremors; Overrun; Goblin Bombardment; Good-Fortune Unicorn; Unbreakable Formation; Hero of Bladehold; Boros Elite; Skullclamp; Soul Warden; Judith, the Scourge Diva; Travel Preparations; Angel of Invention; Hellrider; Conclave Mentor; Master Biomancer; Tetsuko Umezawa, Fugitive; Luminarch Aspirant
counter: Abzan Falconer; Armorcraft Judge; Thrummingbird; Rishkar, Peema Renegade; Zegana, Utopian Speaker; Good-Fortune Unicorn; Renegade Krasis; Conclave Mentor
big: Leafkin Avenger; Temur Battle Rage; Ram Through; Prey Upon; Fling; Cloudfin Raptor; Experiment One; Shambleshark; Rancor; Renegade Krasis; Crocanura; Domri's Ambush
spell: Young Pyromancer; Electrostatic Infantry; Guttersnipe; Balmor, Battlemage Captain; Crackling Drake; Pteramander; Murmuring Mystic; Archaeomancer; Monastery Swiftspear; Augur of Bolas; Thermo-Alchemist; Kiln Fiend; Sprite Dragon; Seeker of the Way
dig: Gurmag Angler; Splinterfright; Kessig Cagebreakers; Scavenging Ooze; Unearth; Eternal Witness; Crackling Drake; Treasure Cruise; Reanimate; Deadbridge Goliath; Dreg Mangler; Jarad, Golgari Lich Lord; Cemetery Reaper
""")
for _name, _card in CARDS.items():
    if _card.types & {"Instant", "Sorcery"}:
        GIVES[_name] = GIVES.get(_name, ()) + ("spell",)
    if _card.creature and _card.p >= 4:
        GIVES[_name] = GIVES.get(_name, ()) + ("big",)
