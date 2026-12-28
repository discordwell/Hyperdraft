#!/bin/bash
# "Once more" in the three games of which a losing position is known, at the three sizes; one browser at a time
S=~/lab/shared-look
W=~/lab/h-pokemon/w21
mkdir -p "$W/loses"
[ -e "$W/matches" ] || ln -s /tmp/hd-table-8420 "$W/matches"
cd "$W" || exit 1
for id in 3bb9e0b160514fa1 58a751f047a64727 ab49ec4b3d4d4a40 f58dabc11cef4a34 e2a1cc7d1b114ae8 cb3f61f01c8b4fdd 3c82c39d19a64742; do
  for e in json steps; do cp -n "$S/matches/$id.$e" "/tmp/hd-table-8420/$id.$e"; done
done
export PLAYWRIGHT_FROM=~/tools BASE=http://127.0.0.1:8420
for g in ${1:-yugioh cats finance}; do for z in desk phone side; do
  FROM=$S/found/$g.jsonl env -u DISPLAY timeout 280 node "$S/moves.mjs" "$g" "$z" loses loses
done; done
