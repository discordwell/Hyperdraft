#!/bin/bash
# land.sh <worker> <message>: takes the live tree of one game as it is this second, checks THAT snapshot on a worker (check.sh), and only if types, build and
# the browser's run are clean makes it the head of the branch and pushes. The working tree is never touched, whoever is writing in it. A half-made edit: run it
# again a minute later. Made on 2026-12-22, after three commits of a tree with many hands in it had not compiled.
#   GAME      the folder under yard/games            BRANCH   the branch you stand on, and the only one that is moved
#   PRIVATE   a pattern (grep -E) of what must never be published: machine names, private paths, addresses. Keep it outside the repository.
#   HOLD      paths of the game that stay as they are in HEAD, e.g. "client/fight test/stage.test.ts": somebody has not looked at them yet
#   CHECK     what checks a commit: CHECK <worker> <sha>; check.sh beside this file unless you say otherwise
here=$(cd "$(dirname "$0")" && pwd); cd "$(git rev-parse --show-toplevel)" || exit 1; w=$1; msg=$2
[ -n "$msg" ] && [ -n "$GAME" ] && [ -n "$BRANCH" ] && [ -n "$PRIVATE" ] || { sed -n 2,8p "$here/land.sh"; exit 2; }
[ "$(git symbolic-ref --short HEAD)" = "$BRANCH" ] || { echo "you do not stand on $BRANCH"; exit 2; }
head=$(git rev-parse HEAD); index=$(mktemp -u /tmp/land.XXXX); trap 'rm -f "$index"' EXIT; export GIT_INDEX_FILE=$index
git read-tree "$head" && git add "yard/games/$GAME" || exit 1
for f in $HOLD; do git reset -q "$head" -- "yard/games/$GAME/$f" || exit 1; done
if git diff --cached "$head" | grep '^+' | grep -niE "$PRIVATE"; then echo "PRIVATE WORDS: not landed"; exit 1; fi
tree=$(git write-tree); c=$(git commit-tree "$tree" -p "$head" -m "$msg"); unset GIT_INDEX_FILE
out=$("${CHECK:-$here/check.sh}" "$w" "$c" 2>&1); echo "$out" | tail -30
echo "$out" | grep -qE '[0-9]+ failed' && echo "RED TESTS (advice, it lands all the same; name them to their builder)"
if echo "$out" | grep -qE "cannot be drawn|still: MISSING|page error|$GAME/(client|ship|ship-painted|fight|rules|content|wiki|story)/[^ ]*: error TS|NOT PLAYABLE" || ! echo "$out" | grep -q '^playable:' || ! echo "$out" | grep -q passed || ! echo "$out" | grep -q 'wiki faults \[\]' || ! echo "$out" | grep -q 'still: there'; then echo "NOT LANDED ($c)"; exit 1; fi
[ "$(git rev-parse HEAD)" = "$head" ] || { echo "HEAD moved: not landed"; exit 1; }
# Only the game's folder is reset in the index: read-tree on the real one drops the flags of a sparse checkout.
git update-ref "refs/heads/$BRANCH" "$c" "$head" && git reset -q HEAD -- "yard/games/$GAME" && git push -q origin "$BRANCH" && echo "LANDED AND PUSHED $c $(date -u +%H:%M)"
