#!/bin/bash
# shoot.sh: script on stdin; builds ~/w/cards on w2 (BUILD=1), opens the driver there on 47885/47886, runs the script, fetches the pictures to ~/moth-notes/cards-shots.
case "$YARD$PWD" in */w/cards*|*cards-build*|*moth-notes*) cat ~/moth-tools/NOTICE.cards 2>/dev/null >&2;; esac # a word from the lead, until it is read
S=$(cat); mkdir -p /tmp/st; printf '%s' "$S" > /tmp/st/script.js; rsync -a -e "ssh -F $HOME/.ssh/workers.conf" /tmp/st/ worker-w2:st/
FAR_QUIET=1 ~/moth-tools/far.sh w2 cards "mkdir -p ~/shots-cards; ${BUILD:+pnpm client:build --game mothlight > ~/build.log 2>&1 || tail -20 ~/build.log;} YARD=\$YARD STATES=\$HOME/st SHOTS=\$HOME/shots-cards ~/moth-tools/up.sh 47885 \$YARD/packages/shell/dist/mothlight 47886 >/dev/null; PORT=47885 STATES=\$HOME/st ~/moth-tools/run.sh main < ~/st/script.js; pkill -f 'moth-tools/server[.]mjs 47885'; true"
~/moth-tools/fetch.sh w2 shots-cards/ ~/moth-notes/cards-shots/
