import sys,time,json,resource
sys.path.insert(0,'.')
from tests.wiki.test_asked import *
import tests.wiki.test_asked as T
for g in T.QUESTIONS["games"]:
    t0=resource.getrusage(resource.RUSAGE_CHILDREN).ru_utime
    e=entries_text(g); asks=[*rightly(g), *(q for ways in EVERYWHERE.values() for q in ways)]
    T.searched(e,asks); t1=resource.getrusage(resource.RUSAGE_CHILDREN).ru_utime
    T.searched(e,asks[:1]); t2=resource.getrusage(resource.RUSAGE_CHILDREN).ru_utime
    print(g,len(asks),round(t1-t0,2),'one:',round(t2-t1,2))
