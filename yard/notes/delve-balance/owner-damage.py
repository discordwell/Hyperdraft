"""Damage by the card that fired, per run, from the turn accounts `pnpm sim:runlog <logs> --bot none` writes (overkill counted).

    python3 notes/delve-balance/owner-damage.py <report dir>
"""
import re,sys,glob,collections
for f in sorted(glob.glob(sys.argv[1]+'/*.turns.md')):
    card=None; tot=collections.Counter(); kills=collections.Counter(); fight='Wolves at the Fold'; byfight=collections.defaultdict(collections.Counter)
    for line in open(f):
        s=line.strip()
        if s.startswith('A fight begins: '): fight=s[16:-1]
        m=re.match(r'Block \d+: (.+?) fires',s)
        if m: card=m.group(1); continue
        if re.match(r'^\d+\. ',line): card=None
        m=re.match(r'(.+?) \d+ takes (\d+)\.$',s)
        if m and card:
            tot[card]+=int(m.group(2)); byfight[fight][card]+=int(m.group(2))
        if s.endswith('is defeated.') and card: kills[card]+=1
    T=sum(tot.values())
    print(f.split('/')[-1][:10], 'total', T)
    for c,n in tot.most_common(): print(f'   {c:20s} {n:6d} {100*n/T:5.1f}%  kills {kills[c]}')
