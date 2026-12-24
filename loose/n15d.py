import random,sys
from truth import *
from src.table.games.hearthstone import GAME
rnd=random.Random(5); game=deal("Priest","Hunter",5); g=game.core
bots=[Bot(s,"regular",random.Random(s)) for s in (0,1)]
while not g.over:
    if g.phase=="main" and g.ask is None and rnd.random()<.15:
        board=GAME.board(game,"p1")
        for seat,who in enumerate(("you","foe")):
            start=g.clone()
            for s in start.sides: s.hearth=[x._replace(down=False) for x in s.hearth]
            if start.active==seat: start.do(END)
            if start.over: continue
            had=start.sides[seat].hurt
            for _ in range(12):
                w=start.clone(); line=[]
                while not w.over and (can:=[m for m in w.legal() if m.kind in("attack","power","pick")]):
                    m=rnd.choice(can); line.append(f"{m.kind} {name(w,m.src)}>{name(w,m.target) if m.target else ''} {w.sides[seat].hurt}"); w.do(m)
                lost=w.sides[seat].hurt-had
                if lost>board[who]["threat"]:
                    print(g.turn,who,lost,board[who]["threat"]); print(side(start,seat)); print(side(start,1-seat)); print(line); print(side(w,seat)); 
                    w=H._strikers(g,seat,0); print('active',g.active,'seen',side(w,1-seat),'|',side(w,seat),H._blows(w,seat),H._most(w,seat),H._most(w,seat,power=False),H._stirs(w)); print([H._blows(n,seat) for n in H._powered(w,seat)]); H._MOST.clear(); print(H._most(w,seat)); sys.exit()
    g.do(bots[g.seat].move(g))
