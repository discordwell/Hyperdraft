import sys; sys.path.insert(0,'~/lab/m15'); sys.path.insert(0,'.')
from at import match
m,log=match('~/lab/critic12/ids/f35a0cb9f6f24701.json',22)
who=m.mover
print(log[22:26], who, [x for x in dir(m) if not x.startswith('_')])
p=m.preview(log[22])
print('PREVIEW', {k:(v if k!='board' else '...') for k,v in p.items()})
for mv in log[22:23]:
    n=len(m.seen[who]); print('ACT',mv, m.act(mv))
    while m.bot_to_move: m.foe_step()
    prev=m.seen[who][n-1].board
    for s in m.seen[who][n:]:
        print('  ',s.by,s.kind,'|',s.label,'|',s.source,s.targets,s.beats, m.rules.changes(prev,s.board)); prev=s.board
print(m.mover, m.undo_refusal, [a.id for a in m.legal(who)][:6])
