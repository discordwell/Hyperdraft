import sys; sys.path.insert(0, '$LEAD/reports/even'); sys.path.insert(0, '~/wt/cats-balance')
import cats as G
P = [('Naptime Tyrants', 'Snack Rush'), ('Snack Rush', 'Naptime Tyrants'), ('Naptime Denial', 'Naptime Tyrants'), ("Greg's Diary", 'Naptime Tyrants'), ('Couch Empire', 'Shadow Cats')]
for i in range(int(sys.argv[1])):
    a, b = P[i % len(P)]; print(G.line(i, dict(seed=880000 + i, a=a, b=b, da={}, db={}, first=i // 5 % 2, x={}), 10000))
