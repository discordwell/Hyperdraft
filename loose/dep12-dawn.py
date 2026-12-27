import sys, random, time
sys.path.insert(0,'.'); sys.path.insert(0,'~/lab/dep12'); sys.path.insert(0,'/tmp')
import calm
from src.ai.depths import think as T
from src.ai.depths.bot import Bot
from src.ai.depths.port import PORT, DepthsGame, move_id
from src.engine import depths_core as C
from src.cards.depths.fleets import CARDS, FLEETS
from src.engine.depths_core import Held
def start(deck, foe, hand, seed=3):
    s=C.new_sea((FLEETS[deck],FLEETS[foe]),seed)
    if s.active: C.do(s, C.Move("end"))
    if hand: s.sides[0].hand=[Held(f"a9{i}",CARDS[n]) for i,n in enumerate(hand)]
    return s
def turn(s, seed):
    bot, t = Bot("p1","hard",random.Random(seed)), s.turn; said=[]
    while s.winner is None and s.turn==t:
        s=s.copy(); a=bot.decide(DepthsGame(s),PORT.decision(DepthsGame(s)),PORT); said.append(a.id)
        f=s.boats["f0"]; end=(s.seen(f),f.depth,s.light)
        C.do(s,next(m for m in C.moves(s) if move_id(m)==a.id)); s=T.answered(s)
    return said,end
H={"carrier":["Periscope Sweep","Dawn Sortie","Drone Swarm","Hunter-Killer","Escort Frigate"]}
for name,J in (("old",calm.Old(calm.W)),("new",calm.Calm(calm.W))):
    T.JUDGE=J
    for seed in range(3):
        for deck,foe in (("carrier","deep"),("deep","carrier")):
            t=time.time(); print(name,deck,seed,*turn(start(deck,foe,H.get(deck)),seed),round(time.time()-t,1),flush=True)
