#!/bin/sh
# The check's hand play of the text game (check.md): one `pnpm play:session` verb, its output cut to what a turn is
# decided on (health, foes and intents, the course, the hand) and what happened (hits, health, the fight's end).
# From yard/: sh notes/delve-balance/check/play.sh act|show|forecast DIR "commands"
v=$1; d=$2; shift 2
node packages/players/bin/session.ts "$v" --dir "$d" --brief "$@" 2>&1 | awk '/^Actions:/{a=1; n=0} a{n++; if(n<=1) print; next} {print}' \
  | grep -v "^  Tiers, low to high\|^  To lay several cards\|^(Brief:\|^  The foes behind\|^  Foes, front first\|You draw\|shuffled into\|^Draw pile\|^Actions:\|^Note: \|^Hand (each\|fires\.$\|stands on block\|rings: \|^  > Turn \|^  > Something stirs" \
  | sed -E 's/^  ([A-Z][^#]+ #[0-9]+): Width.*/  \1/'
