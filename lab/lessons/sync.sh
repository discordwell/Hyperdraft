#!/bin/bash
# sync.sh   Joins cards/main into the worktree with my own tracked changes kept on top (as a patch, laid aside and put back)
set -e
cd ~/wt/evening-frame; git diff > ~/lab/lessons/sync.patch; files=$(git diff --name-only)
[ -z "$files" ] || git checkout -q -- $files
git fetch -q origin; GIT_LFS_SKIP_SMUDGE=1 git merge -q --no-edit origin/cards/main
[ -z "$files" ] || { git apply --3way ~/lab/lessons/sync.patch; git reset -q -- $files; }
git status --short; git log --oneline -1
