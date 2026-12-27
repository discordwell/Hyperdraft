#!/bin/bash
# score.sh NAME...   what the streams won
for n in "$@"; do grep ": won" /tmp/scplab/ser-$n.log | sed -E "s/^/$n /; s/\[None, None\] //; s/ \{.*//"; done
