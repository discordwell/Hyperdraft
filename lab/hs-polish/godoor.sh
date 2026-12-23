#!/bin/bash
# godoor.sh desk|phone   films the first minute from the shelf on machine 3 (server of up.sh); sheets in shots/film-door-hearthstone-<size>/sheets
cd ~/wt/mend2-hearthstone; rm -rf shots/film-door-hearthstone-$1
$LEAD/bin/far -w 3 -s ~/lab/hs-polish bash -c "uptime; node ~/lab/hs-polish/door.mjs hearthstone $1 8391 && ~/venv/bin/python ~/tools/sheet.py shots/film-door-hearthstone-$1 --every 60 --cols 6"
