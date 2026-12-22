# films.sh <size> <games...>: on the far machine
size=$1; shift
printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'timeout 400 node /tmp/pace/film.mjs 8101 '$size' {}-'$size' "$(cat /tmp/pace/film/{}.json)"; python /tmp/pace/sheet.py /tmp/pace/film/{}-'$size' '"$([ $size = phone ] && echo '8 216 16 2' || echo '3 640 12 2')"
