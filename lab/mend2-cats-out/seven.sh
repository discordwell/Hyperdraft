cd ~/lab/mend2-cats-out
for i in 1; do curl -sf --retry 30 --retry-connrefused --retry-delay 1 -o /dev/null http://127.0.0.1:8151/api/table/games; done
id=$(node just.mjs 8151 7 | tail -1 | cut -d' ' -f1); echo "seven: $id"
for s in phone desk; do node hands.mjs $s 8151 crowd e3870aef7755487f $id; done
