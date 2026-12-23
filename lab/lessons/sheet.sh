#!/bin/bash
# sheet.sh out height prefix name...
o=$1; h=$2; p=$3; shift 3; a=(); for n in "$@"; do a+=("$p$n.png"); done
convert "${a[@]}" -resize "x$h" -bordercolor white -border 4 +append "$o"
