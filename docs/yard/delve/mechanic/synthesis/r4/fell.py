import json,sys
# fell.py HP HIT TORHP TORHIT [WOLFHP]: the T3R4_FELL value: every meadow foe but the boss at HP and HIT (the wolves' bite stays 1), the Tor at TORHP and TORHIT.
hp,hit,thp,thit=map(float,sys.argv[1:5]); whp=float(sys.argv[5]) if len(sys.argv)>5 else hp
d={k:{'hp':hp,'hit':hit} for k in ('stone','noonman','bear','thaw')}; d['wolf']={'hp':whp,'hit':1}; d['tor']={'hp':thp,'hit':thit}
print(json.dumps(d,separators=(',',':')))
