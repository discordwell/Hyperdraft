import sys; sys.path.insert(0,'.')
import cProfile,pstats
import tests.table.test_mtg_cards as T
p=cProfile.Profile(); p.enable()
for n in range(10):
    for name in ("Day of Judgment","Lightning Helix","Restless Reef"): T.play(name,n)
p.disable(); pstats.Stats(p).sort_stats('cumtime').print_stats(35)
