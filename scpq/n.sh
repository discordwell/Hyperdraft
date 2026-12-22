#!/bin/bash
# n.sh <shotname> ids... : makes the moves on the desk page
name=$1; shift; ids=$(printf "'%s'," "$@")
echo "return await ctx.go([$ids], '$name') + '\n--\n' + await ctx.told(8)" > /tmp/scpq/_n.js
bash ~/scp-lab/look/do.sh 8232 /tmp/scpq/_n.js
