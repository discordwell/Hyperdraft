#!/bin/sh
# Writes one of YARD's finals folders (art-runs/yard-noir/final/<folder>, in
# Git LFS) into the current checkout from <ref>, as real pictures, for the
# container's bind mount (docker-compose.prod.yml). Run from the repository
# root; `make seed-yard-art` streams it to the production host.
#
#   sh scripts/roguelike/seed-yard-art.sh <ref> <folder>
#
# Touches only that folder: HEAD and the index stay as they are, and every
# file is rewritten through the LFS smudge filter whatever is on disk now
# (a pointer left by an earlier checkout included), so running it again is
# safe. Fails while any file is still a pointer.
set -eu

ref="$1"
dir="art-runs/yard-noir/final/$2"

command -v git-lfs >/dev/null || { echo "install git-lfs first (apt-get install -y git-lfs)" >&2; exit 1; }
git fetch --quiet origin
git lfs fetch origin "$ref" --include="$dir/**"
[ -n "$(git ls-tree -r --name-only "$ref" -- "$dir")" ] || { echo "$dir is not in $ref" >&2; exit 1; }

mkdir -p "$dir"
git ls-tree -r --name-only "$ref" -- "$dir" | while IFS= read -r f; do
  if [ "$(git check-attr filter -- "$f" | sed 's/.*: //')" = lfs ]; then
    git show "$ref:$f" | git lfs smudge -- "$f" > "$f.seed"
  else
    git show "$ref:$f" > "$f.seed"
  fi
  mv "$f.seed" "$f"
done

if grep -rlq '^version https://git-lfs' "$dir"; then
  echo "LFS pointers left in $dir" >&2
  exit 1
fi
echo "$(ls "$dir" | wc -l | tr -d ' ') files in $dir from $ref"
