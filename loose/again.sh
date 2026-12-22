cd ~/wt/door; w=$1; shift
for m in "$@"; do read -r g z c d <<< "$m"; $LEAD/bin/far -w $w node ~/tools/play.mjs $g $z 8830 $c $d > /tmp/again-$g-$z.said 2>&1; echo "$g $z: $(tr -d '\n' < /tmp/again-$g-$z.said | tr -s ' ' | grep -o '"moves".*' | cut -c1-420)"; done
