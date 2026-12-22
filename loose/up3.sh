cd ~/wt/hearthstone
$LEAD/bin/far -w 3 bash -c "cd frontend && npx vite build 2>&1 | tail -1"
$LEAD/bin/far -w 3 -s ~/lab/hs -k python ~/lab/hs/scenes.py 8213 | tail -1
sleep 12
mkdir -p /tmp/fallfilm; cd ~/wt/hearthstone
$LEAD/bin/far -w 3 -s ~/lab/hs -b ~/lab/hs/fall/seen node ~/lab/hs/fall/film.mjs 8213 desk 10 > /tmp/fallfilm/desk.txt 2>&1
tail -5 /tmp/fallfilm/desk.txt | cut -c1-400; find ~/wt/hearthstone/shots -name 'fall10-desk*' -mmin -5 | wc -l
