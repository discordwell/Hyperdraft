#!/bin/bash
# The few letters the title is written in, cut out of its typefaces. Their licence keeps the name Averia for the whole faces, so the cuts have none and go by one of ours (theme.ts). They stand in the page itself, so its words are there with its first picture (first.tsx). Run it again when the title's words change (words.ts). Wants uv.
cd "$(dirname "$0")" || exit 1
cut() { uv tool run --quiet --from 'fonttools[woff]' pyftsubset "../fonts/averia-$1-normal.woff2" --text="$3" --flavor=woff2 --layout-features='kern,liga' --name-IDs='0,13,14' --output-file="$2.woff2"; ls -l "$2.woff2"; }
cut serif-libre-latin-700 bold 'HOLD FAST Hard Regular The wiki Continue'
cut serif-libre-latin-400 plain 'You are a living freight ship, bringing containers to Viviston, a city under siege. One of its lights goes out each day. New run. On Hard, ships strike at full strength; on Regular, for less.'
cut sans-libre-latin-400 small 'We record your runs without your name, to balance the game. You can turn this off in Settings.'
