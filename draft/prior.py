import json,sys
sys.path.insert(0,'~/wt/draft')
from src.cards.cube import CUBE
T="""
5.0: Archangel of Thune; Hero of Bladehold; Grave Titan; Glorybringer; Siege-Gang Commander; Keiga, the Tide Star; Izoni, Thousand-Eyed
4.6: Verdurous Gearhulk; Thragtusk; Triskelion; Legion Warboss; Zegana, Utopian Speaker; Loxodon Warhammer; Fallen Shinobi; Figure of Destiny
4.3: Restoration Angel; Cloudgoat Ranger; Flametongue Kavu; Ravenous Chupacabra; Sower of Temptation; Brago, King Eternal; Steel Leaf Champion; Judith, the Scourge Diva; Skullclamp; Vampire Nighthawk; Smuggler's Copter; Mulldrifter; Overrun
4.0: Blade Splicer; Flickerwisp; Charming Prince; Mayhem Devil; Terminate; Lightning Helix; Vraska's Contempt; Gray Merchant of Asphodel; Banisher Priest; Kari Zev, Skyship Raider; Charging Monstrosaur; Arc Trail; Doom Blade; Hangarback Walker; Crackling Drake; Armadillo Cloak; Bloodbraid Elf; Mortify; Electrolyze; Call of the Herd; Kessig Cagebreakers; Balmor, Battlemage Captain; Ayli, Eternal Pilgrim; Ingenious Infiltrator
3.7: Journey to Nowhere; Burst Lightning; Flame Slash; Fathom Mage; Leafkin Avenger; Briarpack Alpha; Heroic Reinforcements; Scavenging Ooze; Midnight Reaper; Throat Slitter; Ninja of the Deep Hours; Cloudblazer; Soulherder; Baleful Strix; Good-Fortune Unicorn; Glorious Anthem; Phantasmal Dragon; Pestermite; Zealous Conscripts; Eternal Witness; Indulging Patrician; Young Pyromancer; Bloodrage Brawler; Selesnya Charm; Abzan Falconer; Selfless Spirit; Fumigate; Goblin Bombardment; Hordeling Outburst; Claustrophobia
3.4: Keldon Raider; Armorcraft Judge; Kor Skyfisher; Ajani's Pridemate; Angel of Vitality; Adanto Vanguard; Inspiring Overseer; Man-o'-War; Beetleback Chief; Disciple of Bolas; Okiba-Gang Shinobi; Gurmag Angler; Vicious Offering; Solemn Simulacrum; Strangleroot Geist; Rancor; Experiment One; Murmuring Mystic; Rishkar, Peema Renegade; Blood Artist; Gravedigger; Prosperous Thief; Garruk's Uprising; Travel Preparations; Rhizome Lurcher; Fatal Push; Electrostatic Infantry; Tolarian Terror; Banefire; Marauding Blight-Priest; Shambleshark; Splinterfright; Unbreakable Formation
3.0: Thraben Inspector; Healer's Hawk; Boros Elite; Pteramander; Cloudfin Raptor; Looter il-Kor; Phyrexian Rager; Gorging Vulture; Guttersnipe; Monastery Swiftspear; Mogg Fanatic; Goblin Bushwhacker; Viashino Pyromancer; Reclamation Sage; Penumbra Spider; Elvish Visionary; Sakura-Tribe Elder; Llanowar Elves; Exclude; Valorous Stance; Archaeomancer; Augur of Bolas; Tragic Slip; Read the Bones; Bonesplitter; Victimize; Raise the Alarm; Claim the Firstborn; Prey Upon; Ram Through; Rhythm of the Wild; Condemn; Shambling Ghast
2.6: Soul Warden; Faerie Seer; Thrummingbird; Changeling Outcast; Carrion Feeder; Reassembling Skeleton; Mana Leak; Into the Roil; Chart a Course; Curiosity; Dead Weight; Unearth; Village Rites; Impact Tremors; Hardened Scales; Satyr Wayfinder; Cultivate; Mind Stone; Perilous Myr; Bottle Gnomes; Grisly Salvage; Rapid Hybridization; Ephemerate; Temur Battle Rage
2.2: Opt; Think Twice; Essence Flux; Slip Through Space; Gods Willing; Blossoming Defense; Fling; Faithless Looting
"""
r={}
for l in T.strip().splitlines():
    v,_,ns=l.partition(':')
    for n in ns.split(';'): r[n.strip()]=float(v)
print([n for n in CUBE if n not in r],[n for n in r if n not in CUBE])
json.dump(dict(sorted(r.items())),open('~/wt/draft/src/ai/draft/ratings.json','w'),indent=0,ensure_ascii=False)
