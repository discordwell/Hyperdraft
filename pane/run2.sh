cd /tmp/pane; ~/venv/bin/python - <<"P"
import json,glob
d={}
for f in glob.glob("[oz]*.json"): d.update(json.load(open(f)))
l=[x for x in open("all").read().split("\n") if x and x.split("/")[-1][:-4] not in d]
print(len(d),len(l))
for i in range(5): open(f"r{i}","w").write("\n".join(l[i::5]))
P
for i in 0 1 2 3 4; do [ -s r$i ] && (OMP_NUM_THREADS=2 ~/tools/art/bin/python ~/wt/glass/scripts/art/outline.py z$i.json $(cat r$i) > logz$i 2>&1) & done; wait; cat logz*; echo finished
