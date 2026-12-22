cd ~/wt/chair
for m in make05 make12; do echo $m; done | xargs -P 2 -I{} sh -c 'python scripts/yardstick.py depths /tmp/chair/dp/new.py:{} hard --seconds 150 --cores 2 --json /tmp/chair/dp/{}.json > /tmp/chair/dp/{}.txt 2>&1'
head -20 /tmp/chair/dp/make05.txt; head -20 /tmp/chair/dp/make12.txt
