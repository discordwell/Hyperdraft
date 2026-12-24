import time,gzip
from src.server.routes.wiki import WIKI_GAMES, entries_text
for g in sorted(WIKI_GAMES):
    t=time.time(); b=entries_text(g).encode(); t1=time.time()
    print(f"{g:12} {len(b)/1000:6.0f} kB  gz {len(gzip.compress(b,6))/1000:5.0f} kB  first build {t1-t:5.2f}s")
