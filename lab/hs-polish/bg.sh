#!/bin/bash
# bg.sh <name> <env...> -- args: runs go.sh into /tmp/ps/<name>.log
n=$1; shift; (env "$@" > /tmp/ps/$n.log 2>&1; echo done >> /tmp/ps/$n.log) &
