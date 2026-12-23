#!/bin/bash
# heat.sh OUT.png file...: how much each place of a picture changed over the files (max less min, three times as strong), beside the first of them.
O=$1; shift; T=$(mktemp -d); convert "$@" -evaluate-sequence max $T/a.png & convert "$@" -evaluate-sequence min $T/b.png & wait
convert $T/a.png $T/b.png -compose difference -composite $T/d.png; convert $T/d.png -colorspace Gray -format "mean %[fx:255*mean] max %[fx:255*maxima]\n" info:; convert $T/d.png -evaluate multiply 3 $T/e.png; convert "$1" $T/e.png +append $O; rm -r $T
