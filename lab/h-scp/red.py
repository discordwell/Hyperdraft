"""red.py break|mend : the three mends taken back for one run of the tests, and put again."""
import shutil, sys
from pathlib import Path
T, KEEP = Path('~/wt/h-scp/frontend/src/table'), Path('~/lab/h-scp/keep')
files = ['kit/Inspect.tsx', 'play.tsx', 'games/scp/words.ts']
if sys.argv[1] == 'mend':
    for f in files: shutil.copy(KEEP / f.replace('/', '_'), T / f)
else:
    KEEP.mkdir(exist_ok=True)
    for f in files: shutil.copy(T / f, KEEP / f.replace('/', '_'))
    t = (T / files[0]).read_text(); assert 'scrollIntoView?.(' in t; (T / files[0]).write_text(t.replace('scrollIntoView?.(', 'matches?.(String').replace("matches?.(String{ block: 'nearest' })", "matches('*')"))
    t = (T / files[1]).read_text(); a = 'game.gathers?.most?.(board)'; assert t.count(a) == 1; (T / files[1]).write_text(t.replace(a, 'undefined'))
    t = (T / files[2]).read_text(); a = 'const run = then?.run?.place'; assert t.count(a) == 1; (T / files[2]).write_text(t.replace(a, 'const run = false as boolean && then?.run?.place'))
