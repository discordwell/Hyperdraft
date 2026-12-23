Q=$(mktemp /tmp/far-play-XXXX); printf '%s\n' "a desk" "b phone" "c desk 5" "d desk" "e phone" > "$Q"
next() { ( flock 9; head -n 1 "$Q"; sed -i 1d "$Q" ) 9> "$Q.lock"; }
one() { while m=$(next); [ -n "$m" ]; do read -r g z c d <<< "$m"; echo "$1 $g $z ${c:-60}"; sleep 0.$1; done; }
for w in 1 2 3; do one $w & done; wait; rm -f "$Q" "$Q.lock"
