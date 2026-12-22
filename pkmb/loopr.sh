#!/bin/bash
# loop3.sh START PREFIX FROM TO SECONDS STEP VALUE FAR : rounds of climbing on the two emptiest workers; every third round the value is fitted anew. log /tmp/pkmb/loopr.log
. ~/venv/bin/activate; I=/tmp/pkmb/in; prev=$1; pre=$2; v=$7; far=${8:-.8}
two() { set -- $(for w in 1 2 3 4; do echo "$(ssh -F $WORKERS worker$w 'cut -d" " -f1 /proc/loadavg') $w"; done | sort -n | head -2 | cut -d' ' -f2); a=$1; b=$2; }
for r in $(seq $3 $4); do
  two
  /tmp/pkmb/climb.sh $a $prev ${pre}a $5 $v --step $6 --far $far --run $((r+1000)) $ARGS > /tmp/pkmb/${pre}a.txt &
  /tmp/pkmb/climb.sh $b $prev ${pre}b $5 $v --step $6 --far $far --run $((r+3000)) $ARGS > /tmp/pkmb/${pre}b.txt &
  wait; (cd $LAB; python /tmp/pkmb/merge.py $I/$pre$r.bin $I/${pre}a.bin $I/${pre}b.bin)
  n=$(cat /tmp/pkmb/${pre}a.txt /tmp/pkmb/${pre}b.txt | awk '{s+=$1} END {print s}')
  echo "$(date +%T) $pre$r w$a w$b value $v: $n matches | against $prev: $(/tmp/pkmb/vs.sh $pre$r $prev 15)" | cut -c1-140 >> /tmp/pkmb/loopr.log
  prev=$pre$r
  if [ $((r % 2)) = 0 ]; then
    two; /tmp/pkmb/g.sh $a $prev ${pre}g$r 60 $r $ARGS > /dev/null; older=$old; old=$last; last="/tmp/pkmb/x/${pre}rg$r/s.*"
    /tmp/pkmb/v.sh v$pre$r $last $old $older | tail -1 >> /tmp/pkmb/loopr.log; v=v$pre$r
  fi
done
