import sys,os,time,random,contextlib,io,argparse
sys.path.insert(0,os.getcwd())
sys.path.insert(0,'scripts/table')
import think_duel as T, traceback
ask=argparse.Namespace(game='hearthstone',against='hard',tries=60,search=1.0,seconds=float(sys.argv[1]),procs=1,decks='',record=None)
for n in range(1,4):
    try: print(T.work((n,ask)))
    except Exception: traceback.print_exc()
