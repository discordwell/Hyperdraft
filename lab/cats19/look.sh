#!/bin/bash
# look.sh <name> "<sizes>" "<steps>": this worktree and the lab to machine 1, one look there in the session's place (begun when there is none), its pictures back. Env that travels: DPR SLOW LINE CALM KEPT BASE. RUN='...' runs that instead of look.mjs
L=~/lab/cats19; cd ~/wt/cats; H=worker1; S="ssh -F $HOME/.ssh/$WORKERS"
$LEAD/bin/far -w 1 true > /dev/null 2>&1; rsync -a -e "$S" --exclude shots --exclude done --exclude jobs --exclude session.on $L/ $H:$L/; mkdir -p $L/jobs
n=$(date +%H%M%S)-$1; { for v in DPR SLOW LINE CALM KEPT BASE; do [ -n "${!v}" ] && printf 'export %s=%q\n' $v "${!v}"; done; echo "cd $L"; if [ -n "$RUN" ]; then echo "$RUN"; else printf 'node look.mjs %q %q %q\n' "$@"; fi; } > /tmp/$n.job
$S $H "mkdir -p $L/jobs $L/done $L/shots"; scp -q -F $WORKERS /tmp/$n.job $H:$L/jobs/; rm /tmp/$n.job
$S $H "pgrep -f '[l]ab/cats19/session.sh' > /dev/null || (cd $L; . ~/venv/bin/activate; setsid nohup ~/bin/heavy bash $L/session.sh > $L/session.log 2>&1 < /dev/null &)"
$S $H "for i in \$(seq ${WAIT:-540}); do [ -e $L/done/$n.log ] && { cat $L/done/$n.log; exit 0; }; sleep 1; done; echo 'still in line'; exit 1"
rsync -a -e "$S" --include="$1-*" --include="*-film/" --include="*-film/**" --exclude="*" $H:$L/shots/ $L/shots/ 2>/dev/null
ls -d $L/shots/$1-* 2> /dev/null | tail -40
