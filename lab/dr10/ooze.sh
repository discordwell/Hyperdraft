cd ~/lab/dr10
for z in desk phone; do node look.mjs $z ooze "wait 1000" "tap Scavenging Ooze" "shot oz1" "eval [...document.querySelectorAll('[data-place^=\"use:\"]')].map(e=>e.textContent+e.dataset.place)" "tap place:use:0" "shot oz2" "tap css:[data-thing][aria-label^=Mulldrifter]" "shot oz3" "wait 800" "shot oz4" "moves Ooze" 2>&1 | cut -c1-500; done
