#!/bin/bash
# [ONE=w1|w2] worth.sh SAMPLES [ids]: players/worth.ts for these cards and relics (all, with none named), half on each worker, merged into ~/w/cards.
N=$1; shift; Y=~/w/cards/yard; T=$(mktemp -d); M=$Y/games/mothlight/mechanics/measured.ts
IDS=${*:-$(cd $Y && node -e 'import("./games/mothlight/content/index.ts").then(({game})=>console.log([...Object.keys(game.content.cards),...Object.keys(game.content.relics)].map(x=>x.slice(5)).filter(x=>x!=="firefly"&&x!=="shadow").join(" ")))')}
i=0; for x in $IDS; do if [ "$ONE" != w2 ] && { [ "$ONE" = w1 ] || [ $((i++ % 2)) = 0 ]; }; then A=$A,$x; else B=$B,$x; fi; done
run() { [ -z "$2" ] || FAR_QUIET=1 ~/moth-tools/far.sh $1 cards "node games/mothlight/players/worth.ts --rows /tmp/worth-rows.jsonl --samples $N --workers ${W:-8} --only ${2#,} && cat games/mothlight/mechanics/measured.ts" > $T/$1; }
run w1 "$A" & run w2 "$B" & wait
python3 - $T $M "${A#,}" "${B#,}" <<'PY'
import sys,re
t,m,a,b=sys.argv[1:]
s=open(m).read(); s=s if 'Do not edit' in s else None
def rows(x): return [dict(re.findall(r'^  (\w+): \[(.*)\],$',p,re.M)) for p in x.split('export const RELICS')]
new=[{},{}]
if s: new=rows(s)
head=None
for w,ids in(('w1',a),('w2',b)):
    if not ids: continue
    x=open(f'{t}/{w}').read(); print(x.split('\n')[0]); x=x[x.index('// Written'):]; head=head or x
    for i,r in enumerate(rows(x)):
        for k in ids.split(','):
            if k in r: new[i][k]=r[k]
p=head.split('export const RELICS')
def put(x,r): return re.sub(r'= \{\n.*?\};','= {\n'+''.join(f'  {k}: [{v}],\n' for k,v in r.items())+'};',x,count=1,flags=re.S)
open(m,'w').write(put(p[0],new[0])+'export const RELICS'+put(p[1],new[1]))
PY
