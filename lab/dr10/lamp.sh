cd ~/lab/dr10
node look.mjs phone crew "tap Smuggler's Copter" "wait 400" "tap Attended Knight" "wait 1200" "btn ^All attack" "wait 900" "shot lamp1" 2>&1 | cut -c1-300
node look.mjs phone goat "btn ^End turn" "until block" "shot lamp2" "aim my:Blade Splicer > Blood Artist" "shot lamp3" 2>&1 | cut -c1-300
node look.mjs desk goat "btn ^End turn" "until block" "shot lamp2" "aim my:Blade Splicer > Blood Artist" "shot lamp3" 2>&1 | cut -c1-300
