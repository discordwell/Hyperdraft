#!/bin/bash
cd ~/wt/mend2-clankers; $LEAD/bin/far -w 3 -s ~/lab/mend2-clankers/step.mjs ~/lab/mend2-clankers/runs.sh \
 "desk 9008 mirth forge normal 40 150 n-turn 'button:has-text(\"End turn\")'" "phone 9008 mirth forge normal 60 60 n-phone 'button:has-text(\"End turn\")'" "desk 9006 mirth forge normal 40 110 n-lost '.clk-none'"
