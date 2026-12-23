cd ~/wt/mend2-hearthstone; for g in "$@"; do echo "== $g"; $LEAD/bin/far -w 3 -s ~/lab/hs-polish node ~/lab/hs-polish/flutter.mjs 8391 26 $g 2>&1 | tail -30; done
