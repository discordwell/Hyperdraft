"""New against old attack and block, the same deck and deal for both sides: ab.py N PROCS SEED0. Also: how often a side attacks,
could have been answered with a deadly strike back by not blocking, and was."""
import sys, random, importlib.util, time, collections
sys.path.insert(0,'.')
from multiprocessing import Pool
from src.ai.draft import combat, bot, quick, registry as R, player as P
from src.engine import draft_core as D
from src.table.game import table_game
def load(name):
    sp=importlib.util.spec_from_file_location('old_'+name,f'/tmp/dd/old/{name}.py'); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
oc=load('combat')
NEW=dict(strike=combat.strike, block=bot.Mind.block)
def old_block(self,h):
    foe=1-h.active; laid=combat.best_blocks(combat.units(h,h.att),combat.ready_blockers(h,foe),h.life[foe],h.life[h.active]).blocks
    return laid if D.check_blocks(h,laid) is None else ()
def use(new):
    combat.strike=NEW['strike'] if new else oc.strike
    bot.Mind.block=NEW['block'] if new else old_block
DECKS=[d.id for d in table_game('draft').decks()]
def one(seed):
    rng=random.Random(seed//2); a,b=rng.sample(DECKS,2); g=D.new_game((R.deck_list(a),R.deck_list(b)),seed//2); newseat=seed%2
    clk=time.process_time
    ps=[P.Player(i,'hard',random.Random(seed*7+i),clk) for i in (0,1)]
    c=collections.Counter()
    while g.over is None and g.turn<80:
        s=g.ask.seat; use(s==newseat); kind=g.ask.kind; mv=ps[s].move(g)
        if kind=='attack' and mv[1]:
            who='new' if s==newseat else 'old'; c[who,'attacks']+=1
            h=D.clone(g); h.log=None; D.apply(h,mv)
            come=combat.next_attackers(h,1-s); home=combat.ready_blockers(h,s)
            use(True)
            t=combat.taking(combat.units(h,h.att),h.life[1-s],h.life[s],come,home)
            if t is not None and t< -200:
                c[who,'open']+=1
                safe=combat.reply(combat.next_attackers(g,1-s),combat.ready_blockers(g,s),g.life[s],g.life[1-s])
                if safe<200:
                    c[who,'needless']+=1
                    if who=='new':
                        n=lambda i:f"{g.obj[i].card.name} {D.seen(g,i).p}/{D.seen(g,i).t}{'T' if g.obj[i].tapped else ''}"
                        print('NEEDLESS',seed,g.turn,'life',g.life[s],g.life[1-s],'mine',[n(i) for i in g.bf if g.obj[i].card.creature and g.obj[i].ctl==s],'theirs',[n(i) for i in g.bf if g.obj[i].card.creature and g.obj[i].ctl!=s],'attack',[n(i) for i in mv[1]],'must',D.must_attack(g),flush=True)
        D.apply(g,mv)
    c['new' if g.over==newseat else 'old' if g.over in (0,1) else 'none','won']+=1; c['turns']+=g.turn
    return c
if __name__=='__main__':
    N,K,S=map(int,sys.argv[1:4]); tot=collections.Counter(); t=time.time()
    with Pool(K) as p:
        for i,c in enumerate(p.imap_unordered(one,range(S,S+N)),1):
            tot+=c
            if i%20==0 or i==N: print(i,round(time.time()-t),dict(tot),flush=True)
