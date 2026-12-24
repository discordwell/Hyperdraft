import sys, os, time
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.expanduser('~/lab/dep15'))
import even
t=time.time(); r=even.one((sys.argv[1], 'p8', 'carrier', 'deep', 0, 7777)); print(r['turns'], r['won'], time.time()-t)
if len(sys.argv)>2: t=time.time(); r=even.one((sys.argv[1], 'p8', 'deep', 'wolfpack', 1, 7778)); print(r['turns'], r['won'], time.time()-t)
