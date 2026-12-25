#!/bin/bash
# five.sh <out dir> [case ...]: holds the five cases open four turns on real boards, three at a time, a log for each row.
cd "$(dirname "$0")/../../.." || exit 2
out=${1:?out dir}; shift; mkdir -p "$out"
D=tools/level/_stayers
run() { n=$1; shift; { time env "$@"; } > "$out/$n.log" 2>&1; }
H="nice -n 12 timeout 280 node $D/hold.ts"
job() {
  case $1 in
    pot) run pot PAY= W='0.2*k("pot")' WHEN="enc.turn>=1" $H the_pot $D/a1.boards 6 6 ;;
    potdone) run potdone W='0.2*k("pot")' $H the_pot $D/a1.boards 8 4 ;;
    dun) run dun W='0.2*run.gold' $H the_back_room_at_dunphys $D/a1.boards 8 4 ;;
    fun) run fun $H the_funhouse $D/a23.boards 8 4 ;;
    funlow) run funlow HP=0.35 $H the_funhouse $D/strong.boards 5 4 ;;
    chairs) run chairs $H five_chairs $D/a23.boards 6 4 ;;
    chairslow) run chairslow HP=0.6 $H five_chairs $D/strong.boards 5 4 ;;
    block) run block $H around_the_block $D/a23.boards 8 4 ;;
    blockstrong) run blockstrong $H around_the_block $D/strong.boards 5 4 ;;
  esac
}
export -f run job; export out D H
list=("$@"); [ ${#list[@]} -gt 0 ] || list=(pot potdone dun fun funlow chairs chairslow block blockstrong)
printf '%s\n' "${list[@]}" | xargs -P 3 -I{} bash -c 'job {}'
echo "done: $(ls "$out" | tr '\n' ' ')"
