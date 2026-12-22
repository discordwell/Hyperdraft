"""Ten ready decks, one for each pair of colours: what its plan looks like when the packs were kind. Played by whoever
wants a match without a draft, and measured (``src/ai/draft/registry.py``). Lands are worked out from the costs."""
from __future__ import annotations

from src.cards.cube import BASICS
from src.engine.draft_core import CARDS

SPELLS = {
    "WU": """Thraben Inspector; Wall of Omens; Ephemerate; Reflector Mage; Kor Skyfisher; Charming Prince; Cloudkin Seer;
        Journey to Nowhere; Soulherder; Man-o'-War; Pestermite; Flickerwisp; Banisher Priest; Blade Splicer; Inspiring Overseer;
        Claustrophobia; Restoration Angel; Brago, King Eternal; Whirler Rogue; Cloudblazer; Mulldrifter;
        Cloudgoat Ranger; Keiga, the Tide Star""",
    "WB": """Soul Warden; Healer's Hawk; Ajani's Pridemate; Ayli, Eternal Pilgrim; Blood Artist; Vicious Offering; Doom Blade;
        Indulging Patrician; Banisher Priest; Angel of Vitality; Vampire Nighthawk; Inspiring Overseer; Gorging Vulture;
        Mortify; Loxodon Warhammer; Charming Prince; Vraska's Contempt; Restoration Angel; Gray Merchant of Asphodel;
        Archangel of Thune; Selfless Spirit; Swords to Plowshares; Cruel Celebrant""",
    "WR": """Figure of Destiny; Boros Elite; Goblin Bushwhacker; Burst Lightning; Raise the Alarm; Adanto Vanguard;
        Kari Zev, Skyship Raider; Attended Knight; Lightning Helix; Selfless Spirit; Legion Warboss; Hordeling Outburst;
        Goblin Instigator; Glorious Anthem; Banisher Priest; Lightning Bolt; Heroic Reinforcements; Beetleback Chief; Hero of Bladehold;
        Cloudgoat Ranger; Siege-Gang Commander; Hellrider; Goblin Bombardment""",
    "WG": """Experiment One; Managorger Hydra; Llanowar Elves; Travel Preparations; Luminarch Aspirant; Swords to Plowshares;
        Scavenging Ooze; Healer's Hawk; Good-Fortune Unicorn; Rishkar, Peema Renegade; Abzan Falconer; Armadillo Cloak;
        Blade Splicer; Call of the Herd; Unbreakable Formation; Armorcraft Judge; Tireless Tracker; Verdurous Gearhulk;
        Cloudgoat Ranger; Charming Prince; Banisher Priest; Conclave Mentor; Overrun""",
    "UB": """Changeling Outcast; Faerie Seer; Pteramander; Fatal Push; Baleful Strix; Looter il-Kor; Slither Blade; Doom Blade;
        Mist-Syndicate Naga; Prosperous Thief; Man-o'-War; Sower of Temptation; Vampire Nighthawk; Claustrophobia; Ninja of the Deep Hours;
        Ingenious Infiltrator; Ravenous Chupacabra; Phantasmal Dragon; Hypnotic Specter; Throat Slitter; Fallen Shinobi;
        Mulldrifter; Silver-Fur Master""",
    "UR": """Monastery Swiftspear; Pteramander; Burst Lightning; Flame Slash; Lightning Bolt; Electrostatic Infantry; Young Pyromancer;
        Balmor, Battlemage Captain; Augur of Bolas; Arc Trail; Legion Warboss; Chart a Course; Electrolyze; Hordeling Outburst;
        Guttersnipe; Man-o'-War; Crackling Drake; Pia and Kiran Nalaar; Control Magic; Flametongue Kavu; Sprite Dragon; Mulldrifter;
        Glorybringer""",
    "UG": """Cloudfin Raptor; Experiment One; Master Biomancer; Llanowar Elves; Shambleshark; Scavenging Ooze;
        Jadelight Ranger; Crocanura; Control Magic; Rishkar, Peema Renegade; Man-o'-War; Call of the Herd;
        Epic Confrontation; Shardless Agent; Zegana, Utopian Speaker; Cloudkin Seer; Mist-Syndicate Naga; Sower of Temptation;
        Deadbridge Goliath; Thragtusk; Briarhorn; Verdurous Gearhulk; Tireless Tracker""",
    "BR": """Mogg Fanatic; Shambling Ghast; Carrion Feeder; Skullclamp; Blood Artist; Ophiomancer; Young Pyromancer;
        Goblin Bombardment; Terminate; Claim the Firstborn; Mayhem Devil; Judith, the Scourge Diva; Midnight Reaper;
        Hordeling Outburst; Legion Warboss; Vampire Nighthawk; Gatekeeper of Malakir; Beetleback Chief; Flametongue Kavu;
        Siege-Gang Commander; Zealous Conscripts; Falkenrath Aristocrat; Lightning Bolt""",
    "BG": """Experiment One; Call of the Herd; Lotleth Troll; Smuggler's Copter; Dreg Mangler; Scavenging Ooze; Doom Blade;
        Verdurous Gearhulk; Walking Ballista; Gorging Vulture; Vampire Nighthawk; Grave Titan; Cemetery Reaper; Deadbridge Goliath;
        Ravenous Chupacabra; Stitcher's Supplier; Kessig Cagebreakers; Thragtusk; Vraska's Contempt; Tireless Tracker; Ophiomancer;
        Putrefy; Vicious Offering""",
    "RG": """Llanowar Elves; Rancor; Flame Slash; Experiment One; Bloodrage Brawler; Ram Through; Glorybringer; Arc Trail;
        Steel Leaf Champion; Lightning Bolt; Ghor-Clan Rampager; Burst Lightning; Leafkin Avenger; Bloodbraid Elf;
        Flametongue Kavu; Deadbridge Goliath; Call of the Herd; Charging Monstrosaur; Thragtusk; Verdurous Gearhulk; Briarhorn;
        Strangleroot Geist; Domri's Ambush""",
}


def _lands(spells: list[str], pair: str) -> list[str]:
    from src.ai.draft.drafter import lands_for
    return [BASICS[c] for c, n in lands_for(spells, pair).items() for _ in range(n)]


DECKS: dict[str, tuple[str, ...]] = {}
for _pair, _text in SPELLS.items():
    _names = [n.strip() for n in " ".join(_text.split()).split(";")]
    assert len(_names) == len(set(_names)) == 23 and all(set(CARDS[n].colors) <= set(_pair) for n in _names), (_pair, len(_names))
    DECKS[_pair] = tuple(_names)


def listed(pair: str) -> list[str]:
    """The forty cards."""
    return [*DECKS[pair], *_lands(list(DECKS[pair]), pair)]
