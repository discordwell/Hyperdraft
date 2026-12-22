"""Finance: think's first line against Hard, every decision logged, to see where a match goes round in circles.  floop.py NTH SECONDS_A_TURN"""
import sys,time,random,itertools,collections,argparse,os; sys.path.insert(0,os.getcwd()); sys.path.insert(0,'scripts/table')
from think_duel import player
from src.table.game import Setup, table_game
nth,sec=int(sys.argv[1]),float(sys.argv[2]); rules=table_game('finance'); decks=[d.id for d in rules.decks()]; ask=argparse.Namespace(time=sec,search=2.0,tries=0)
rng=random.Random(nth); pairs=list(itertools.product(decks,decks)); t0=time.time()
while time.time()-t0<420:
    mine,_=rng.choice(pairs); seed=rng.getrandbits(30)
    for me in (0,1):
        dealt=rules.deal(Setup('finance',(mine,mine),None,'hard',seed)); seat,foe=dealt.seats[me],dealt.seats[1-me]
        tally=collections.defaultdict(float); mover=player(rules,seat,mine,ask,seed,tally); bot,port=rules.bot(foe,mine,'regular',seed),rules.port; log=[]
        for n in range(4000):
            d=port.decision(dealt.game)
            if d is None or port.outcome(dealt.game) is not None: break
            if d.seat==seat: a=mover(dealt.game,n); rules.hand.apply(dealt.game,a)
            else: a=bot.decide(dealt.game,d,port); port.apply(dealt.game,a)
            log.append((d.seat==seat,dealt.game.turn,a.label))
            if len(log)>60 and len({x[1] for x in log[-45:]})==1:
                print('CIRCLE',mine,seed,me,'turn',dealt.game.turn); [print('  ',x) for x in log[-16:]]; sys.exit()
        print(mine,seed,me,n,'turns',dealt.game.turn,f'{time.time()-t0:.0f}s',flush=True)
