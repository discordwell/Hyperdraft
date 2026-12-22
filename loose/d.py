import sys
sys.path.insert(0,'.')
from src.decks.served import ALL_DECKS
from collections import Counter
for k in ("golgari_midrange_netdeck","sc64_2026_02_02_7th_ub_netdeck","sc32_2026_02_03_1st_mono_green_landfall_netdeck","simic_ouroboroid_netdeck"):
    d=ALL_DECKS[k]
    print("==",k,d.name)
    for e in d.mainboard: print("  ",e.quantity if hasattr(e,'quantity') else e, getattr(e,'card_name',None) or e)
