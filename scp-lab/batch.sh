# batch.sh out base v1 v2 ...   all in one slot, one after another
. ~/venv/bin/activate; cd ~/scp-lab; out=$1; base=$2; shift 2
$LEAD/bin/slot python proto.py grid "$base" "$@" > $out 2>&1
