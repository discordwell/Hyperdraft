for m in mtg hearthstone pokemon yugioh scp cats clankers minecraft depths finance; do echo $m; done | xargs -P 5 -I{} timeout 500 python /tmp/look2/long.py {} 4 2>&1 | grep pauses
