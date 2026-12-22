import sys,random,pathlib
sys.path.insert(0,'.')
from src.table import store, match as M
from src.ai.draft.player import Player
from src.ai.draft import combat, quick
from src.engine import draft_core as D
MID='235d6998f32540a5'
import json
rec=json.loads((pathlib.Path('/tmp/hd-table-8271')/f'{MID}.json').read_text())
from src.table.game import Setup
setup=Setup(**{**rec['setup'],'decks':tuple(rec['setup']['decks'])})
log=rec['log']; print(len(log), log[-14:])
def upto(k):
    return M.Match.replay(MID,setup,log[:k])
def show(g):
    for s in (0,1): print(s,'life',g.life[s],'hand',len(g.hand[s]),[(g.obj[i].card.name,D.seen(g,i).p,D.seen(g,i).t,'T' if g.obj[i].tapped else '') for i in g.bf if g.obj[i].card.creature and g.obj[i].ctl==s])
    print('turn',g.turn,g.step,'active',g.active,g.ask and (g.ask.seat,g.ask.kind))
for k in range(len(log)-1,0,-1):
    if log[k].startswith('go:attack'):
        # my last attack
        m=upto(k); g=m._game.g
        if g.active==(m._game.people or (0,))[0]: break
show(g)
me=g.active; foe=1-me
att=combat.units(g,D.can_attack(g,me)); able=combat.ready_blockers(g,foe)
pts,group,clash=combat.strike(att,able,g.life[foe],g.life[me],(combat.next_attackers(g,foe),combat.ready_blockers(g,me)),D.must_attack(g))
name=lambda i:g.obj[i].card.name
print('strike',round(pts,2),[name(u.id) for u in group],'blocks',[(name(b),name(a)) for b,a in clash.blocks] if clash else None,'through',clash and clash.through)
world=D.clone(g); world.log=None
p=Player(me,'hard',random.Random(1))
from src.ai.draft.bot import Mind,LEVELS
mind=Mind(world,me,LEVELS['hard'],random.Random(1))
for v,mv in mind.ranked([('attack',()),('attack',tuple(D.can_attack(g,me))),('attack',tuple(u.id for u in group))],0.0): print(round(v,2),[name(i) for i in mv[1]])
rnd=random.Random(5)
for mv in [('attack',()),('attack',tuple(u.id for u in group))]:
    n=300; w=0
    for _ in range(n):
        h=D.clone(world); D.redeal(h,me,rnd); D.apply(h,mv); w+=quick.play_out(h,me,rnd,40)
    print('playout to the end',[name(i) for i in mv[1]],round(w/n,3))
allin=tuple(D.can_attack(g,me))
h=D.clone(world); D.apply(h,('attack',allin))
while h.ask.kind!='block': D.apply(h,D.PASS)
print('predicted blocks',[(name(b),name(a)) for b,a in mind.block(h)])
for blk in ('quick','none'):
    n=300; w=0
    for _ in range(n):
        h=D.clone(world); D.redeal(h,me,rnd); D.apply(h,('attack',allin))
        while h.ask.kind!='block': D.apply(h,D.PASS)
        if blk=='none': D.apply(h,('block',()))
        w+=quick.play_out(h,me,rnd,40)
    print('all in, their blocks',blk,round(w/n,3))
