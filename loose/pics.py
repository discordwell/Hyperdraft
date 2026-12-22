import sys; sys.path.insert(0,'~/wt/door')
import tempfile, threading, time, os, asyncio
from pathlib import Path
from unittest import mock
from src.server import scryfall, pictures
# A: two at once making room / the one being served
d=Path(tempfile.mkdtemp())
for n in range(6000): (d/f"{n}.jpg").write_bytes(b"x")
errs=[]
def go():
    try: scryfall.make_room(d,6000)
    except Exception as e: errs.append(repr(e)[:90])
ts=[threading.Thread(target=go) for _ in range(8)]
[t.start() for t in ts];[t.join() for t in ts]
print("A make_room at once: errors",len(errs),errs[:2],"left",len(list(d.iterdir())))
# B: names nobody has hold every worker
def slow(address): time.sleep(0.2); raise OSError("404")
async def b():
    with mock.patch.object(scryfall,"_get",slow), mock.patch.object(pictures,"MADE",d):
        async def one(n):
            try: await pictures.picture("mtg",f"art/No Card {n}")
            except Exception: pass
        jobs=[asyncio.create_task(one(n)) for n in range(300)]
        await asyncio.sleep(0.3)
        t=time.monotonic(); await asyncio.to_thread(lambda:None)
        print("B a match's thread waited %.1f s behind 300 names"%(time.monotonic()-t))
        await asyncio.gather(*jobs)
asyncio.run(b())
