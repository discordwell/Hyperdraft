#!/bin/bash
# lay.sh [worktree]   Lays the files our client reaches of the trunk's wiki frame into a worktree, WITHOUT committing them.
W=${1:-~/wt/wiki-frame}; cd ~/lab/wiki-frame || exit 1
rm -rf /tmp/wiki-frame-trunk; mkdir -p /tmp/wiki-frame-trunk
git -C "$W" fetch -q origin yard-trunk; git -C "$W" archive origin/yard-trunk yard/packages/shell/src yard/packages/wiki/src | tar x -C /tmp/wiki-frame-trunk
node files.mjs /tmp/wiki-frame-trunk/yard/packages/shell/src/wiki/frame/Root.tsx | while read -r f; do mkdir -p "$W/$(dirname "$f")"; if git -C "$W" cat-file -e "HEAD:$f" 2> /dev/null; then git -C "$W" show "HEAD:$f" > "$W/$f"; echo "ours: $f"; else cp "/tmp/wiki-frame-trunk/$f" "$W/$f"; echo "$f"; fi; done
git -C "$W" rev-parse origin/yard-trunk
