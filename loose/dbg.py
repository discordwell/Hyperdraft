import sys; sys.path.insert(0,'.')
import tests.draft.test_cards as T
n=sys.argv[1]
for k in range(int(sys.argv[2])):
    for b,a in T.play(n,k):
        print(k,[(i,o.damage,a.table.objects[i].damage,b.bodies.get(i) and b.bodies[i].size, a.table.objects[i].zone) for i,o in b.table.objects.items() if a.table.objects[i].damage!=o.damage or a.table.objects[i].zone!=o.zone], b.table.life,a.table.life)
