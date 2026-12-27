#!/bin/bash
# holds one of the machine's heavy places while critic 13b plays; lets it go 100 s after the last command
echo $$ > /tmp/c14i-have
while [ $(( $(date +%s) - $(stat -c %Y /tmp/c14i-used) )) -lt 240 ]; do sleep 2; done
rm -f /tmp/c14i-have
