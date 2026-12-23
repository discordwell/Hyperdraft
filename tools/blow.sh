#!/bin/sh
# blow.sh OUT "beam wake shellback" "60 200 320 440 600" [extra js, e.g. 'size=1, block=30, energy=1, played=6, state="a2-2_pier-T1"']: strips of plays by the frozen clock (blow-strip.js). PORT picks the driver.
c=$(printf '"%s",' $2); t=$(echo ${3:-60 200 320 440 600} | tr ' ' ',')
{ echo "const cards=[$c], times=[$t], out=\"$1\"${4:+, $4};"; [ -n "$4" ] && case "$4" in *state=*) ;; *) echo 'var state;';; esac || echo 'var state;'; for v in energy block played size; do case "$4" in *$v=*) ;; *) echo "var $v;";; esac; done; cat $(dirname $0)/blow-strip.js; } | $(dirname $0)/run.sh main
