"""makes two saved runs in a table folder: one at the spoils, one at the deck with a prize. runs.py FOLDER"""
import sys,json,pathlib; sys.path.insert(0,'.')
from src.ai.draft.run import Drafting,Run
F=pathlib.Path(sys.argv[1])/'runs'; F.mkdir(parents=True,exist_ok=True)
from src.ai.draft.drafter import Drafter
from src.engine import draft_run as R
def made(i):
    d=Drafting(Run(id=i,seed=11,level='hard')); me=Drafter('me')
    while d.phase=='pick':
        got=me.choose(d.pod.pack,R.TAKE,d.pod.part,d.pod.number); d.pick(got); [me.take(x) for x in got]
    return d
def save(d): (F/f'{d.run.id}.json').write_text(json.dumps(d.run.kept()))
d=made('a'*16); d.began('b'*16); d.ended(True); print(d.phase,d.beaten()[:4],[ (r['name'],r['prize']) for r in d.table()]); save(d)
d.run.id='c'*16; card=sorted(d.beaten())[3]; d.take(card); save(d); print(d.phase,d.prize(0),d.swap())
d.run.id='d'*16; d.began('b'*16); d.ended(True); d.take(sorted(d.beaten())[0]); print(d.phase,d.prize(0),d.swap(),[(r['name'],r['prize']) for r in d.table()]); save(d)
