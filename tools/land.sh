#!/bin/bash
# land.sh "trunk merge message": pushes ~/w/foes' HEAD to mothlight/main and moth/next, and merges it into yard-trunk. The checks' results are read before this.
export GIT_CONFIG_COUNT=2 GIT_CONFIG_KEY_0=gc.auto GIT_CONFIG_VALUE_0=0 GIT_CONFIG_KEY_1=maintenance.auto GIT_CONFIG_VALUE_1=false
cd ~/w/foes || exit 1; [ -z "$(git status --porcelain --untracked-files=no)" ] || echo "note: edits not committed stay out"
S=$(git rev-parse "${AT:-HEAD}"); git merge-base --is-ancestor 47b068b97 $S || { echo "not a descendant"; exit 1; }
cd ~/Hyperdraft && git merge --ff-only $S 2>&1 | grep -vi pack | tail -1; git push origin $S:refs/heads/mothlight/main $S:refs/heads/moth/next 2>&1 | grep -vi pack | tail -2
for i in 1 2 3; do git fetch -q origin yard-trunk 2>&1 | grep -vi pack; T=$(git merge-tree --write-tree $S origin/yard-trunk | head -1); M=$(git commit-tree $T -p origin/yard-trunk -p $S -m "Merge mothlight/main: $1"); O=$(git push origin $M:refs/heads/yard-trunk 2>&1 | grep -vi pack | tail -1); echo "$O"; case "$O" in *rejected*|*error*|*failed*) ;; *yard-trunk*) break;; esac; done; echo "$S"
