U=http://127.0.0.1:8438/api/table; M='Mozilla/5.0 (X11) Chrome/140'; J='content-type: application/json'
q(){ curl -s $U/quiet; echo "  <- $1"; }
p(){ curl -s -o /dev/null -w '%{http_code} ' -A "$1" -XPOST -H "$J" -d "$3" http://127.0.0.1:8438/api/$2; }
curl -si $U/quiet; echo
p curl/8 table/zz/move '{}'; q "curl name"; p "Mozilla/5.0 HeadlessChrome/1" table/zz/move '{}'; q "headless"
curl -s -A "$M" "$U/zz" -o /dev/null; curl -s -A "$M" $U/games -o /dev/null; q "browser GETs only"
p "$M" match/create '{}'; q "older boards"
p "$M" table/zz/move junk; q "junk to no match"; sleep 2; q "2 s later"
p "$M" table/zz/concede '{"at":0}'; q "concede of no match"; sleep 2
p "$M" draft/zz/play '{}'; q "draft of no run"
for m in POST PUT DELETE; do curl -s -m3 -X$m $U/quiet -o /dev/null -w "$m %{http_code} "; done; echo
