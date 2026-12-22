import sys,random; sys.argv=['x','1','1','1']; sys.path.insert(0,'.'); sys.path.insert(0,'/tmp/dd')
import ab
from ab import *
def look(seed,turn):
    rng=random.Random(seed//2); a,b=rng.sample(DECKS,2); g=D.new_game((R.deck_list(a),R.deck_list(b)),seed//2); newseat=seed%2
    ps=[P.Player(i,'hard',random.Random(seed*7+i),time.process_time) for i in (0,1)]
    while g.over is None and g.turn<80:
        s=g.ask.seat; use(s==newseat)
        if g.turn==turn and g.ask.kind=='attack' and s==newseat:
            n=lambda i:g.obj[i].card.name
            print(seed,'life',g.life[s],g.life[1-s],'my hand',[n(i) for i in g.hand[s]],'untapped lands',sum(1 for i in g.bf if g.obj[i].ctl==s and g.obj[i].card.land and not g.obj[i].tapped),'theirs',len(g.hand[1-s]))
            m=bot.Mind(g,s,P.LEVELS['hard'],random.Random(1),time.process_time)
            able=tuple(D.can_attack(g,s)); first=m.attack(m.root,s)
            for v,mv in m.ranked([('attack',x) for x in dict.fromkeys([first,(),able])],0.0): print('  ',round(v,1),[n(i) for i in mv[1]])
            h=D.clone(m.root); D.apply(h,('attack',able))
            while h.ask.kind!='block': D.apply(h,D.PASS)
            print('   blocks',[(n(b),n(a)) for b,a in m.block(h)])
            r=random.Random(3)
            for x in dict.fromkeys([first,(),able]):
                w=0
                for _ in range(200):
                    k=D.clone(g); k.log=None; D.redeal(k,s,r); D.apply(k,('attack',x)); w+=quick.play_out(k,s,r,40)
                print('   won',round(w/200,2),[n(i) for i in x])
            return
        D.apply(g,ps[s].move(g))
for s,t in ((1254,27),(1228,15),(1180,17)): look(s,t)
