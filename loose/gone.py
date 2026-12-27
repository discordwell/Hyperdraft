import random,sys
sys.path[:0]=['~/wt/server-look','~/wt/server-look/tests/table']
import tests.table.test_keep as t
from src.table import store
from pathlib import Path
import tempfile, src.engine.hearthstone_core as core
m=t.begin("hearthstone",3); t.walk(m,random.Random(3),6); d=Path(tempfile.mkdtemp()); store.save(m,d)
s=m.game.core.sides; print([c.key for c in s[0].hand],[c.key for c in s[1].hand], m.over if hasattr(m,'over') else None, m.setup)
r=t.table_game("hearthstone"); held=s[0].hand[0].key; print(held, held in r.printed(), held in core.CARDS, type(r.printed()), len(core.CARDS))
core.CARDS={k:c for k,c in r.printed().items() if k!=held}
try: a,_=store.load(m.id,d); s=a.game.core.sides; print([c.key for c in s[0].hand],[c.key for c in s[1].hand])
except Exception as e: print(type(e),e)
