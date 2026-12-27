#!/bin/bash
cd ~/lab/critic6; BASE=http://127.0.0.1:9666 exec ~/bin/heavy node hand.mjs 9667 > hand.log 2>&1
