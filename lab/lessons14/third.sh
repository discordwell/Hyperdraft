#!/bin/bash
$LEAD/bin/far-serve 4 8361 > /tmp/l14-serve.txt 2>&1
~/lab/lessons14/walk2.sh third "$@"
