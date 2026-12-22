#!/bin/bash
cd /tmp/m; (sed "s/PPP/$(cat pid)/" help.js; cat dhelp.js; cat -) > p.js; ./r ${1:-desk} < p.js
