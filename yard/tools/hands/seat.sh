#!/bin/bash
# seat.sh NAME SIZE GAME [URL]: a browser for one player, in a tmux session called NAME. README.md says the rest.
# SIZE: 1500x811 (a desk, a mouse) or 844x390f (a phone held sideways, a finger). URL: the live page unless another is given (a build of your own on localhost).
# In the environment, each may be left out: HANDS (where the players' folders lie, ~/hands), SEED (the run's seed), KEPT (a save to begin with: NAME.lead/kept/NNN.json of any player).
# The player's folder is HANDS/NAME: `page` (its one command) and pictures/. What is for you and not for the player lies in HANDS/NAME.lead.
# `HANDS/NAME/page close` ends it. A seat that has closed opens again by itself at the player's next order, where the run stood.
set -eu
[ $# -ge 3 ] || { sed -n '2,7s/^# //p' "$0"; exit 1; }
name=$1 size=$2 game=$3 url=${4:-https://hyperdraft.discordwell.com/roguelike/$3/}
yard=$(cd "$(dirname "$0")/../.." && pwd); d=${HANDS:-$HOME/hands}/$name; l=$d.lead
[ -e "$d" ] && { echo "$d is there already: a player of its own takes a name of its own"; exit 1; }
mkdir -p "$d/pictures" "$l/kept"
port=$(node -e 'const s = require("node:net").createServer().listen(0, "127.0.0.1", () => { console.log(s.address().port); s.close(); })')
cat > "$l/open.sh" <<O
#!/bin/bash
# opens the seat, with the save the page kept last if there is one
export PATH='$PATH' YARD_LOCK_SLOTS=60 YARD_BROWSER_SLOTS=12 GAME='$game' SEED='${SEED:-0}'
kept=\$(ls '$l/kept' | tail -n 1); [ -n "\$kept" ] && kept='$l/kept/'\$kept || kept='${KEPT:-}'
[ -n "\$kept" ] && export KEPT="\$kept"
cd '$yard' && exec node --experimental-strip-types --disable-warning=ExperimentalWarning tools/hands/seat.ts $port '$url' $size '$d' > '$l/seat.log' 2>&1
O
cat > "$d/page" <<P
#!/bin/bash
# page "ORDER" "ORDER": orders for the page, each in quotes; answers with a picture of it
if ! tmux has-session -t '=$name' 2>/dev/null; then
  [ "\${1:-}" = close ] && exit 0
  : > '$l/seat.log'; tmux new-session -d -s '$name' "bash '$l/open.sh'"
  for i in \$(seq 90); do grep -q 'open on' '$l/seat.log' && break; sleep 1; done
fi
printf '%s\n' "\$@" >> '$l/orders.log'
printf '%s\n' "\$@" | curl -s -m 110 --data-binary @- http://127.0.0.1:$port/ || { echo 'the page does not answer'; exit 1; }
P
chmod +x "$d/page"
"$d/page" look
echo "the player's folder: $d    its command: $d/page    its paper: $yard/tools/hands/PAPER.md"
