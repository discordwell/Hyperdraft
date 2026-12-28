#!/bin/bash
# balls.sh: the last page on the phone with one match won before it, and a finger resting on its ball
P=~/lab/h-pokemon/hands/pk-phone/page
env -u DISPLAY bash $P 'eval localStorage.setItem("hyperdraft:table:record", JSON.stringify({pokemon:{matches:{regular:{played:2,won:1,lost:1,streak:0,best:1,last:[{id:"1cfbd544772c4af4",at:1798418052075,won:0,lost:1},{id:"a9ffb504a7ee415e",at:1798417052075,won:1,lost:0}]}},runs:{},guests:{},decks:{Miraidon:{regular:1}}}}))' "go /play/1cfbd544772c4af4" "look" | tail -1
env -u DISPLAY bash $P 'eval [...document.querySelectorAll(".t-end *")].filter((e)=>e.getBoundingClientRect().width>8&&e.getBoundingClientRect().width<40).map((e)=>[e.tagName,String(e.className.baseVal??e.className),Math.round(e.getBoundingClientRect().x*2),Math.round(e.getBoundingClientRect().y*2)])' | tail -1
tail -1 ~/lab/h-pokemon/hands/pk-phone.lead/seat.log
