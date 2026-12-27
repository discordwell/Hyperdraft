#!/bin/bash
# films.sh <before|after> <port>   the scenes on the desk, one on the phone; "after" builds the client first and serves it anew
[ -e "/tmp/clk15-films-$1" ] && { echo "$1 is filmed"; exit; }; touch "/tmp/clk15-films-$1"
cd ~/wt/clankers; . ~/venv/bin/activate; L=~/lab/clankers15; O=$L/film/$1; mkdir -p "$O"
if [ "$1" != before ]; then (cd frontend && npx vite build 2>&1 | tail -1); pkill -f "[p]ort $2( |\$)"; sleep 1; setsid nohup timeout 3h bash $L/scenes.sh $2 > /tmp/clk15-serve.log 2>&1 < /dev/null 9>&- & sleep 1
  for i in $(seq 40); do curl -sfm3 -o /dev/null http://127.0.0.1:$2/api/table/games && break; sleep 1; done; fi
S=("15001 bulwark mirth end 6000" "15002 bulwark mirth end 6500" "15003 mirth bulwark end 9000" "15004 ethos mirth card:Subroutine_Cascade 5000" "15005 ethos bulwark card:Subroutine_Cascade 5500" "15006 bulwark mirth card:Repair_Subroutine 4500" "15007 mirth bulwark all 7000" "15008 bulwark mirth end 6500")
[ -n "$ONLY" ] && S=("${S[@]:0:$ONLY}")
timeout 420 node $L/reel.mjs desk $2 $O "${S[@]}"
timeout 60 node $L/reel.mjs phone $2 $O "15001 bulwark mirth end 6500"
for d in $O/1500*-*/; do [ -f $d/film.json ] && python ~/tools/sheet.py $d > /dev/null; done; ls $O
[ "$1" = before ] && exec bash $L/films.sh after $2
