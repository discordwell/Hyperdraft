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
    Plan("WU", "Blink", "Creatures that do something when they enter, sent away and brought back to do it again.",
         "Soulherder", ("enters", "blink")),
    Plan("UB", "Ninjas", "Small creatures nobody can block carry ninjas past the blockers.",
         "Ingenious Infiltrator", ("sneak", "ninja")),
    Plan("BR", "Sacrifice", "Throw your own creatures on the fire, and let every death hurt them.",
         "Mayhem Devil", ("fodder", "altar", "death")),
    Plan("RG", "Heavyweights", "Creatures with power 4 or more, and cards that pay you for having one.",
         "Leafkin Avenger", ("big", "bigs")),
    Plan("GW", "Counters", "Many small creatures, each a +1/+1 counter larger every time you look.",
         "Good-Fortune Unicorn", ("counter", "counters", "tokens")),
    Plan("WB", "Life", "Gain a little life every turn, and be paid for each drop of it.",
         "Indulging Patrician", ("gain", "gains")),
    Plan("UR", "Spells", "Cheap instants and sorceries, and creatures that grow with each one cast.",
         "Balmor, Battlemage Captain", ("spell", "spells")),
    Plan("BG", "Graveyard", "Fill your graveyard, then make creatures as large as what lies in it.",
         "Rhizome Lurcher", ("dig", "grave")),
    Plan("RW", "All out", "Fill the table fast, then one card that makes everybody bigger.",
         "Heroic Reinforcements", ("tokens", "wide")),
    Plan("UG", "Evolve", "Small creatures that grow each time a larger one arrives.",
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
enters: Thraben Inspector; Kor Skyfisher; Charming Prince; Flickerwisp; Blade Splicer; Banisher Priest; Inspiring Overseer; Cloudgoat Ranger; Faerie Seer; Augur of Bolas; Man-o'-War; Pestermite; Archaeomancer; Sower of Temptation; Mulldrifter; Cloudblazer; Solemn Simulacrum; Phyrexian Rager; Gravedigger; Ravenous Chupacabra; Gray Merchant of Asphodel; Gorging Vulture; Elvish Visionary; Eternal Witness; Reclamation Sage; Thragtusk; Flametongue Kavu; Siege-Gang Commander; Beetleback Chief; Baleful Strix; Zegana, Utopian Speaker; Attended Knight; Wall of Omens; Lone Missionary; Angel of Invention; Cloudkin Seer; Moonsnare Specialist; Whirler Rogue; Frost Lynx; Cloudreader Sphinx; Stitcher's Supplier; Liliana's Specter; Goblin Instigator; Pia and Kiran Nalaar; Merfolk Branchwalker; Jadelight Ranger; Reflector Mage; Pilgrim's Eye; Filigree Familiar; Myr Battlesphere; Meteor Golem; Glowspore Shaman
gain: Soul Warden; Healer's Hawk; Charming Prince; Inspiring Overseer; Archangel of Thune; Fumigate; Vampire Nighthawk; Gray Merchant of Asphodel; Blood Artist; Gorging Vulture; Vraska's Contempt; Vicious Offering; Bottle Gnomes; Loxodon Warhammer; Indulging Patrician; Ayli, Eternal Pilgrim; Lightning Helix; Armadillo Cloak; Thragtusk; Scavenging Ooze; Lone Missionary; Seeker of the Way; Angel of Invention; Kokusho, the Evening Star; Cruel Celebrant; Filigree Familiar; Sylvok Lifestaff
sneak: Healer's Hawk; Faerie Seer; Looter il-Kor; Changeling Outcast; Pteramander; Thrummingbird; Cloudfin Raptor; Baleful Strix; Pestermite; Hangarback Walker; Spectral Sailor; Slither Blade; Dauthi Marauder; Ornithopter; Whirler Rogue; Tetsuko Umezawa, Fugitive; Cloudkin Seer; Pilgrim's Eye; Liliana's Specter
fodder: Mogg Fanatic; Shambling Ghast; Reassembling Skeleton; Raise the Alarm; Hordeling Outburst; Beetleback Chief; Siege-Gang Commander; Legion Warboss; Young Pyromancer; Claim the Firstborn; Zealous Conscripts; Perilous Myr; Bottle Gnomes; Hangarback Walker; Blade Splicer; Grave Titan; Izoni, Thousand-Eyed; Sakura-Tribe Elder; Penumbra Spider; Strangleroot Geist; Solemn Simulacrum; Call of the Herd; Thraben Inspector; Murmuring Mystic; Cloudgoat Ranger; Kari Zev, Skyship Raider; Attended Knight; Eyes in the Skies; Ophiomancer; Stitcher's Supplier; Goblin Instigator; Pia and Kiran Nalaar; Whirler Rogue; Filigree Familiar; Elephant Guide; Myr Battlesphere; Ornithopter; Kokusho, the Evening Star
altar: Carrion Feeder; Village Rites; Goblin Bombardment; Fling; Disciple of Bolas; Skullclamp; Victimize; Vicious Offering; Ayli, Eternal Pilgrim; Siege-Gang Commander; Mogg Fanatic; Izoni, Thousand-Eyed; Bone Splinters; Pia and Kiran Nalaar
tokens: Raise the Alarm; Blade Splicer; Cloudgoat Ranger; Hero of Bladehold; Young Pyromancer; Legion Warboss; Hordeling Outburst; Beetleback Chief; Siege-Gang Commander; Kari Zev, Skyship Raider; Heroic Reinforcements; Call of the Herd; Kessig Cagebreakers; Grave Titan; Izoni, Thousand-Eyed; Hangarback Walker; Murmuring Mystic; Mogg Fanatic; Boros Elite; Soul Warden; Llanowar Elves; Attended Knight; Eyes in the Skies; Angel of Invention; Goblin Instigator; Pia and Kiran Nalaar; Whirler Rogue; Myr Battlesphere; Ophiomancer; Ornithopter
counter: Abzan Falconer; Unbreakable Formation; Ajani's Pridemate; Angel of Vitality; Cloudfin Raptor; Experiment One; Rishkar, Peema Renegade; Verdurous Gearhulk; Travel Preparations; Good-Fortune Unicorn; Shambleshark; Fathom Mage; Zegana, Utopian Speaker; Rapid Hybridization; Electrostatic Infantry; Scavenging Ooze; Strangleroot Geist; Triskelion; Hangarback Walker; Archangel of Thune; Rhythm of the Wild; Carrion Feeder; Rhizome Lurcher; Pteramander; Luminarch Aspirant; Angel of Invention; Merfolk Branchwalker; Jadelight Ranger; Nessian Asp; Renegade Krasis; Crocanura; Domri's Ambush; Sprite Dragon; Master Biomancer; Walking Ballista; Tireless Tracker
grows: Cloudfin Raptor; Experiment One; Shambleshark; Fathom Mage; Renegade Krasis; Crocanura
dig: Satyr Wayfinder; Gorging Vulture; Faithless Looting; Looter il-Kor; Sakura-Tribe Elder; Village Rites; Thrummingbird; Chart a Course; Mogg Fanatic; Shambling Ghast; Read the Bones; Smuggler's Copter; Reassembling Skeleton; Unearth; Stitcher's Supplier; Glowspore Shaman; Merfolk Branchwalker; Jadelight Ranger; Burnished Hart
return: Archaeomancer; Gravedigger; Eternal Witness; Unearth; Victimize; Reanimate
""")
WANTS = _tags("""
enters: Soulherder; Brago, King Eternal; Ephemerate; Restoration Angel; Flickerwisp; Kor Skyfisher; Charming Prince; Man-o'-War; Ninja of the Deep Hours; Ingenious Infiltrator; Throat Slitter; Unearth; Gravedigger; Victimize; Impact Tremors; Mist-Syndicate Naga; Moonsnare Specialist; Reanimate
gain: Ajani's Pridemate; Angel of Vitality; Marauding Blight-Priest; Archangel of Thune; Indulging Patrician; Ayli, Eternal Pilgrim
sneak: Ninja of the Deep Hours; Okiba-Gang Shinobi; Throat Slitter; Ingenious Infiltrator; Fallen Shinobi; Curiosity; Prosperous Thief; Bonesplitter; Moon-Circuit Hacker; Moonsnare Specialist; Mist-Syndicate Naga; Dokuchi Silencer; Silver-Fur Master; Sylvok Lifestaff; Vulshok Morningstar
fodder: Carrion Feeder; Blood Artist; Village Rites; Midnight Reaper; Disciple of Bolas; Victimize; Goblin Bombardment; Fling; Mayhem Devil; Judith, the Scourge Diva; Skullclamp; Vicious Offering; Tragic Slip; Ayli, Eternal Pilgrim; Bone Splinters; Cruel Celebrant; Pia and Kiran Nalaar
altar: Blood Artist; Claim the Firstborn; Zealous Conscripts; Mayhem Devil; Judith, the Scourge Diva; Midnight Reaper; Reassembling Skeleton; Penumbra Spider; Perilous Myr; Shambling Ghast; Stitcher's Supplier; Ophiomancer; Kokusho, the Evening Star; Filigree Familiar; Cruel Celebrant
tokens: Glorious Anthem; Goblin Bushwhacker; Heroic Reinforcements; Impact Tremors; Overrun; Goblin Bombardment; Good-Fortune Unicorn; Unbreakable Formation; Hero of Bladehold; Boros Elite; Skullclamp; Soul Warden; Judith, the Scourge Diva; Travel Preparations; Angel of Invention; Hellrider; Conclave Mentor; Master Biomancer; Tetsuko Umezawa, Fugitive; Luminarch Aspirant
counter: Abzan Falconer; Armorcraft Judge; Hardened Scales; Thrummingbird; Rishkar, Peema Renegade; Zegana, Utopian Speaker; Good-Fortune Unicorn; Fathom Mage; Renegade Krasis; Conclave Mentor
big: Garruk's Uprising; Leafkin Avenger; Temur Battle Rage; Ram Through; Prey Upon; Fling; Cloudfin Raptor; Experiment One; Shambleshark; Fathom Mage; Rancor; Disciple of Bolas; Rhythm of the Wild; Renegade Krasis; Crocanura; Domri's Ambush
spell: Young Pyromancer; Electrostatic Infantry; Guttersnipe; Balmor, Battlemage Captain; Crackling Drake; Pteramander; Murmuring Mystic; Archaeomancer; Monastery Swiftspear; Augur of Bolas; Thermo-Alchemist; Kiln Fiend; Sprite Dragon; Seeker of the Way
dig: Gurmag Angler; Splinterfright; Kessig Cagebreakers; Rhizome Lurcher; Izoni, Thousand-Eyed; Scavenging Ooze; Unearth; Eternal Witness; Gravedigger; Crackling Drake; Treasure Cruise; Reanimate
""")
for _name, _card in CARDS.items():
    if _card.types & {"Instant", "Sorcery"}:
        GIVES[_name] = GIVES.get(_name, ()) + ("spell",)
    if _card.creature and _card.p >= 4:
        GIVES[_name] = GIVES.get(_name, ()) + ("big",)
