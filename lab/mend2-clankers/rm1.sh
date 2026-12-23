#!/bin/bash
cd ~/wt/mend2-clankers; $LEAD/bin/far -w 3 -s ~/lab/mend2-clankers/step.mjs -s ~/lab/mend2-clankers/runs.sh ~/lab/mend2-clankers/rmruns.sh \
 "desk 9008 mirth forge normal 60 40 rm-build 'drag@Foundryman>floor'" "desk 9008 mirth forge normal 60 40 rm-weld 'drag@Modular Railgun>Smelter'" \
 "desk 9008 mirth forge normal 60 80 rm-turn 'button:has-text(\"End turn\")'" "desk 9007 mirth forge normal 60 60 rm-hands .clk-all,.t-end" \
 "desk 9005 mirth forge normal 60 70 rm-last .clk-all,.t-end"
