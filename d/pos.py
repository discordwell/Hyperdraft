import sys,json,random,glob,os
sys.path.insert(0,'.')
from src.table import match as M, store
from src.ai.draft.player import Player
from src.ai.draft import combat
from src.ai.draft.bot import Mind, LEVELS
from src.engine import draft_core as D
MID='235d6998f32540a5'
d='/tmp/hd-table-8271'
f=[p for p in glob.glob(d+'/**/*',recursive=True) if MID in p]
print(f, [x for x in dir(store) if not x.startswith('_')])
if f: print(open(f[0]).read()[:600])
