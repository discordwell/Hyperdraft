#!/bin/bash
# three.sh SHAPE PREFIX   the three clay pictures of a hull that are painted: at work, shut, from ahead
cd "$(dirname "$0")/.."; S=$1; P=$2
r(){ SHAPE=$S nice -n 10 /opt/homebrew/bin/blender -b -P ship_d.py -- ship/$1.png $2 $3 "$4" 2>&1 | grep "Error" -A4; }
r $P-work-clay 2172x724 wide '{"arms":["stand0","stand2","stand4"],"doors":"some"}' & r $P-shut-clay 2172x724 wide '{"doors":"shut","asleep":true}' & r $P-three-clay 1672x941 three '{"arms":["stand0","stand1","stand3"],"doors":"some"}' & wait
python3 -c "
from PIL import Image
a,b,c=[Image.open(f'ship/$P-{n}-clay.png').convert('RGB') for n in ('work','shut','three')]; o=Image.new('RGB',(2172,724*2+1222)); o.paste(a,(0,0)); o.paste(b,(0,724)); o.paste(c.resize((2172,1222)),(0,1448)); o.resize((1448,1780)).save('ship/$P-sheet.png')"
