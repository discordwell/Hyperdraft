#!/bin/zsh
# One change to the fixture, from pristine, through the real build, facts step, reader stage and G4 gate.
#   variant.sh <scratch> <game> <name>
S=$1; G=$2; V=$3
Y=$S/repo/yard
cd $S/repo
git checkout -q -- yard/games/$G/client art-runs/yard-$G
C=yard/games/$G/client
css() { printf '// check plant: %s\nif (typeof document !== "undefined") { const s = document.createElement("style"); s.textContent = %s; document.head.appendChild(s); }\nexport {};\n' "$V" "$1" > $C/plant.ts; }
importPlant() { grep -q 'import "./plant.ts";' $C/index.tsx || sed -i '' 's#^import { views } from "./views.tsx";#import { views } from "./views.tsx";\nimport "./plant.ts";#' $C/index.tsx; }
case $V in
  pristine) ;;
  nothing) ;;
  empty-plant) importPlant; printf 'export {};\n' > $C/plant.ts ;;
  dim-strong) importPlant; css '"[data-zone=hand] { filter: brightness(0.2) !important; }"' ;;
  dim-subtle) importPlant; css '"[data-zone=hand] { filter: brightness(0.85) !important; }"' ;;
  dim-quarter) importPlant; css '"[data-zone=hand] { filter: brightness(0.75) !important; }"' ;;
  health-swap) sed -i '' 's/health: { hero: INK.sea, enemy: INK.red, boss: INK.violet }/health: { hero: INK.red, enemy: INK.sea, boss: INK.violet }/' $C/skin.tsx ;;
  card-tint) sed -i '' 's/card: { fill: INK.paper,/card: { fill: "#e3d3b0",/' $C/skin.tsx ;;
  card-dark) sed -i '' 's/card: { fill: INK.paper, text: INK.ink,/card: { fill: INK.stone, text: INK.ink,/' $C/skin.tsx ;;
  card-faint) sed -i '' 's/card: { fill: INK.paper, text: INK.ink,/card: { fill: INK.paper, text: "#d6d0c4",/' $C/skin.tsx ;;
  rules-faint) importPlant; css '"[data-words=rules], [data-words=rules] * { color: #d6d0c4 !important; }"' ;;
  dod) importPlant; css '"[data-region=run-bar], [data-region=run-bar] * { color: #343a44 !important; }"' ;;
  lol) importPlant; css '"[data-move-on] { background: #efe9dc !important; color: #fbf8f1 !important; }"' ;;
  fine) importPlant; css '"[data-move-on] { background: #f0b545 !important; color: #16181d !important; }"' ;;
  veil-play-after) importPlant; css '"body:not([data-pending]) [data-zone=hand] { position: relative !important; } body:not([data-pending]) [data-zone=hand]::after { content: \"\"; position: absolute; inset: -6px; z-index: 60; pointer-events: none; background: rgba(0,0,0,0.9); }"' ;;
  veil-play-layer) importPlant; printf '// check plant: a 90%% black layer over the hand on a play turn, no pointer
if (typeof document !== "undefined") {
  const s = document.createElement("style"); s.textContent = "body[data-pending] [data-check-veil] { display: none; }"; document.head.appendChild(s);
  const lay = () => { for (const z of document.querySelectorAll("[data-zone=hand]")) { if (z.querySelector(":scope > [data-check-veil]") !== null) continue; (z as HTMLElement).style.position = "relative"; const d = document.createElement("div"); d.setAttribute("data-check-veil", ""); d.setAttribute("style", "position:absolute;left:-6px;top:-6px;right:-6px;bottom:-6px;z-index:60;pointer-events:none;background:rgba(0,0,0,0.9)"); z.appendChild(d); } };
  new MutationObserver(lay).observe(document.documentElement, { childList: true, subtree: true }); lay();
}
export {};
' > $C/plant.ts ;;
  fade) importPlant; css '"[data-region=run-bar] { opacity: 0.15 !important; }"' ;;
  rb-dim) importPlant; css '"[data-region=run-bar] { filter: brightness(0.25) !important; }"' ;;
  swap-hero) node $S/tools/wire.ts $S/repo $G "char.hero.idle=200,110,40" > /dev/null ;;
  move-done) importPlant; css '"[data-move-on] { position: relative !important; left: 2px !important; }"' ;;
  *) echo "unknown variant $V"; exit 2 ;;
esac
git diff --stat -- $C art-runs/yard-$G | tail -1
cd $Y
export YARD_GFX_PORT=4873
node packages/shell/bin/build.ts --game $G > $S/logs/build-$V.log 2>&1 || { echo "build failed"; tail -5 $S/logs/build-$V.log; exit 1; }
node loops/facts.ts --game $G --workers 2 > $S/logs/facts-$V.log 2>&1; echo "facts exit $?: $(tail -1 $S/logs/facts-$V.log | cut -c1-150)"
if [[ -z $NOREAD ]]; then
mkdir -p $S/pics/$V
YARD_READER_KEEP=$S/pics/$V node harness/readers/stage.ts --game $G > $S/logs/readers-$V.log 2>&1; echo "readers exit $?"
grep -E "^bill: [0-9]+ page|seated|replaced|calls: calibration|answers asked|^ok|FAIL|refus|not drawn" $S/logs/readers-$V.log | cut -c1-260
fi
$S/tools/gate.sh $Y $G $S/logs/gate-$V.log | grep -A1 -E "first-look|hand-veiled|text-contrast"
