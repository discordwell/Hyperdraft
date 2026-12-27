import re,sys
sys.path.insert(0,'.')
src=open('tests/table/test_mtg_cards.py').read()
src=src.replace('''        last, now = now, seen(game)
''','''        last, now = now, seen(game)
        lib=[i for i,o in last.table.objects.items() if o.zone=="library" and o.owner==seat and now.table.objects[i].zone!="library"]
        if asks.seat==seat and state.turn_number==turn and lib and not move.chance: FOUND.append((name, move.label, bool(waits)))
''')
FOUND=[]
ns={'FOUND':FOUND,'__name__':'x'}
exec(compile(src,'t','exec'),ns)
for n in ns['CARDS']:
    for s in range(12):
        for _ in ns['play'](n,s): pass
from collections import Counter
for k,v in Counter(FOUND).most_common(): print(v,k)
