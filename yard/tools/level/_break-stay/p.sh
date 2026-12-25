#!/bin/bash
# p.sh open NAME            opens a case's save on the page
# p.sh act SHOT "KEYS"      does these acts in order on the page, then a picture and what the page knows
# p.sh js FILE              sends a file of JavaScript
cd "$(dirname "$0")/../../.." || exit 1
here=tools/level/_break-stay
case $1 in
  open) js=$(sed "s/NAME/$2/g" $here/open.js);;
  act) js=$(sed -e "s/SHOT/$2/" -e "s/KEYS/$3/" $here/act.js);;
  js) js=$(cat "$2");;
esac
~/w/bin/look.sh do 9847 "$js"
