#!/bin/bash
# until the helper page listens (it stands in the queue of heavy things), then the two looks
for i in $(seq 180); do ss -ltn | grep -q ':9693' && break; sleep 3; done
sleep 2; cd ~/lab/pk8; . ~/venv/bin/activate; ./go < plates2.js; python sheet.py s8.jpg 420 m1.png m2.png; ./go < sizes-last.js; echo done
