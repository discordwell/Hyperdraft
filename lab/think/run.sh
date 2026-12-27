cd ~/wt/door; tag="$*"; for p in 1 2 3; do ~/venv/bin/python ~/lab/think/duel.py $p "$@" 2>&1 | tail -n 1 > /tmp/think.$$.$p & done; wait
cat /tmp/think.$$.* | awk -v t="$tag" '{w+=$1;n+=$2;s=$4;c=$6} END {p=w/n; printf "%s: %.0f of %d = %.2f +-%.2f (%s a turn, changed %s)\n",t,w,n,p,1.96*sqrt(p*(1-p)/n),s,c}'
