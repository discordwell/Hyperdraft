#!/bin/bash
# rules.sh COMMIT   the rules, bots and texts of a commit, compiled, in a folder of their own; says its path, for SCHOOL_RULES. Two to three minutes.
#   export SCHOOL_RULES=$(scripts/school/rules.sh origin/cards/main | tail -1)
set -e
here=$(git -C "$(dirname "$0")" rev-parse --show-toplevel); cd "$here"; git fetch -q origin || true
c=$(git rev-parse "$1^{commit}"); rules=${SCHOOL_BUILT:-$HOME/hands/serve}/${c:0:10}-rules
if [ ! -f "$rules/ready" ]; then
  tree=$(mktemp -d)/tree; GIT_LFS_SKIP_SMUDGE=1 git worktree add -q --detach "$tree" "$c"; mkdir -p "$rules"
  (cd "$tree" && python scripts/table/lead/cores.py "$rules/compiled" > "$rules/build.log" 2>&1)
  for p in src scripts docs data prompts; do [ -d "$tree/$p" ] && cp -r "$tree/$p" "$rules/"; done
  cp -r "$rules/compiled/." "$rules/"; git worktree remove --force "$tree"; touch "$rules/ready"
fi
echo "$rules"
