#!/bin/bash
# cr.sh NAME LOG SCRIPT ARGS...   a lab script (or a path inside the copy) in the compiled copy cc/NAME on worker 3; output to LOG here, ~/lab/strong-hearthstone/out back
n=$1 log=$2; shift 2; H=worker3; L=$HOME/lab/strong-hearthstone; T=$L/cc/$n; S="ssh -F $HOME/.ssh/$WORKERS"
rsync -a --exclude cc --exclude out --exclude __pycache__ -e "$S" $L/ $H:$L/
$S $H "mkdir -p $L/out; . ~/venv/bin/activate; cd $T; $(for v in SAME KINDS DEALS JUDGE; do [ -n "${!v}" ] && printf 'export %s=%q; ' $v "${!v}"; done) nice -n 10 $(printf '%q ' "$@")" > $L/$log 2>&1
rsync -a -e "$S" $H:$L/out/ $L/out/
