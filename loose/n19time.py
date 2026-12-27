import sys,time; sys.path[:0]=['~/wt/hearthstone','~/wt/hearthstone/tests/table']
from test_hearthstone import *
import src.table.games.hearthstone as H
g,me,foe=table("Warrior","Mage"); lay(g,me,*["old_river"]*8); hold(g,me,"smelt","anvil_brute","echo","ash_gleaner","pour","old_river"); g.core.sides[me].mana=9
for _ in range(2):
    t=time.time()
    for i in range(100): GAME.board(g,'p1')
    print('ms a board',(time.time()-t)*10)
    H._chosen_for=lambda *a: {}
