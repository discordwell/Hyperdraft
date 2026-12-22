#!/bin/bash
# run the layout measure on the far machine
cd ~/wt/clankers/frontend && sed 's/coreSpot/coreAt/g' /tmp/clk2/measure.ts > src/table/games/clankers/zz.test.ts
sed -i "s#import { hallFor, placesOf, sizeOf, coreAt, yardOf } from './layout';#import { hallFor, placesOf, sizeOf, yardOf } from './layout'; import { coreAt } from './Floor';#" src/table/games/clankers/zz.test.ts
npx vitest run src/table/games/clankers/zz.test.ts 2>&1 | grep -v "^$" | head -${1:-120}
