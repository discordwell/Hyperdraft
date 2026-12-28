#!/bin/bash
# far.sh MACHINE NAME SIZE GAME: a seat as seat.sh opens it, but its browser runs on MACHINE (a name ssh knows), for when this one is full.
# The player works here all the same: HANDS/NAME/page is the command. After every order the new pictures and all the page kept are brought here, so nothing lies on MACHINE alone.
# far.sh MACHINE NAME: a seat whose machine has gone, or is to go, stands up again on MACHINE, where its run stood.
# In the environment: HANDS, SEED, KEPT as with seat.sh; TREE: a tree of this repository on MACHINE with `pnpm install` done in yard/ (Hyperdraft, from its home).
set -eu -o pipefail
[ $# -eq 2 ] || [ $# -eq 4 ] || { sed -n '2,5s/^# //p' "$0"; exit 1; }
m=$1 name=$2 d=${HANDS:-$HOME/hands}/$2
S="ssh -n -o BatchMode=yes -o ConnectTimeout=10 -o ControlMaster=auto -o ControlPath=${TMPDIR:-/tmp}/hands-%C -o ControlPersist=15m"
copy() { rsync -a -e "${S/ -n/}" "$@"; }
home=$($S "$m" 'mkdir -p hands; pwd') far="$home/hands/$name"
if [ $# -eq 4 ]; then
  [ -e "$d" ] && { echo "$d is there already: a player of its own takes a name of its own"; exit 1; }
  mkdir -p "$d/pictures" "$d.lead/kept"
  save=
  [ -n "${KEPT:-}" ] && { save="$far.kept.json"; copy "$KEPT" "$m:$save"; }
  $S "$m" "cd '${TREE:-Hyperdraft}/yard' && HANDS='$home/hands' SEED='${SEED:-0}' KEPT='$save' bash tools/hands/seat.sh '$name' '$3' '$4'" > "$d.lead/far.log"
  copy "$m:$far/page" "$d.lead/page.far"
else
  [ -s "$d.lead/page.far" ] || { echo "no far seat called $name"; exit 1; }
  $S "$m" "mkdir -p '$far'"
  copy "$d.lead" "$m:hands/"; copy "$d/pictures" "$m:hands/$name/"; copy "$d.lead/page.far" "$m:$far/page"
fi
# A new file and not the old one written over: the player may be calling it.
cat > "$d/page.new" <<P
#!/bin/bash
# page "ORDER" "ORDER": orders for the page, each in quotes; answers with a picture of it
was=0; said=\$($S $m "'$far/page' \$(printf '%q ' "\$@")" 2>&1) || was=\$?
rsync -a -e '${S/ -n/}' '$m:$far/pictures/' '$d/pictures/'; rsync -a -e '${S/ -n/}' '$m:$far.lead/' '$d.lead/'
printf '%s\n' "\$said" | sed 's#$far/#$d/#g'
exit \$was
P
chmod +x "$d/page.new"; mv "$d/page.new" "$d/page"
"$d/page" look
echo "the player's folder: $d    its command: $d/page    its paper: $(cd "$(dirname "$0")" && pwd)/PAPER.md"
