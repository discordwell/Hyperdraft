cd ~/lab/dr10
for z in desk phone; do node look.mjs $z crew "tap Smuggler's Copter" "wait 400" "shot crew1" "tap Attended Knight" "wait 1200" "shot crew2" "btn ^All attack" "wait 900" "shot crew3" "eval document.querySelector('.mx-lanes')?.innerText" "btn ^Attack" "wait 500" "shot crew4" "wait 1200" "shot crew5" "moves ." "wait 1500" "shot crew6" 2>&1 | cut -c1-400; done
