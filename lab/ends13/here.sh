#!/bin/bash
# on this machine, in one place of `heavy`: builds the worktree, serves it on 9314, films one end and plays four matches
cd ~/wt/mend2-pokemon || exit 1; . ~/venv/bin/activate; export PATH=$LEAD/bin:$PATH HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures
(cd frontend && npx vite build 2>&1 | tail -1)
setsid serve 9314 > /tmp/ends13-here-serve.log 2>&1 9>&- &
for i in $(seq 90); do curl -sfm3 -o /dev/null http://127.0.0.1:9314/api/table/games && break; sleep 1; done
mkdir -p ~/lab/ends13/here/shots; cd ~/lab/ends13/here
timeout 260 node ~/lab/ends13/see10.mjs ~/lab/ends13/pages/finance-4-won1.json phone 9314 ~/lab/ends13/finance/finance-4-won1-phone-2 2
~/venv/bin/python ~/lab/ends13/lay10.py ~/lab/ends13/finance/finance-4-won1-phone-2 > ~/lab/ends13/finance/finance-4-won1-phone-2/said.txt
for m in "finance phone" "pokemon desk" "yugioh phone" "clankers desk"; do read -r g z <<< "$m"; WHY= timeout 900 node ~/tools/play.mjs $g $z 9314 60 7 > ~/lab/ends13/here/$g-$z.said 2>&1; echo "$g $z: $(tr -d '\n' < ~/lab/ends13/here/$g-$z.said | sed 's/.*"moves"/"moves"/' | tr -s ' ' | cut -c1-500)"; grep -ohE '"console:[^"]{0,220}' ~/lab/ends13/here/$g-$z.said | sed "s/^/  !! $g $z threw: /"; done
pkill -f '[p]ort 9314( |$)'
