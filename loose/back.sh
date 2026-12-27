tree() { local c; for c in $(pgrep -P $1); do echo $c; tree $c; done; }
w=$(pgrep -f "sleep 20; while pgrep -f"); [ -n "$w" ] && kill $w
for p in $(pgrep -f "bin/heavy .*far-tests-slide/part4") $(for q in $(pgrep -f vitest); do [ "$(readlink /proc/$q/cwd)" = ~/wt/slide/frontend ] && echo $q; done); do kill $(tree $p) $p 2>/dev/null; done
sleep 2; flock -n ~/.heavy/1 true && mv ~/.heavy/1-of-the-count ~/.heavy/1; ls -la ~/.heavy
for i in 1 2 3; do echo "place $i: $(for p in $(fuser ~/.heavy/$i 2>/dev/null); do ps -o args= -p $p | cut -c1-70; done | tr '\n' '|')"; done
kill -CONT $(pgrep -f "^./lab-b34981537b"); uptime
