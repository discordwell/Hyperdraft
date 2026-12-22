#!/bin/bash
# spell.sh desk|phone '<lay file>' '<hand card>' '<target thing>|board' ms cols w : casts by two clicks and films it -> shots/c.png
cd /tmp/m; ID=$(./lay.sh "$(cat $2)"); rm -rf shots/cast
python3 - "$ID" "$3" "$4" "$5" <<'P'
import sys
i,c,t,ms=sys.argv[1:5]
to="[860,470]" if t=='board' else "await (async()=>{const b=await page.locator('.t-thing[aria-label^=\"%s\"]:not(.t-hand-card) .ty-off').first().boundingBox(); return [b.x+b.width/2,b.y+b.height*.4]})()"%t
do="{const b=await page.locator('.t-hand-card[aria-label^=\"%s\"]').first().boundingBox(); await page.mouse.click(b.x+30,b.y+50); await wait(500); const q=%s; await page.mouse.click(q[0],q[1]); await wait(350); if(await page.locator('button:visible',{hasText:/^This one|^Cast/}).count()) await page.locator('button:visible',{hasText:/^This one|^Cast/}).last().click(); }"%(c,to)
s=open('/tmp/m/cast.js').read().replace('ID',i).replace("await page.locator('.t-controls button').last().click(); await wait(6500);",do+" await wait(%s);"%ms)
open('/tmp/m/b.js','w').write(s)
P
./r $1 < b.js; ./sheet.sh c shots/cast $6 $7
