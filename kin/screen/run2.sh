cd /tmp/kin/screen
hard="bookdrop cackle cogbubble fenking glasswater hush leaffall mossling munch oldruin redeye windup mirewyrm skyfork threesister twinbough eightlet webmother nightreader furnace grandroot clockwright carrion fenwarden rustguard flitter ringmistress finale"
args=""; for h in $hard; do args="$args $(grep "^$h=" kin.args)"; done
OMP_NUM_THREADS=5 nice ~/tools/art/bin/python cut.py birefnet-general-lite alpha/birefnet-general-lite $args $(cat kin.args) &
OMP_NUM_THREADS=2 nice ~/tools/art/bin/python cut.py isnet-anime alpha/isnet-anime $(cat kin.args)
OMP_NUM_THREADS=3 nice ~/tools/art/bin/python cut.py isnet-general-use alpha/isnet-general-use $args
wait
