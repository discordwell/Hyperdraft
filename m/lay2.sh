#!/bin/bash
# lay2.sh desk|phone name '<json>' '[/moves/]' : lays, plays, one picture <name>-<size>, no end panel
cd /tmp/m; ID=$(./lay.sh "$3"); echo $ID > id; python3 - "$ID" "$4" "$2" <<'P'
import sys; s=open('/tmp/m/end.js').read().split("await page.reload()")[0].replace('ID',sys.argv[1]).replace('MOVES',sys.argv[2]); open('/tmp/m/l.js','w').write(s+"await page.reload(); await page.waitForSelector('.t-play'); await wait(4500); await shot('%s-'+size); return out.map(o=>Array.isArray(o)?o.slice(0,12):o)"%sys.argv[3])
P
printf '%s' "$(cat l.js)" | ./r $1
