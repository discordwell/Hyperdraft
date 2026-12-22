#!/bin/bash
# see.sh desk|phone id:name ... : opens each run page and shoots it (name ending in ! opens the packet first)
{ echo "const go = async (id, name) => { await page.goto('http://localhost:8272/draft/draft/run/' + id); await wait(2600); if (name.endsWith('!')) { await page.locator('.dr-go').click(); await wait(1500); name = name.slice(0, -1) } await shot(name + '-' + size) }"
for a in "${@:2}"; do echo "await go('${a%%:*}', '${a#*:}')"; done; } | /tmp/d/r $1
