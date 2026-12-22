#!/bin/bash
# blow.sh desk|phone '<lay>' 'regex of the move to film' ms cols w  regex... (moves before it) -> shots/c.png
cd /tmp/m; S=$1 L=$2 LAST=$3 MS=$4 COLS=$5 W=$6; shift 6
ID=$(./lay.sh "$L"); python3 api.py $ID "$@"; rm -rf shots/cast
python3 - "$ID" "$LAST" "$MS" <<'P'
import sys
name=sys.argv[2]
do=("await page.locator('button:visible',{hasText:'%s'}).last().click();"%name[4:]) if name.startswith('btn:') else ("{const q=await page.locator('.t-thing[aria-label^=\"%s\"] .ty-off').first().boundingBox(); for(let i=0;i<2;i++){ await page.mouse.click(q.x+q.width/2,q.y+q.height*.4); await wait(420);} }"%name)
s=open('/tmp/m/cast.js').read().replace('ID',sys.argv[1]).replace("await page.locator('.t-controls button').last().click(); await wait(6500);",do+" await wait(%s);"%sys.argv[3])
open('/tmp/m/b.js','w').write(s)
P
./r $S < b.js; ./sheet.sh c shots/cast $COLS $W
