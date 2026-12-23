import sys,os; sys.path.insert(0,os.getcwd())
from tests.table.test_hearthstone import *
from src.table.games.hearthstone import _fire,_threat,_surely,THROWS,veiled
game, me, foe = table("Mage", "Druid")
stand(game, me, "trapper"); lay(game, foe, "green_star", *["old_river"] * 8)
h=game.core.sides[foe].hearth; h[0]=h[0]._replace(card=h[0].card._replace(less=6))
print(_fire(game.core,me), h[0].card.id, game.core.mana_next(foe)); y=GAME.board(game,"p1"); print(y["cards"][str(h[0].card.id)])
w,_=veiled(game.core,me); w.do(Move("end")); w.do(Move("take",h[0].card.id)); c=w.sides[foe].hand[-1]; 
for t in (w.rng,*THROWS[:7]):
    n=w.clone(); n.rng=t; [m]=n.plays(foe,c); n.do(m); print(t, n.sides[me].hurt, [x.hp for x in n.sides[me].board], n.ask)
game, me, foe = table("Mage", "Hunter")
print([m.name for m in []], game.core.mana_next(foe)); stand(game, foe, "trapper"); lay(game, foe, "old_river","horned_king"); [s]=lay(game,foe,"aimed_shot"); print(_fire(game.core,me), game.core.mana_next(foe), CARDS["trapper"].text, CARDS["aimed_shot"].cost)
game, me, foe = table("Rogue", "Mage"); lay(game, me, "sleight", "red_cut", "roof_runner"); print([a.id for a in HAND.legal(game, HAND.decision(game))])
