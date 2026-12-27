"""what.py <match> <from> <to>: the log's moves and the table after each"""
import sys
from ask import at, show
for k in range(int(sys.argv[2]), int(sys.argv[3])):
    s, log = at(sys.argv[1], k); print('=====', k, log[k]); show(s)
