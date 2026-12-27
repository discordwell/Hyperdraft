cd ~/wt/door; w=$1; shift
for d in "$@"; do timeout 230 $LEAD/bin/far -w $w -s ~/lab/strike bash -c "WHY=1 node ~/lab/strike/play.mjs minecraft desk 8830 24 $d" 2>&1 | grep -v MEMORY | grep "WHY\|strike\|wrong\|could not" | cut -c1-900 | sed "s/^/seed $d: /" & done; wait
