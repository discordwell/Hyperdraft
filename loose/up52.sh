export PATH=$LEAD/bin:~/bin:$PATH
until grep -qE '[0-9]+ passed|[0-9]+ failed|error' /tmp/b52-hosted.txt; do sleep 5; done; sleep 3
if grep -qE '[0-9]+ failed|[0-9]+ error' /tmp/b52-hosted.txt; then echo "compiled tests are red"; tail -5 /tmp/b52-hosted.txt | cut -c1-300; exit 1; fi
grep -q 'threw:\|"broke": true' /tmp/b52-play*.txt && { echo "a match threw or broke"; exit 1; }
pkill -f "bin/then-up 52"; sleep 1
sum() { grep -oE '[0-9]+ passed' "$1" | grep -oE '[0-9]+' | paste -sd+ | bc; }
page=$(sed 's/\x1b\[[0-9;]*m//g' /tmp/b52-client.txt | grep -a 'Tests ' | grep -oE '[0-9]+ passed' | grep -oE '[0-9]+')
played=$(cat /tmp/b52-play*.txt | grep -c '"moves"')
put-up 52 "$(sum /tmp/b52-tests.txt) server and $page page tests pass, $(sum /tmp/b52-hosted.txt) as the site compiles them; $played matches played through in the browser, and in all twelve games one press led from the door to the first hand" > /tmp/putup52.txt 2>&1
tail -6 /tmp/putup52.txt | cut -c1-250
