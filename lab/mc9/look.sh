#!/bin/bash
# look.sh "<args>"...: there.sh on the rented machine; pictures come back to ~/lab/mc9/out
cd ~/wt/mend2-minecraft && $LEAD/bin/far -s ~/lab/mc8 -s ~/lab/mc9 -b ~/lab/mc9/out bash ~/lab/mc9/there.sh "$@"
