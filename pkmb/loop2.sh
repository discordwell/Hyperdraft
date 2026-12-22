#!/bin/bash
# loop2.sh START PREFIX FROM TO SECONDS STEP VALUE FAR : rounds of climbing; every third round the value is fitted anew. log /tmp/pkmb/loop2.log
prev=$1; pre=$2; v=$7; far=${8:-.8}
least() { best=3; low=999; for w in 1 2 3 4; do l=$(ssh -F $WORKERS worker$w 'cut -d" " -f1 /proc/loadavg' | cut -d. -f1); [ "$l" -lt "$low" ] && { low=$l; best=$w; }; done; }
for r in $(seq $3 $4); do
  least; n=$(/tmp/pkmb/climb.sh $best $prev $pre$r $5 $v --step $6 --far $far --run $((r+1000)) $ARGS | tr '\n' ' ')
  echo "$(date +%T) $pre$r w$best load $low value $v: $n | against $prev: $(/tmp/pkmb/vs.sh $pre$r $prev 15)" >> /tmp/pkmb/loop2.log
  prev=$pre$r
  if [ $((r % 3)) = 0 ]; then
    least; /tmp/pkmb/g.sh $best $prev ${pre}g$r 60 $r $ARGS > /dev/null; old=$last; last="/tmp/pkmb/x/${pre}g$r/s.*"
    /tmp/pkmb/v.sh v$pre$r $last $old | tail -1 >> /tmp/pkmb/loop2.log; v=v$pre$r
  fi
done
