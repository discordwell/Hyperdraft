cd ~/wt/chair
for g in pokemon mtg yugioh scp draft kindling finance hearthstone depths clankers minecraft cats; do for v in "hard 45" "hard 45 old" "regular 30"; do echo "$g $v"; done; done | xargs -P 3 -L 1 timeout 100 python /tmp/chair/tm/turns.py
