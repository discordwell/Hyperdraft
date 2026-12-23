import sys; sys.path[:0]=['~/wt/server-look-2','~/wt/server-look-2/tests/table']
from test_kindling import scene
from src.engine import kindling_core as C
import src.ai.kindling.win as W, types
if len(sys.argv)>1: exec(compile(open('/tmp/kinold/win_old.py').read(),'win_old','exec'), W.__dict__)
import itertools
from src.cards.kindling import BOOK
for f in list(BOOK.cards)[:60]:
    try: st=scene("furnace","sizzle",bench=["skyfork"],foe_bench=["bookdrop","acornguard"],hand=["firecracker"],lights=["ember"]*4)
    except Exception as e: print(e); break
    st.active=1; st.phase="promote"
    for s in st.sides: s.front=None
    print('to_move', C.to_move(st), [m.kind for m in C.moves(st)])
    try: print(W.winning(st,2000))
    except IndexError as e: print('CRASH', e)
    break
