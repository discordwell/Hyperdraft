#!/bin/bash
# ms.sh desk|phone id:name ...
{ echo "const go = async (id, name) => { await page.goto('http://localhost:8272/play/' + id); await page.waitForSelector('.t-play'); await wait(2600); await shot(name + '-' + size) }"
for a in "${@:2}"; do echo "await go('${a%%:*}', '${a#*:}')"; done; } | /tmp/d/r $1
