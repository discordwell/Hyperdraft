import sys; src=open('/tmp/mtgc/see.py').read(); exec(src)
from tests.ai.mtg.test_bot_puzzles import *
for i in sys.argv[1:]:
    p=next(x for x in POSITIONS if x["id"]==i)
    for s in range(2): print(i,first_action(p,"hard",s)[1].label)
