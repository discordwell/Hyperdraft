#!/bin/sh
set -eu
pool=${1:?seed pool}
from=${2:?first index}
runs=${3:?run count}
shift 3
base=chisel,mattock,pick,wall,sledge,dazzle,brace,drive
for arm in "$@"; do
  case "$arm" in
    bare) set -- --take none --forge "$base";;
    bare-drive-first) set -- --take none --forge "drive,$base";;
    hone) set -- --take hone:3,prop:1 --forge "drive,$base";;
    mason) set -- --take fold:1,wall:3,topple:1,brace:1 --forge "wall,mattock,chisel,pick,brace" --omit drive --start pick@1;;
    temper) set -- --take temper:1,sledge:1,prop:1 --forge "sledge,mattock,chisel,pick,wall,brace" --omit drive --start pick@1;;
    mason-drive-held) set -- --take none --forge "wall,mattock,chisel,pick,brace" --omit pick --start fold@1,topple@1;;
    mason-ready) set -- --take none --forge "wall,mattock,chisel,pick,brace" --omit drive,pick --start fold@1,topple@1,brace@1;;
    temper-ready) set -- --take none --forge "sledge,mattock,chisel,pick,wall,brace" --omit drive,pick --start temper@1,sledge@1,sledge@1;;
    hone-ready) set -- --take none --forge "drive,$base" --omit grain,pick --start hone@1,hone@1,prop@1;;
    *) exit 2;;
  esac
  node notes/locked-r5.ts 2 -- node notes/delve-balance/drive.ts --name "$pool-$from-$arm" \
    --beam 60 --ore-share 3 --seeds "$pool" --from "$from" --runs "$runs" --workers 2 --out ../../out "$@"
done
