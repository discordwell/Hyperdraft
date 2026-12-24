import sys; sys.path[:0]=['~/wt/mend2-draft','~/wt/mend2-draft/scripts/table']
import foretold as F
for s,came in F.mtg(int(sys.argv[1]),'regular'):
    w=s.against(*came)
    if w: print(s.view,w,s.fight['lanes'],s.fight['result'],s.names)
