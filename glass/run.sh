cd ~/pictures/assets/card_art/beyond/kamigawa
i=0; for f in "$@"; do ( ~/tools/art/bin/python -I /tmp/glass/glass.py /tmp/glass/p$i.png $f 2>/dev/null ) & i=$((i+1)); [ $((i%4)) = 0 ] && wait; done; wait
