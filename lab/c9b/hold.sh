#!/bin/bash
# holds one of the machine's three heavy places while critic 9b plays; lets it go 100 s after the last command
echo $$ > /tmp/c9b-have
while [ $(( $(date +%s) - $(stat -c %Y /tmp/c9b-used) )) -lt 100 ]; do sleep 2; done
rm -f /tmp/c9b-have
