#!/bin/bash
# The steps of making a person (src/stage/cast/README.md), without the long commands:
#
#   person.sh read  <painting ...>  a new painting's depth and folds (char.goon.idle), into $WORKSHOP/raw and public/relief
#   person.sh draft <who ...>   a first cut of each pose, into src/stage/cast/<id>.json
#   person.sh cuts  <who ...>   pictures of the cuts into $CUTS (/tmp/cuts), and all of them on one sheet, _all.png
#   person.sh bake  <who ...>   the bodies, into public/bodies, four at a time
#   person.sh acts  <who ...>   only how they move (`strike`, `acts`, `clasp`, `holds`, `rest`, `stirs`, `runs`, `falls`), into the bodies already baked: at once
#
# <who> is an id (every pose that is not cut yet, or every pose that is), char.<id>.<pose>, or person.<id>.
# WORKSHOP is a folder outside the repo: venv/ (Python), raw/ (relief.py's readings) and models/ (the two SAM files with
# their _data, dw-ll_ucoco_384.onnx, and david_l.onnx for `read`). ART names another folder of paintings than the game's:
# those that have arrived and are not in it yet.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
: "${WORKSHOP:?set WORKSHOP to the folder with venv/, raw/ and models/}"
what=${1:?read, draft, cuts, bake or acts}
shift
root=$(git -C "$here" rev-parse --show-toplevel)
art=${ART:-$root/$(sed -n 's/^ *"folder": "\(.*\)",$/\1/p' "$here/../../art/paintings.json")}
[ -d "$art" ] || { echo "no paintings at $art: add that folder to your sparse checkout" >&2; exit 1; }
py=$WORKSHOP/venv/bin/python
cuts=${CUTS:-/tmp/cuts}
export PYTHONDONTWRITEBYTECODE=1
cd "$here"
case $what in
  read) "$py" relief.py "$art" "$WORKSHOP/raw" ../../public/relief "$WORKSHOP/models/david_l.onnx" "$@" ;;
  draft) "$py" draft.py "$art" "$WORKSHOP/raw" "$WORKSHOP/models/dw-ll_ucoco_384.onnx" "$@" ;;
  cuts)
    mkdir -p "$cuts"
    "$py" bodies.py --cuts "$cuts" "$art" "$WORKSHOP/raw" "$WORKSHOP/models" "$@"
    "$py" - "$cuts" "$@" <<'PY'
import glob, os, sys
from PIL import Image
to, *names = sys.argv[1:]
files = [f for n in names for f in ([f"{to}/{n}.png"] if n.startswith(("char.", "person.")) else sorted(glob.glob(f"{to}/char.{n}.*.png") + glob.glob(f"{to}/person.{n}.png")))]
files = [f for f in files if os.path.exists(f)]
ims = [Image.open(f).convert("RGB") for f in files]
ims = [i.resize((round(i.width * 700 / i.height), 700)) for i in ims]
rows = [ims[i : i + 2] for i in range(0, len(ims), 2)]
if rows:
    o = Image.new("RGB", (max(sum(i.width for i in r) for r in rows), 700 * len(rows)))
    for y, r in enumerate(rows):
        x = 0
        for i in r:
            o.paste(i, (x, 700 * y))
            x += i.width
    o.save(f"{to}/_all.png")
    print(f"{to}/_all.png")
PY
    ;;
  bake) printf '%s\n' "$@" | xargs -P 4 -I{} "$py" bodies.py "$art" "$WORKSHOP/raw" "$WORKSHOP/models" ../../public/bodies {} ;;
  acts) "$py" bodies.py --acts ../../public/bodies "$@" ;;
  *) echo "read, draft, cuts, bake or acts" >&2; exit 1 ;;
esac
