#!/bin/bash
while pgrep -f "lab.py play H2 " > /dev/null; do sleep 2; done
/tmp/m2l/hard.sh H3 1500 800000 T2 builder-horrors,raider-horrors,compleated-horrors
