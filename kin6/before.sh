#!/bin/bash
# the same tree with Kindling as it was before today's second look, served beside the present one, a match at a time by turns
B=$HOME/wt/kin6-before; N=$HOME/wt/mend2-kindling
if [ ! -d "$B" ]; then
  mkdir -p "$B"; rsync -a --exclude shots --exclude node_modules --exclude /storage --exclude .git "$N/" "$B/"
  ln -s "$HOME/Hyperdraft/frontend/node_modules" "$B/frontend/node_modules"
  mv "$B/frontend/src/table/games/kindling" "$B/kindling-now"; cp -r /tmp/kin6/before/* "$B/"
fi
(cd "$B/frontend" && npx vite build 2>&1 | grep -E "error|built")
(cd "$N/frontend" && npx vite build 2>&1 | grep -E "error|built")
bash ~/tools/smooth/up.sh kin6-before 8398; bash ~/tools/smooth/up.sh mend2-kindling 8399
