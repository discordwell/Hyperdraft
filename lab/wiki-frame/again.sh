#!/bin/bash
# again.sh   my server on the worker anew, with the files as they are now
cd ~/wt/wiki-frame; $LEAD/bin/far pkill -f '[p]ort 8790'; $LEAD/bin/far -k serve 8790 2>&1 | tail -1
