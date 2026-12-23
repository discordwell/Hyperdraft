#!/bin/sh
# Whether each roguelike's art folder is whole on this machine: the folders the release pins name
# (scripts/roguelike/pinned-art.sh), each with the number of files git holds for it at the ref that deploys. A folder
# is whole when it has at least that many files and none is still a Git LFS pointer. publish.sh runs this on
# the production host before the version that names the folder is live; `make seed-yard-art` is what makes a folder whole.
#
#   sh scripts/roguelike/check-art.sh <root> [<folder> <files>]...
#
# Prints one line a folder, "yard_art <folder>: <n> of <files> files" with what is wrong; exits 1 when any is not whole.
set -eu
root="${1:?usage: check-art.sh <root> [<folder> <files>]...}"
shift
status=0
while [ $# -ge 2 ]; do
  dir="$1"
  want="$2"
  shift 2
  case "$dir" in art-runs/*) ;; *) echo "yard_art ${dir}: not a folder under art-runs/"; status=1; continue ;; esac
  have=$(find "${root}/${dir}" -type f 2>/dev/null | wc -l | tr -d ' ')
  pointers=$(grep -rl '^version https://git-lfs' "${root}/${dir}" 2>/dev/null | wc -l | tr -d ' ')
  if [ ! -d "${root}/${dir}" ]; then
    echo "yard_art ${dir}: missing (0 of ${want} files)"
    status=1
  elif [ "${have}" -lt "${want}" ] || [ "${pointers}" -gt 0 ]; then
    echo "yard_art ${dir}: ${have} of ${want} files, ${pointers} still LFS pointers"
    status=1
  else
    echo "yard_art ${dir}: ${have} of ${want} files"
  fi
done
exit "${status}"
