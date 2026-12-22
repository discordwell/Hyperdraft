. ~/venv/bin/activate; cd ~/scp-lab; out=$1; shift; base=$1; shift; : > $out
for v in "$@"; do $LEAD/bin/slot python proto.py grid "$base" "$v" >> $out 2>&1 & done; wait
