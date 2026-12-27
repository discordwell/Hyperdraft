#!/bin/bash
# types.sh   The client's type check with a memory: a minute at first, seconds afterwards. Before it, whether two files are one name on a Mac (frontend/names.mjs).
top=$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd) kept=${HANDS:-$HOME/hands}/types; mkdir -p "$kept"
cd "$top/frontend" && node names.mjs && npx tsc --noEmit -p . --incremental --tsBuildInfoFile "$kept/$(basename "$top").tsbuildinfo"
