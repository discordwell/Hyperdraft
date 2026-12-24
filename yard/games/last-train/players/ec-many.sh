#!/bin/bash
while IFS= read -r l; do [ -z "$l" ] && continue; pre=""; case "$l" in RULE*) pre="EC_RULE=1 "; l=${l#RULE};; esac; eval "${pre}node games/last-train/players/ec.ts --threads 5 $l --out -" < /dev/null; done < games/last-train/players/$1
