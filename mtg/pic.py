import sys,time; sys.path.insert(0,'~/wt/mtg')
from pathlib import Path
from src.server import scryfall
from concurrent.futures import ThreadPoolExecutor
names=["Llanowar Elves","Nova Hellkite","Restless Cottage","Unholy Annex // Ritual Chamber","Fecund Greenshell","Jeskai Revelation","Hired Claw","Spell Snare"]
t=time.time()
with ThreadPoolExecutor(8) as ex: print([bool(x) for x in ex.map(lambda n: scryfall.find("art",n,Path("/tmp/mtg/pics2")),names)], time.time()-t)
print(scryfall.find("face","Hired Claw",Path("/tmp/mtg/pics2")), scryfall.find("token-art","Otter",Path("/tmp/mtg/pics2")), time.time()-t)
