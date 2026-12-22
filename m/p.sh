#!/bin/bash
# p.sh desk|phone : js on stdin with help.js in front, on match $(cat /tmp/m/pid)
cd /tmp/m; (sed "s/PPP/$(cat pid)/" help.js; cat -) > p.js; ./r $1 < p.js
