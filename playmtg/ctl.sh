U=http://127.0.0.1:8411
mk(){ curl -s -XPOST $U/api/table -H 'Content-Type: application/json' -d "{\"game\":\"$1\",\"level\":\"regular\",\"seed\":7}" | python3 -c 'import json,sys;print(json.load(sys.stdin)["id"])'; }
echo mtg noraf; node /tmp/playmtg/leak.mjs $U/play/11af70dc15b047d4 noraf,close,count 40
for g in cats hearthstone draft; do i=$(mk $g); echo $g $i; node /tmp/playmtg/leak.mjs $U/play/$i noraf,close,count 40; done
echo mtg door; node /tmp/playmtg/leak.mjs $U/draft/mtg noraf,count 25
