import sys; sys.path.insert(0,'.')
from tests.wiki.about.test_about_scp import *
from src.engine import scp_core as C
def show(name,a): print(name,'cards',a.cards(),'money',a.s.money,'acts',a.s.acts,'heat',[c.heat for c in a.s.cells], 'over',a.s.over)
def tryit(name,f):
    try: show(name,f())
    except Exception as e: print(name,'ERR',repr(e)[:300])
# doubles gear
def walk(a):
    n=0
    while a.s.run and n<10:
        print('   ',a.s.moves()[:6]); break
    return a
tryit('1 redstring', lambda: At("answerbox 0",hand=FIVE,crew="redstring").run(1))
tryit('2 redstring', lambda: At("answerbox 0",hand=FIVE,crew="redstring redstring").run(1))
tryit('safehouse 1', lambda: At("answerbox 1",hand=FIVE,crew="safehouse").run(1))
tryit('safehouse 2', lambda: At("answerbox 1",hand=FIVE,crew="safehouse safehouse").run(1))
tryit('safe+benef', lambda: At("answerbox 1",hand=FIVE,crew="safehouse benefactor",money=20).run(1))
tryit('benef', lambda: At("answerbox 1",hand=FIVE,crew="benefactor",money=3).run(1))
tryit('chapel2', lambda: At("answerbox 1",hand=FIVE,crew="chapel chapel",money=0).run(1))
tryit('chapel1', lambda: At("answerbox 1",hand=FIVE,crew="chapel",money=0).run(1))
tryit('auditor1 back', lambda: At("answerbox 1 zero+",hand=FIVE,crew="sato",posts="auditor",their_money=0).run(1,("back",)))
tryit('auditor2', lambda: At("answerbox 1 zero+",hand=FIVE,crew="sato",posts="auditor auditor",their_money=0).run(1,("back",)))
tryit('janitor2', lambda: At("answerbox 1 zero+",hand=FIVE,crew="sato",posts="janitor janitor",their_money=0).run(1,("back",)))
tryit('motorcade2', lambda: At("answerbox 1 zero+",hand=FIVE,crew="motorcade motorcade",money=0).run(1,("back",)))
for n in (1,2):
    a=At("colony 0 zero+",hand=FIVE,crew="sato "+"van "*n,money=0).run(1); print('tunnel',n,a.s.run, a.s.moves())
print([k for k in C.BOOK])
