#!/bin/bash
# won.sh SEAT PATH: gives my seat's browser one match won (as after a player's first), and opens the page
~/lab/h-pokemon/hands/$1/page 'eval localStorage.setItem("hyperdraft:table:record", JSON.stringify({pokemon:{matches:{regular:{played:1,won:1,lost:0,streak:1,best:1,last:[{id:"a9ffb504a7ee415e",at:1798417052075,won:1,lost:0}]}},runs:{},guests:{},decks:{Miraidon:{regular:1}}}}))' "go $2" "look" | tail -1
