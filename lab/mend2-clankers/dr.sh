#!/bin/bash
uptime; cd ~/lab/mend2-clankers; mkdir -p slow
export SEED=9008 DECK=mirth FOE=forge
node draws2.mjs 8591 clankers ".clk-whole{animation:none!important}" "*{animation:none!important}" ".clk-whole{filter:none!important}"; REST=1 node draws2.mjs 8591 clankers ".clk-whole{animation:none!important}" "*{animation:none!important}"; uptime
