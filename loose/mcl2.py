import sys; sys.path.insert(0,'~/wt/evening-frame')
from tests.table import lesson_play
for i in range(5):
    said=[]; lesson_play.play('minecraft','hard',None,said.append)
    ok=any('end this one' in s for s in said); print('GOOD' if ok else 'BAD', '\n'.join(said[:16 if ok else 9])[:1500])
    if ok: break
