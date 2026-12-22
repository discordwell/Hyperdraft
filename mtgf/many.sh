#!/bin/bash
# many.sh lanes jobs.txt: each line is "name command"; output in /tmp/mtgf/out/name.out
mkdir -p /tmp/mtgf/out
grep -v '^$' "$2" | xargs -P "$1" -d '\n' -I{} bash -c 'l="$0"; n=${l%% *}; eval "${l#* }" > /tmp/mtgf/out/$n.out 2>&1' {}
