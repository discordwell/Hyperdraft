#!/bin/bash
# seat.sh NAME SIZE GAME [BASE]: a browser for one player of a card game, in a tmux session called NAME. README.md says the rest.
# SIZE: 1500x811 (a desk, a mouse) or 844x390f (a phone held sideways, a finger). BASE: a server of ours on this machine (http://127.0.0.1:8400).
# In the environment: HANDS (where the players' folders lie, ~/hands), MATCHES (that server's HYPERDRAFT_TABLE_DIR, ~/hands/matches).
# `node` has to find the `playwright` package from PLAYWRIGHT_FROM (~/tools).
# The player's folder is HANDS/NAME: `page` (its one command) and pictures/. What is for you and not for the player lies in HANDS/NAME.lead.
# `HANDS/NAME/page close` ends it. A seat that has closed opens again by itself at the player's next order, where it was.
set -eu
[ $# -ge 3 ] || { sed -n '2,7s/^# //p' "$0"; exit 1; }
name=$1 size=$2 game=$3 base=${4:-http://127.0.0.1:8400}
here=$(cd "$(dirname "$0")" && pwd); d=${HANDS:-$HOME/hands}/$name; l=$d.lead
[ -e "$d" ] && { echo "$d is there already: a player of its own takes a name of its own"; exit 1; }
mkdir -p "$d/pictures" "$l"
port=$(node -e 'const s = require("node:net").createServer().listen(0, "127.0.0.1", () => { console.log(s.address().port); s.close(); })')
cat > "$l/open.sh" <<O
#!/bin/bash
export PATH='$PATH' MATCHES='${MATCHES:-${HANDS:-$HOME/hands}/matches}'
cd '${PLAYWRIGHT_FROM:-$HOME/tools}' && exec node '$here/seat.mjs' $port '$base' '$game' $size '$d' > '$l/seat.log' 2>&1
O
cat > "$d/page" <<P
#!/bin/bash
# page "ORDER" "ORDER": orders for the page, each in quotes; answers with a picture of it
while [ -e ~/hands/hold ]; do sleep 1; done  # the server is being started anew
if ! tmux has-session -t '=$name' 2>/dev/null; then
  [ "\${1:-}" = close ] && exit 0
  : > '$l/seat.log'; tmux new-session -d -s '$name' "bash '$l/open.sh'"
  for i in \$(seq 90); do grep -q 'open on' '$l/seat.log' && break; sleep 1; done
fi
printf '%s\n' "\$@" >> '$l/orders.log'
printf '%s\n' "\$@" | curl -s -m 115 --data-binary @- http://127.0.0.1:$port/ || { echo 'the page does not answer'; exit 1; }
P
chmod +x "$d/page"
"$d/page" look
echo "the player's folder: $d    its command: $d/page    its paper: $here/PAPER.md"
