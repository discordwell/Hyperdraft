#!/bin/bash
# does each yardstick setting change anything? few deals, same seed
cd ~/wt/check-chair
y="python scripts/yardstick.py --cores 2 --seconds 25"
for a in "draft hard hard:nodes=20" "draft hard:nodes=200 regular" "depths hard hard:beam=1,ends=1" "finance hard hard:nodes=5,width=1" "hearthstone hard hard:nodes=5,finals=1" "scp hard hard:tries=5" "cats hard hard:looks=2" "minecraft hard hard:beam=1,lines=1,worlds=1" "yugioh hard hard:tries=5" "pokemon hard hard:worlds=1" "clankers hard hard:beam=1,ends=1" "kindling hard hard:turns=2,deals=1" "mtg hard hard:nodes=2"; do
 echo "##### $a"; timeout 100 $y $a 2>&1 | grep -v "^$" | grep -i "matches in\|beats\|no setting\|error\|broke\|hard.*a move\|Traceback" | head -8
done
