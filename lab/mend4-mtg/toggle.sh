# toggle.sh scene ms size windows : for each thing taken away, what a picture costs when the machine is quiet
cd ~/lab/mend4-mtg; S=$1 M=$2 Z=$3; export W=$4
idle() { python3 -c "
import time
def r(): 
    v=list(map(int,open('/proc/stat').readline().split()[1:])); return v[3]+v[4],sum(v)
for i in range(15):
    a=r(); time.sleep(1); b=r(); q=(b[0]-a[0])/(b[1]-a[1])
    if q>.5: break
print('%.0f%% idle'%(q*100))"; }
while IFS='|' read -r name css; do [ -n "$name" ] || continue
 i=$(idle); at=${name#*@}; [ "$at" = "$name" ] && at=8472; CSS="$css" node heavy.mjs $at $S $M $Z > /tmp/tog-$name.txt 2>&1; echo "$name ($i) $(grep WIN /tmp/tog-$name.txt | sed 's/WIN//' | tr '\n' '|')"
done
