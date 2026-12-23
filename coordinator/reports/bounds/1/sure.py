"""sure.py FIRST COUNT NODES   Depths: in which of the fullest positions a sure win is found in NODES positions, without a clock (cwd: the tree)."""
import json, os, sys, time
sys.path[:0] = [os.getcwd(), os.path.dirname(os.path.abspath(__file__))]
import positions
from src.ai.depths.win import Win
from src.engine import depths_core as core
found, copies, start, most = [], core.COPIES[0], time.process_time(), 0
for k in range(int(sys.argv[1]), int(sys.argv[1]) + int(sys.argv[2])):
    sea = positions.full("depths", k)[0].sea
    was = core.COPIES[0]
    if Win(sea).found(sea, int(sys.argv[3]), lambda: False):
        found.append(k)
    most = max(most, core.COPIES[0] - was)
print(json.dumps({"found": len(found), "copies": core.COPIES[0] - copies, "most": most, "s": round(time.process_time() - start), "which": found}))
