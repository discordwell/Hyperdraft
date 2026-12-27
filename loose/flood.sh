b=http://127.0.0.1:8262
t(){ curl -s -o /dev/null -w "$1 %{http_code} %{time_total}s\n" "${@:2}"; }
t "table before" $b/api/table/games
r=$RANDOM
seq 300 | xargs -P 300 -I{} curl -s -o /dev/null -w '%{http_code}\n' "$b/api/pic/mtg/art/No%20Card%20$r%20{}" > /tmp/codes &
sleep 1.5
t "table during" $b/api/table/games
t "new match during" -X POST -H 'content-type: application/json' -d '{"game":"kindling"}' $b/api/table
wait; sort /tmp/codes | uniq -c
for p in 'mtg/art/..%2f..%2f..%2fetc%2fpasswd' 'cube/art/00000000-0000-0000-0000-000000000000' 'mtg/token-face/x%22%20or%20t:land' 'ygo/..%2f..%2fsecret'; do t "$p" "$b/api/pic/$p"; done
t "real" "$b/api/pic/mtg/art/Shock?w=-5"
pkill -f 'port 8262'
