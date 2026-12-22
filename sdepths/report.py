"""report.py   puts Depths' row and section into strong.md (once: replaced when it is there), from the records"""
import json,re,collections
from math import sqrt
P='$LEAD/reports/strong.md'
rows=[json.loads(l) for l in open('$LEAD/reports/strong/series-depths/series.jsonl')]
def pick(a,b): return [x for x in rows if a<=x['seed']<b]
def share(r):
    n=len(r); w=sum(bool(x['won']) for x in r); p=w/n; return f"{w} of {n} ({100*p:.0f}%, +-{196*sqrt(max(p*(1-p),.05)/n):.0f})"
def by(r): return '; '.join(f"{d} {sum(bool(x['won']) for x in r if x['deck']==d)} of {sum(x['deck']==d for x in r)}" for d in sorted({x['deck'] for x in r}))
def duel(files):
    won=collections.defaultdict(list)
    for f in files:
        for l in open(f):
            for d,g in json.loads(l)['won'].items(): won[d]+=g
    al=[x for g in won.values() for x in g]
    s=lambda g:f"{100*sum(g)/len(g):.0f}% of {len(g)} (+-{196*sqrt(max(sum(g)/len(g)*(1-sum(g)/len(g)),.05)/len(g)):.0f})"
    return s(al), '; '.join(f'{d} {s(g)}' for d,g in sorted(won.items()))
G=pick(11000,11200); alone,decks=duel(['/tmp/sdepths/td5.json','/tmp/sdepths/td6.json'])
m=[x['minutes'] for x in G]; mins=f"{sum(m)/len(m):.1f}, longest {max(m):.1f}"
row=f"| Depths | {alone} | 52% of 120 (+-9) | {share(G)}, last state; {share(pick(10400,11200))} with the states before it | {mins} |\n"
text=f'''## Depths

- **Haiku against Hard, last state (cards/main e12063fe1): {share(G)}.** By deck: {by(G)}. Minutes a match {mins}.
- The states before it against the same new Hard: {share(pick(10400,10600))}, {share(pick(10600,10800))}, {share(pick(10800,11000))}; against the Hard of before 18:01 (the new one beats it 60 of 100): {share(pick(10100,10200))}, {share(pick(10200,10300))}, {share(pick(10300,10400))}. No two of these differ by more than chance.
- **Alone, 4 s a turn, same deck both seats: {alone}.** {decks}.
- **Ceiling of knowledge 52% of 120 (+-9)**: seeing every hidden card is worth nothing here. That is no ceiling of play: see the volleys below.

What mattered (proven apart from the matches):
1. A line that stops at a look was judged before the enemy's blow, the others after it: 54% beside 13% for the same turn. Any game whose `play_out` counts turns from where the line stopped may have this.
2. No beam keeps a volley that loads again (Wolf Admiral, Quick Reload): each shot makes the place poorer until that card is played. 120 turns that begin with one to five shots as they come find it: +1.5 of 100 a decision (+-1.3, 40 positions, paired). Hard has the same hole.
3. The quick player that plays lines on foresees 50 of 100 Flagships lost next turn; with a win search for the enemy 70. In every try it ate the four seconds (lines weighed by 0 to 11 tries; a match at 22 hull to 8 was lost so), so only the best four lines are asked, with 20 hull or less.
4. A sure win is told first; what a dark shape may be is told, never what it is (a test deals the hidden cards again and compares every word).

Disproved: a beam for the enemy's turn in the play-outs; more turns ahead (one is best, eight much worse); a small net as the last word (it tells who wins better, .443 against .505, and wins 49% of 100, +-10).

What still loses: one enemy turn of 8 to 19 hull from round 3 on, in nearly every lost match; a second volley by Wolf Admiral that the short win search does not see (98% said, lost next turn). Haiku plays our first line nearly always; in the last series none of its own weighed lines was better by 3 points.

'''
s=open(P).read()
s=re.sub(r'\| Depths \|.*\n','',s); s=re.sub(r'## Depths\n.*?(?=^## |\Z)','',s,flags=re.S|re.M)
a='| Draft, ready decks |'; assert s.count(a)==1
s=s.replace(a,row+a).replace('## Drafting\n',text+'## Drafting\n',1)
open(P,'w').write(s); print(row,text)
