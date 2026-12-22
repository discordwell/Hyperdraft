"""slow.py TAKEDIR: the slowest moves of a retake"""
import json,glob,sys
R=[json.loads(l) for f in glob.glob(sys.argv[1]+"/?") for l in open(f) if '"kind"' in l]
for r in sorted(R,key=lambda r:-max(r["ts"] or [0]))[:12]: print(r["kind"],r["k"],r["T"],r["q"],r["ok"],[x for x in r["ts"] if x>.5],"; ".join(r["said"])[:160])
