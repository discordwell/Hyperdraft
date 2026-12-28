#!/bin/bash
# older.sh DIR OLDTREE : runs begun in an older build go on in this one. From yard/ of the new tree.
# DIR keeps the runs. OLDTREE is a checkout of the older commit with its packages in (git worktree add, pnpm install); where DIR has runs already, leave it out.
set -eu
dir=$(realpath -m "$1") new=$PWD work=$(mktemp -d)
if [ $# -gt 1 ]; then
  cp games/pelagic/tools/older.ts games/pelagic/tools/bundle.mjs "$2/yard/"
  mkdir -p "$2/yard/games/pelagic/tools"
  mv "$2/yard/older.ts" "$2/yard/bundle.mjs" "$2/yard/games/pelagic/tools/"
  (cd "$2/yard" && node games/pelagic/tools/bundle.mjs games/pelagic/tools/older.ts "$work/made/older.mjs")
  for part in "hard 1,2,3" "regular 4,5,6" "hard 7,8,9"; do
    set -- $part
    nice -n 5 node --max-old-space-size=2500 "$work/made/older.mjs" make --out "$dir" --difficulty "$1" --seeds "$2" &
  done
  wait
fi
cd "$new"
node games/pelagic/tools/bundle.mjs games/pelagic/tools/older.ts "$work/open/older.mjs"
for i in 0 1 2; do nice -n 5 node --max-old-space-size=2500 "$work/open/older.mjs" open --dir "$dir" --part $i/3 & done
wait
