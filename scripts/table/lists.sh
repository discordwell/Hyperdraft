#!/bin/bash
# lists.sh ARGUMENTS...   lists.py in a copy of this tree with the rules compiled: four times as many matches, and nothing of it is left here.
set -eu
top=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd) at=$(mktemp -d); trap 'cd /; rm -rf "$at"' EXIT
python "$top/scripts/table/lead/cores.py" "$at/compiled" > "$at/said" || { cat "$at/said"; exit 1; }
for part in src scripts data; do [ ! -d "$top/$part" ] || cp -r "$top/$part" "$at/"; done
cp -r "$at/compiled/." "$at/"; cd "$at"
python scripts/table/lists.py "$@"
