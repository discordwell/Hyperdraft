#!/bin/bash
# other.sh: a card of the hand held over the open board in two other games
J="js return JSON.stringify([...document.querySelectorAll('[data-hand] [data-can]')].slice(0,4).map(b=>{const r=b.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2),b.textContent.slice(0,20)]}))"
for m in "$@"; do ./p d "go /play/$m" "wait 9000" "$J" "js return JSON.stringify([...document.querySelectorAll('button')].map(b=>b.textContent).slice(-6))" "shot o-$m"; done
