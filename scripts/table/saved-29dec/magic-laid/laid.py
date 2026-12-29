"""python laid.py SCENE ...   lays a position down as a match on my server (MATCHES), and prints its id. Run from the tree's root with PYTHONPATH=."""
import os, sys, uuid
from pathlib import Path
from src.table import store
from src.table.game import Dealt, Setup, table_game
from src.table.games.mtg import MagicTable
from src.table.match import Match
from src.ai.mtg.hand import sit
from tests.table.mtg_table import lay, Passer
from src.cards.mtg import CARDS as REAL
import tests.table.mtg_table as T
T.CARDS = {**T.CARDS, **REAL}
RED, GOLG, SIM, GREEN, IZZ, DIM, AZO, JES = 'mono_red_netdeck', 'golgari_midrange_netdeck', 'simic_ouroboroid_netdeck', 'sc32_2026_02_03_1st_mono_green_landfall_netdeck', 'sc32_2026_02_03_4th_izzet_lessons_netdeck', 'sc64_2026_02_02_7th_ub_netdeck', 'azorius_simulacrum_netdeck', 'jeskai_control_netdeck'
SCENES = {
  'many': (GREEN, GOLG, dict(board=['Forest'] * 6 + ['Llanowar Elves', 'Badgermole Cub', 'Keen-Eyed Curator', ('Mightform Harmonizer', dict(counters={'+1/+1': 4}))], hand=['Forest']), dict(board=['Swamp'] * 3, life=26)),
  # burn against a creature that holds a card of mine, one of mine and their life
  'burn': (RED, GOLG, dict(board=['Mountain'] * 4 + ['Hired Claw'], hand=['Burst Lightning', 'Lightning Strike', 'Shock', 'Sunspine Lynx', 'Hexing Squelcher']), dict(board=['Swamp'] * 3 + ['Deep-Cavern Bat', 'Llanowar Elves'], life=19)),
  # small and great blows, blocked and not
  'hits': (GREEN, GOLG, dict(board=['Forest'] * 6 + ['Llanowar Elves', 'Badgermole Cub', 'Keen-Eyed Curator', ('Mightform Harmonizer', dict(counters={'+1/+1': 4}))], hand=['Forest']), dict(board=['Swamp'] * 3 + ['Deep-Cavern Bat'], life=20)),
  # several attackers against several blockers: some die, the others go through, small and great
  'war': (RED, GREEN, dict(board=['Mountain'] * 5 + ['Hired Claw', 'Hired Claw', 'Hexing Squelcher'], hand=['Shock'], life=20), dict(board=['Forest'] * 7 + ['Llanowar Elves', 'Badgermole Cub', 'Keen-Eyed Curator', ('Mightform Harmonizer', dict(counters={'+1/+1': 3}))], hand=[]), dict(active='foe', bot='Hitter')),
  'duel': (GREEN, GOLG, dict(board=['Forest'] * 6 + ['Llanowar Elves', 'Badgermole Cub', 'Keen-Eyed Curator', ('Mightform Harmonizer', dict(counters={'+1/+1': 4}))], hand=['Forest']), dict(board=['Swamp'] * 3 + ['Keen-Eyed Curator', 'Badgermole Cub'], life=20), dict(bot='Hitter')),
  'two': (JES, DIM, dict(board=['Island', 'Mountain', 'Plains'] * 3 + ['Hexing Squelcher'], hand=['Jeskai Revelation', 'Lightning Helix', 'Firebending Lesson']), dict(board=['Swamp'] * 5 + ['Qarsi Revenant', 'Hexing Squelcher'], life=11)),
  'aims': (JES, DIM, dict(board=['Island', 'Mountain', 'Plains'] * 3, hand=['Jeskai Revelation', 'Lightning Helix', 'Firebending Lesson']), dict(board=['Swamp'] * 5 + ['Qarsi Revenant', 'Deep-Cavern Bat'], life=11)),
  # lanes as crowded as in X6
  'lanes': (RED, GOLG, dict(board=['Mountain'] * 4 + ['Hired Claw', 'Hexing Squelcher'], hand=['Shock']), dict(board=['Forest'] * 5 + ['Badgermole Cub', 'Badgermole Cub', 'Restless Cottage', 'Wastewood Verge']), dict(active='foe', bot='Hitter')),
  # great ones of theirs before their hand
  'great': (JES, DIM, dict(board=['Island', 'Mountain', 'Plains'] * 2, hand=['Lightning Helix']), dict(board=['Swamp'] * 5 + ['Doomsday Excruciator', 'Quantum Riddler'], hand=['Swamp'] * 4, life=20)),
  'nova': (JES, RED, dict(board=['Island', 'Mountain', 'Plains'] * 2, hand=['Lightning Helix']), dict(board=['Mountain'] * 5 + ['Nova Hellkite'], hand=['Mountain'] * 3, life=20)),
  'lands': (AZO, GOLG, dict(board=['Restless Anchorage', 'Hallowed Fountain', 'Mistrise Village', 'Floodfarm Verge', 'Island', 'Plains', 'Demolition Field', 'Island', 'Island', ('Ugin, Eye of the Storms', dict(counters={'loyalty': 7}))], hand=['Quantum Riddler', 'Marang River Regent', 'Stock Up']), dict(board=['Swamp'] * 3 + ['Deep-Cavern Bat'])),
  'answer': (RED, GOLG, dict(board=['Mountain'] * 4 + ['Hired Claw'], hand=['Shock', 'Lightning Strike', 'Mountain', 'Sunspine Lynx', 'Hexing Squelcher']), dict(board=['Forest'] * 5 + ['Badgermole Cub', 'Badgermole Cub', 'Keen-Eyed Curator']), dict(active='foe', bot='Hitter', at='begin_combat')),
  'bat': (RED, GOLG, dict(board=['Mountain'] * 4 + ['Hired Claw'], hand=['Shock', 'Sunspine Lynx', 'Burst Lightning', 'Mountain']), dict(board=['Swamp'] * 4, hand=['Deep-Cavern Bat']), dict(active='foe', bot='Hard')),
  'asks': (GOLG, GREEN, dict(board=['Swamp', 'Forest', 'Swamp', 'Forest', 'Llanowar Elves'], hand=['Overgrown Tomb', 'Bitter Triumph', 'Llanowar Elves', 'Wastewood Verge']), dict(board=['Forest'] * 3 + ['Badgermole Cub'])),
  'demon': (JES, DIM, dict(board=['Island', 'Mountain', 'Plains'] * 2, hand=['Mountain'], library=['Mountain'] * 40), dict(board=['Swamp'] * 6, hand=['Doomsday Excruciator'], library=['Swamp'] * 40), dict(active='foe', want='Cast Doomsday Excruciator')),
  'doom': (JES, DIM, dict(board=['Island', 'Mountain', 'Plains'] * 2, hand=['Mountain'], library=['Mountain'] * 40), dict(board=['Swamp'] * 7, hand=['Doomsday Excruciator', 'Swamp'], library=['Swamp'] * 40)),
  'last': (RED, GOLG, dict(board=['Mountain'] * 4 + ['Hired Claw', 'Hexing Squelcher'], hand=['Shock']), dict(board=['Swamp'] * 4 + ['Deep-Cavern Bat'], life=2)),
  'lose': (RED, GREEN, dict(board=['Mountain'] * 4 + ['Hired Claw'], hand=['Mountain'], life=3), dict(board=['Forest'] * 6 + ['Badgermole Cub', 'Keen-Eyed Curator'])),
  'hell': (JES, RED, dict(board=['Island', 'Mountain', 'Plains'] * 2, hand=['Mountain'], library=['Mountain'] * 20), dict(board=['Mountain'] * 5, hand=['Nova Hellkite'], library=['Mountain'] * 20), dict(bot='Hard')),
  'ouro': (JES, SIM, dict(board=['Island', 'Mountain', 'Plains'] * 2, hand=['Mountain'], library=['Mountain'] * 20), dict(board=['Forest'] * 5 + ['Llanowar Elves', 'Badgermole Cub', 'Keen-Eyed Curator', 'Ouroboroid'], hand=['Forest'], library=['Forest'] * 20), dict(bot='Hard')),
  'lend': (JES, SIM, dict(board=['Island', 'Mountain', 'Plains'] * 2, hand=['Mountain'], library=['Mountain'] * 20), dict(board=['Forest'] * 2, hand=['Forest'], library=['Forest'] * 20), dict(bot='Hard')),
  'vents': (JES, IZZ, dict(board=['Island', 'Mountain', 'Plains'] * 2, hand=['Mountain'], library=['Mountain'] * 20), dict(board=['Island'] * 2, hand=['Steam Vents'], library=['Island'] * 20), dict(bot='Hard')),
  'ventsgo': (JES, IZZ, dict(board=['Island', 'Mountain', 'Plains'] * 2, hand=['Mountain'], library=['Mountain'] * 20), dict(board=['Island'] * 2 + ['Quantum Riddler'], hand=['Steam Vents'], library=['Island'] * 20), dict(bot='Hard')),
  'go': (RED, GOLG, dict(board=['Mountain'] * 4 + ['Hired Claw', 'Hexing Squelcher'], hand=['Shock']), dict(board=['Swamp'] * 4, life=3)),
  'mine': (GREEN, RED, dict(board=['Forest'] * 4 + ['Llanowar Elves', 'Keen-Eyed Curator', 'Icetill Explorer'], hand=['Forest'], library=['Forest'] * 20), dict(board=['Mountain'] * 4, hand=['Lightning Strike', 'Shock', 'Burst Lightning'], library=['Mountain'] * 20), dict(bot='Hard')),
  'kills': (GOLG, RED, dict(board=['Swamp', 'Plains'] * 4 + ['Llanowar Elves'], hand=['Shoot the Sheriff', 'Day of Judgment', 'Bitter Triumph']), dict(board=['Mountain'] * 3 + ['Quantum Riddler', 'Keen-Eyed Curator', 'Llanowar Elves'])),
  'claw': (RED, GOLG, dict(board=['Mountain'] * 4 + ['Hired Claw', 'Hexing Squelcher'], hand=['Shock']), dict(board=['Swamp'] * 4 + ['Llanowar Elves'], life=5)),
  'win4': (GREEN, GOLG, dict(board=['Forest'] * 6 + ['Llanowar Elves', 'Badgermole Cub', 'Keen-Eyed Curator', ('Mightform Harmonizer', dict(counters={'+1/+1': 4}))], hand=['Forest']), dict(board=['Swamp'] * 3 + ['Quantum Riddler'], life=5), dict(bot='Hitter')),
  'lose3': (RED, GREEN, dict(board=['Mountain'] * 4 + ['Hired Claw'], hand=['Mountain'], life=6), dict(board=['Forest'] * 6 + ['Badgermole Cub', 'Keen-Eyed Curator', 'Llanowar Elves', 'Icetill Explorer'])),
  'duals': (AZO, DIM, dict(board=['Floodfarm Verge', 'Hallowed Fountain', 'Mistrise Village', 'Island', ('Plains', dict(tapped=True)), ('Island', dict(tapped=True)), 'Plains'], hand=['Hallowed Fountain', 'Get Lost', 'Three Steps Ahead', 'Stock Up', 'Seam Rip', 'Day of Judgment']), dict(board=['Swamp', 'Swamp', 'Island', ('Swamp', dict(tapped=True)), 'Gloomlake Verge', 'Quantum Riddler', 'Deep-Cavern Bat'], hand=['Swamp'] * 3)),
  'reply': (RED, GREEN, dict(board=['Mountain'] * 6 + ['Hired Claw', 'Hexing Squelcher'], hand=['Shock', 'Nova Hellkite', 'Lightning Strike', 'Mountain', 'Sunspine Lynx', 'Tersa Lightshatter']), dict(board=['Forest'] * 6 + ['Badgermole Cub', 'Keen-Eyed Curator', 'Llanowar Elves']), dict(active='foe', bot='Hitter', at='begin_combat')),
  'novaask': (RED, GOLG, dict(board=['Mountain'] * 6 + ['Hired Claw'], hand=['Nova Hellkite', 'Shock', 'Lightning Strike']), dict(board=['Swamp'] * 4 + ['Keen-Eyed Curator', 'Llanowar Elves', 'Deep-Cavern Bat'])),
  'sunk': (RED, GREEN, dict(board=['Mountain'] * 6 + ['Hired Claw', 'Hexing Squelcher'], hand=['Shock', 'Nova Hellkite', 'Lightning Strike', 'Mountain', 'Sunspine Lynx', 'Tersa Lightshatter'], life=20), dict(board=['Forest'] * 7 + ['Llanowar Elves', 'Badgermole Cub', 'Keen-Eyed Curator', ('Mightform Harmonizer', dict(counters={'+1/+1': 3}))], hand=[]), dict(active='foe', bot='Hitter')),
  'kick': (RED, GOLG, dict(board=['Mountain'] * 6 + ['Hired Claw'], hand=['Burst Lightning', 'Lightning Strike', 'Shock', 'Sunspine Lynx']), dict(board=['Swamp'] * 3 + ['Deep-Cavern Bat', 'Llanowar Elves'], life=7)),
  'spid': (GOLG, IZZ, dict(board=['Swamp', 'Forest'], hand=['Shoot the Sheriff', 'Demon Wall', 'Badgermole Cub', 'Demon Wall', 'Bitter Triumph', 'Unholy Annex', 'Qarsi Revenant']), dict(board=['Island'] * 3 + ['Spider Manifestation', 'Spider Manifestation'], life=18)),
  'att4': (RED, GOLG, dict(board=['Mountain'] * 4 + ['Sunspine Lynx', 'Hired Claw', 'Hexing Squelcher'], hand=['Shock', 'Lightning Strike', 'Burst Lightning', 'Mountain'], life=14), dict(board=['Swamp'] * 2 + ['Forest'] * 2 + ['Llanowar Elves', 'Deep-Cavern Bat'], life=17), dict(bot='Hitter')),
  'annex': (GOLG, GREEN, dict(board=['Swamp'] * 4 + ['Sentinel of the Nameless City', 'Unholy Annex'], hand=['Bitter Triumph'], library=['Swamp'] * 30), dict(board=['Forest'] * 5 + ['Llanowar Elves'], library=['Forest'] * 30)),
  'comes': (GOLG, GREEN, dict(board=['Swamp'] * 4 + ['Sentinel of the Nameless City'], hand=['Bitter Triumph'], library=['Swamp'] * 30), dict(board=['Forest'] * 5 + ['Llanowar Elves'], hand=['Badgermole Cub'], library=['Forest'] * 30), dict(active='foe', want='Cast Badgermole Cub')),
  'iroh': (RED, GOLG, dict(board=['Mountain'] * 4 + ['Hired Claw'], hand=["Iroh's Demonstration", 'Shock']), dict(board=['Swamp'] * 3 + ['Llanowar Elves', 'Badgermole Cub', 'Keen-Eyed Curator'], life=20)),
  'batask': (GOLG, GREEN, dict(board=['Swamp'] * 4, hand=['Deep-Cavern Bat', 'Shoot the Sheriff']), dict(board=['Forest'] * 3 + ['Llanowar Elves'], hand=['Earthbender Ascension', 'Icetill Explorer', 'Sapling Nursery', 'Mightform Harmonizer', 'Fecund Greenshell'])),
  'ward': (RED, RED, dict(board=['Mountain'] * 4, hand=['Shock', 'Lightning Strike']), dict(board=['Mountain'] * 3 + ['Hexing Squelcher', 'Hired Claw', 'Burnout Bashtronaut'])),
  'bill': (GREEN, RED, dict(board=['Forest'] * 5 + ['Bristly Bill, Spine Sower', 'Llanowar Elves', 'Fecund Greenshell'], hand=['Forest']), dict(board=['Mountain'] * 3 + ['Hired Claw'])),
  'six': (GREEN, IZZ, dict(board=['Forest'] * 5 + ['Llanowar Elves', 'Badgermole Cub', 'Fecund Greenshell', 'Bristly Bill, Spine Sower', 'Keen-Eyed Curator', 'Icetill Explorer'], hand=['Forest', 'Vivien Reid']), dict(board=['Mountain'] * 3 + ['Hired Claw', 'Hexing Squelcher', 'Burnout Bashtronaut'])),
  'seven': (GREEN, IZZ, dict(board=['Forest'] * 5 + ['Llanowar Elves', 'Badgermole Cub'], hand=['Forest', 'Vivien Reid']), dict(board=['Forest'] * 5 + ['Llanowar Elves', 'Llanowar Elves', 'Badgermole Cub', 'Badgermole Cub', 'Spider Manifestation', 'Spider Manifestation', 'Marang River Regent'])),
  'asc': (GREEN, RED, dict(board=['Forest'] * 5 + ['Bristly Bill, Spine Sower', 'Llanowar Elves', 'Fecund Greenshell', ('Earthbender Ascension', dict(counters={'quest': 3}))], hand=['Forest']), dict(board=['Mountain'] * 3 + ['Hired Claw'])),
  'cols': (JES, RED, dict(board=['Plains', 'Island', 'Mountain'], hand=['Lightning Helix', 'Get Lost', 'Nova Hellkite', 'Quantum Riddler', 'Shock']), dict(board=['Mountain'] * 3 + ['Hired Claw'])),
  'stock': (JES, RED, dict(board=['Island'] * 3 + ['Plains'] * 3, hand=['Stock Up', 'Shock'], library=['Three Steps Ahead', 'Get Lost', 'No More Lies', 'Day of Judgment', 'Seam Rip', 'Nova Hellkite', 'Plains'] * 4), dict(board=['Mountain'] * 3 + ['Hired Claw'])),
  'theirs': (GOLG, RED, dict(board=['Swamp'] * 4 + ['Llanowar Elves', 'Badgermole Cub'], hand=['Swamp'], life=20), dict(board=['Mountain'] * 5 + ['Sunspine Lynx', 'Tersa Lightshatter', 'Nova Hellkite']), dict(active='foe', bot='Hitter')),
  'gran': (RED, IZZ, dict(board=['Mountain'] * 2 + ['Hired Claw'], hand=['Shock', 'Nova Hellkite', 'Mountain']), dict(board=['Island'] * 3 + ['Gran-Gran'], hand=['Island']), dict(active='foe', bot='Hitter')),
  'scuff': (GREEN, GOLG, dict(board=['Forest'] * 6 + ['Llanowar Elves', 'Keen-Eyed Curator', 'Badgermole Cub'], hand=['Forest', 'Fecund Greenshell']), dict(board=['Swamp'] * 3 + ['Llanowar Elves', 'Badgermole Cub', 'Keen-Eyed Curator'], life=20), dict(bot='Hitter')),
  'talent': (IZZ, GREEN, dict(board=['Island'] * 4 + ['Mountain', "Stormchaser's Talent", 'Quantum Riddler'], hand=["Stormchaser's Talent", 'Shock']), dict(board=['Forest'] * 3 + ['Llanowar Elves'])),
  'grave': (GREEN, IZZ, dict(board=['Forest'] * 4 + ['Icetill Explorer', 'Llanowar Elves'], hand=['Fecund Greenshell', 'Vivien Reid', 'Promising Vein', 'Mightform Harmonizer'], graveyard=['Forest', 'Fabled Passage', 'Escape Tunnel', 'Promising Vein', 'Llanowar Elves']), dict(board=['Island'] * 3 + ['Quantum Riddler'])),
}
def main():
  for name in sys.argv[1:]:
    if name.startswith('raw'):
      deck, seed = name[3:].split('.'); every = [d.id for d in MagicTable().decks()]; m = Match(uuid.uuid4().hex[:16], Setup('mtg', (every[int(deck)], every[(int(deck) + 1) % len(every)]), int(seed) % 2, 'regular', int(seed)), MagicTable())
      folder = Path(os.environ['MATCHES']); folder.mkdir(parents=True, exist_ok=True); store.save(m, folder); print(name, m.id); continue
    if name.startswith('first'):  # firstDECK.SEED: a first hand, as it is dealt
      deck, seed = name[5:].split('.'); every = [d.id for d in MagicTable().decks()]; m = Match(uuid.uuid4().hex[:16], Setup('mtg', (every[int(deck)], every[(int(deck) + 1) % len(every)]), int(seed) % 2, 'regular', int(seed)), MagicTable()); T.foe_moves(m)
      folder = Path(os.environ['MATCHES']); folder.mkdir(parents=True, exist_ok=True); store.save(m, folder); print(name, m.id); continue
    a, b, you, foe, *how = SCENES[name]
    class Laid(MagicTable):
      def deal(self, setup):
        game, me, other = lay(you, foe, **{k: v for k, v in (how[0] if how else {}).items() if k not in ('bot', 'want')}); [setattr(o.state, 'unlocked_doors', ['Unholy Annex']) for o in game.state.objects.values() if o.name.startswith('Unholy Annex') and 'BATTLEFIELD' in str(o.zone)]; sit(game, me); return Dealt(game, (me, other), {other: T.Passer([how[0]['want']]) if how and 'want' in how[0] else getattr(T, (how[0] if how else {}).get('bot', 'Passer'))()})
    m = Match(uuid.uuid4().hex[:16], Setup('mtg', (a, b), 0, 'regular', 1), Laid()); T.foe_moves(m)
    folder = Path(os.environ['MATCHES']); folder.mkdir(parents=True, exist_ok=True); store.save(m, folder); print(name, m.id)
main()
