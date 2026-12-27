cd ~/lab/hs; until grep -q '^vite 0' /tmp/t/vite.txt; do sleep 2; grep -q '^vite [1-9]' /tmp/t/vite.txt && exit 1; done
$LEAD/bin/door-serve 8139 > /tmp/t/serve.txt
node ~/tools/play.mjs hearthstone desk 8139 120 21 > full-desk.txt 2>&1 & node ~/tools/play.mjs hearthstone phone 8139 120 22 > full-phone.txt 2>&1 & node ~/tools/play.mjs cats desk 8139 60 23 > full-cats.txt 2>&1 & wait; echo done > full.done
