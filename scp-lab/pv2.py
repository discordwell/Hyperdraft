import sys; sys.argv=['x','0']; exec(open('~/scp-lab/pv.py').read().split('bad=0')[0])
rng,seen=random.Random(1),[]
def look(m,mv):
    shown=m.preview(mv.id)
    if shown['sure']: seen.append((m,mv,shown['board'],len(m.steps),m.game.copy().site))
m=T.begin('scp',5); T.walk(m,rng,40,look)
for m,mv,b,st,s in seen:
    if m.steps[st].board!=b: print(mv, s.run and (s.run.path,s.run.at,s.run.trapped,s.run.met,s.run.place),s.shut,s.watch,[s.cards[c].key for c in s.table[1]]); d(b,m.steps[st].board)
