#!/bin/sh
# shot.sh page name [wait ms]: screenshot and the page's words
printf '%s' "const p=pages[name]; await p.waitForTimeout(${3:-700}); await p.screenshot({path:shots+'/$2.png',timeout:90000}); log((await p.evaluate(()=>document.body.innerText)).slice(0,1500)); log(p.errs.splice(0))" | $(dirname $0)/run.sh $1
