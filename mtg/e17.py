import sys,re
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
p='~/wt/mtg/src/ai/mtg/worth.py'; s=open(p).read()
def hand(name,v):
    global s
    s,n=re.subn(r'"%s": Note\([\d.]+'%re.escape(name), '"%s": Note(%s'%(name,v), s); assert n==1,name
for n,v in {"Shoot the Sheriff":4.0,"Bitter Triumph":4.0,"Get Lost":4.2,"The End":4.6,"Maelstrom Pulse":4.4,"Sear":3.2,"Lightning Strike":2.9,"Aang's Iceberg":4.0}.items(): hand(n,v)
s=s.replace('"Unholy Annex": Note(3.6, 4.5)','"Unholy Annex": Note(3.6, 6.0)').replace('"Map Token": Note(stays=1.1)','"Map Token": Note(stays=0.8)')
open(p,'w').write(s)
edit('src/ai/mtg/worth.py',('''    return unit_value(power - p, toughness - t, keywords, mana_value(obj.characteristics.mana_cost)) + (note(obj.name).stays or 0.0)


def printed_body''','''    told = LAND_THAT_FIGHTS if obj.name in STAY_CREATURES else note(obj.name).stays or 0.0
    return unit_value(power - p, toughness - t, keywords, mana_value(obj.characteristics.mana_cost)) + told


def printed_body'''),
('''COUNTERS_STAY = ''','''STAY_CREATURES = frozenset({"Soulstone Sanctuary"})     # lands that are creatures for good, and are lost with them
LAND_THAT_FIGHTS = 2.0
COUNTERS_STAY = '''),
('''            if oid in animated:
                worth[pid] -= 2.0       # it is in the fight at that (``creature``)
''','''            if oid in animated:
                worth[pid] -= 2.0       # it is in the fight at that (``creature``)
            elif obj.name in STAY_CREATURES and is_creature(obj, state):
                worth[pid] -= LAND_THAT_FIGHTS + 1.5    # and now it can die
'''))
