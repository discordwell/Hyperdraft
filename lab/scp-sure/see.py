"""TREE=.. python see.py SET.pkl I [think]   one position in words, as its seat sees it, and what the bot makes of each move"""
import base, sys, pickle, random
from base import *
P = pickle.load(open(sys.argv[1], 'rb')); a = P[int(sys.argv[2])]; s = up(a['pos']); me = a['seat']
from src.table.games.scp import GAME
from src.ai.scp.port import Game
print(GAME.tell(GAME.board(Game(s), SEATS[me]))); print('LINE', a['line'], 'HOW', a.get('how'))
import exact as X
if len(sys.argv) > 3:
    b = B.LEVELS['hard']; best, worth = B.think(s, me, random.Random(1), b)
    for v, m in worth[:9]: print(round(v, 3), X.say(s, m))
