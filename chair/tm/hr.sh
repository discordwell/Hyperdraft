cd ~/wt/chair
for g in scp yugioh minecraft kindling mtg pokemon; do echo $g; done | xargs -P 2 -I{} sh -c 'python scripts/yardstick.py {} hard regular --seconds 170 --cores 2 > /tmp/chair/tm/hr-{}.txt 2>&1'
grep -h "against\|  hard beats\|begins wins\|a whole turn" /tmp/chair/tm/hr-*.txt
