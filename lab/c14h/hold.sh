#!/bin/bash
echo $$ > /tmp/c14h-have
while [ $(( $(date +%s) - $(stat -c %Y /tmp/c14h-used) )) -lt 100 ]; do sleep 1; done
rm -f /tmp/c14h-have
