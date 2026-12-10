"""Ore the owner dug in the last Work and the last two Works of fights he won, from the runlog turn accounts.

    python3 notes/delve-balance/owner-digs.py <report dir>
"""
import re,sys,glob
tot=late=last=0; fights=0
for f in sorted(glob.glob(sys.argv[1]+'/*.turns.md')):
    works=[]; cur=[]; 
    def close(won):
        global tot,late,last,fights
        if not won: return
        fights+=1
        n=len(works)
        for i,d in enumerate(works):
            tot+=d
            if i>=n-2: late+=d
            if i==n-1: last+=d
    for line in open(f):
        s=line.strip()
        if re.match(r'^\d+\. Work',line): works.append(0)
        m=re.search(r'digs (\d+) ore',s)
        if m and works: works[-1]+=int(m.group(1))
        if s=='Fight won.': close(True); works=[]
        if s.startswith('A fight begins'): works=[]
print(f'won fights {fights}; ore dug {tot}; in the last Work {last} ({100*last/tot:.0f}%); in the last two Works {late} ({100*late/tot:.0f}%)')
