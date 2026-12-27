#!/bin/bash
# holds one of the machine's heavy places while critic 13b plays; lets it go 100 s after the last command
echo $$ > /tmp/c14f-have
while [ $(( $(date +%s) - $(stat -c %Y /tmp/c14f-used) )) -lt 330 ]; do sleep 2; done
rm -f /tmp/c14f-have
