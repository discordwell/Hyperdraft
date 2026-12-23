import sys,os,time
sys.path.insert(0,os.getcwd()); sys.path.insert(0, os.path.expanduser('$LEAD/reports/bounds/3'))
import draft_places as P
from tests.draft.scene import Scene
n,b,l=map(int,sys.argv[1:4])
P.PLACES={"n": lambda: Scene(hand=P.NINJAS[:n], mine=P.bodies("UB", b, small=True), theirs=P.bodies("RG", 3), colours="UB", lands=l, their_life=30)}
game=P.DraftGame(P.PLACES["n"]().g); d=P.PORT.decision(game); bot=P.R.BOTS["hard"](3,"")(d.seat); P.on_the_clock(bot,P.Patience("hard")); P.COPIES[0]=0; t=time.process_time(); a=bot.decide(game,d,P.PORT)
print(n,'ninjas',b,'attackers',l,'lands',round(time.process_time()-t,2),'s',P.COPIES[0],'copies',a.id[:50])
