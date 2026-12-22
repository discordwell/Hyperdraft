# does the bot sweep a board of one, or sit on a weapon?
import sys,random; sys.path.insert(0,'.')
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, CARDS, WEAPON
from src.ai.hearthstone import bot as B
SW={"rising_tide","cold_moon","break_of_day","open_heart","everything_burns","last_one_standing","black_storm","ring_of_the_hammer","ring_of_blades","wild_swing"}
from collections import Counter
sweeps=Counter(); idle=Counter()
lvl=sys.argv[1]
for s,(a,b) in enumerate([("Warrior","Mage"),("Rogue","Shaman"),("Paladin","Warlock"),("Priest","Druid"),("Warrior","Rogue"),("Mage","Shaman")]*int(sys.argv[2])):
    g=new_game((decks.deck(a),decks.deck(b)),100+s); bots=[B.Bot(i,lvl,random.Random(s*2+i)) for i in (0,1)]
    while not g.over and g.turn<100:
        i=g.seat; m=bots[i].move(g); si=g.sides[i]; fo=g.sides[1-i]
        if m.kind=="play":
            k=next(c.key for c in si.hand if c.id==m.src)
            if k in SW: sweeps[k,len(fo.board)]+=1
        if m.kind=="end" and si.weapon is not None and g.hero_ready(i) is None and g.phase=="main":
            idle[si.weapon.key, tuple(si.blade), any(x.kw&B.TAUNT for x in fo.board), fo.life]+=1
        elif m.kind=="attack" and m.src==si.hero_id: idle["swung"]+=1
        g.do(m)
print(lvl,"sweeps by enemy minions:",sorted(sweeps.items()))
print("weapon left idle:",idle)
