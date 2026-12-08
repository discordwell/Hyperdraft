#!/bin/sh
# The art folders the shelf's release pins name at <ref> (yard/games/<id>/release.json "art"), one a line: what
# `make seed-yard-art` seeds on the host and deploy.sh checks. A pin with no art names none.
#
#   scripts/roguelike/pinned-art.sh <ref>
set -eu
REF="${1:?usage: pinned-art.sh <ref>}"
git ls-tree -r --name-only "${REF}" -- yard/games | grep -E '^yard/games/[a-z0-9][a-z0-9-]*/release\.json$' | while read -r pin; do
  git show "${REF}:${pin}" | node -e 'const a = JSON.parse(require("fs").readFileSync(0, "utf8")).art; if (typeof a === "string" && /^art-runs\/[A-Za-z0-9_][A-Za-z0-9_.\/-]*$/.test(a) && !a.split("/").includes("..")) console.log(a)'
done | sort -u
