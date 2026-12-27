#!/bin/bash
# waits until this worktree is served on machine 4, then films the other three games
S="ssh -F $HOME/.ssh/$WORKERS worker4"
until $S "curl -sfm3 -o /dev/null http://127.0.0.1:9313/api/table/games" 2>/dev/null; do sleep 15; done
W=4 ~/lab/ends13/film.sh "yugioh-2-won1 desk" "yugioh-4-lost1 desk" "yugioh-3-won1 phone" "finance-2-won0 desk" "finance-3-lost1 desk" "finance-4-lost0 phone" "finance-12-won1 desk" "finance-11-gave0 desk" "clankers-2-lost1 desk" "yugioh-1-gave0 phone" 2>&1 | tail -80
