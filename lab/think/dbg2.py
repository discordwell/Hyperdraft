import sys,random,argparse,time
from collections import defaultdict
sys.path.insert(0,'.'); sys.path.insert(0,'scripts/table')
import think_duel as T
ask=argparse.Namespace(game="minecraft",against="hard",tries=0,search=float(sys.argv[2]),seconds=float(sys.argv[1]),procs=1,decks="",record=None)
w,t=T.work((int(sys.argv[3]),ask)); print({k:v for k,v in w.items()},dict(t))
