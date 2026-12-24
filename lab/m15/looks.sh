#!/bin/bash
# looks.sh tag "scene size how" ...   several looks one after another, in one place
cd ~/lab/m15; mkdir -p out; tag=$1; shift
for l in "$@"; do set -- $l; timeout 150 node look.mjs $1 $2 $tag ${3:-film} 2>&1 | tail -6; done
