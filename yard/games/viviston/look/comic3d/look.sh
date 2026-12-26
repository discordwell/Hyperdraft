#!/bin/bash
# look.sh NAME JSON [views...]
cd "$(dirname "$0")/.."; n=$1; j=$2; shift 2; V=${@:-side three}; f=""
for v in $V; do nice -n 10 /opt/homebrew/bin/blender -b -P ship_d.py -- ship/$n-$v.png 1400x700 $v "$j" 2>&1 | grep "Error\|Traceback" -A6 | head -12; f="$f ship/$n-$v.png"; done
python3 - $n $f <<'P'
import sys; from PIL import Image
I=[Image.open(f).convert('RGB') for f in sys.argv[2:]]; o=Image.new('RGB',(1400,700*len(I)))
for k,i in enumerate(I): o.paste(i,(0,700*k))
o.save(f'ship/{sys.argv[1]}-sheet.png')
P
