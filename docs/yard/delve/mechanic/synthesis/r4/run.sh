#!/bin/sh
# Round 4's measures (docs/yard/delve/mechanic/synthesis.md, section 13.13), on the built module and not on sim.ts.
# Nothing here changes the game: the lane's code is as T5 left it, and T4 builds the rules from the document.
#
# To remake them, with T3R4 a scratch folder:
#   1. copy the lane's yard/ to $T3R4/copy/yard (no node_modules; link the lane's node_modules beside it and copy each
#      packages/*/node_modules, which hold the workspace links);
#   2. from $T3R4/copy: patch -p0 < probe.patch
#      (round 3's switches and round 4's, on the lane's module as it stands; it does not need r3's patch first);
#   3. put r3's locked.ts, trace.ts, row.ts and light.ts, and this folder's fm.ts, count.ts and routes-among.ts, in
#      $T3R4/copy/yard/probe/; put this folder's other scripts in $T3R4/probe/; make $T3R4/out/;
#   4. write the meadow's sizes and the package:
#        python3 probe/fell.py 1.0 1.15 0.95 1.25 > out/fell-r4.json
#        echo "driveCounts=builtAll lampFreeAll=true driveShape=rising driveEdge=false driveLeaf=0.25 standCap=0.5" > out/package.txt
#   5. sh probe/final.sh        every measure of the decided package (arms named p5), about an hour at two workers
#      python3 probe/collect.py results-r4.json
#
# What reaches the module, and how:
#   --set tuning.mech.course.<key>=<value>   the tools that take sets (fm.ts, count.ts, trace.ts, row.ts, light.ts,
#                                            drive.ts, players-run.ts's --tuning);
#   T3R4_COURSE='{"key": value}'             laid over the course's defaults, for a tool with no --set (the routes
#                                            measure). A set that names a default's own value is refused by core.
#   T3R4_FELL='{"tor": {"hp": 0.95, "hit": 1.25}, ...}'   the meadow's foes' sizes (content/foes.ts FELL_SIZE).
#
# The switches (course/tuning.ts in the patched copy):
#   driveCounts  fires (as built) | edges | built (things to its left) | builtAll (things on the course) | raisers
#   driveShape   linear (driveBase + drivePer a thing: round 3 is drivePer 2) | rising (1, 3, 6, 10: DECIDED) |
#                pairs (driveBase + drivePer a pair) | double (twice for each thing after the first) |
#                beyond (linear past the first driveFree things)
#   driveEdge    false: Drive Home is no edge, Temper does not raise it (DECIDED)
#   driveSpikes  false: a spike standing is not counted (tried; nothing moved)
#   driveLeaf    the weight of the leaf's term for the count (the player, not a rule): 0.25 DECIDED
#   standCap     the leaf's mend, round 3's (the player, not a rule): 0.5
#   lampFreeAll  round 3's Lampstone rule: true
#   firstHandBy, firstWallFrom   LN52's forms of the first hand
#   toppleTimes  Topple's hit in walls' health (not used by any reported arm)
#
# One arm:   python3 probe/ev.py NAME "key=value ..." [--fell JSON] [--what fm,fmc,bare,a1] [--take cairn:2]
#                                 [--seeds confirm --runs 500] [--fmseeds 100 --pool confirm] [--regular]
#   fm    the first minute (fork fell-turn's own runner), the leaf as the sets give it
#   fmc   the same with the mend added
#   bare  the strong player's whole runs (the balance read's drive.ts; the mend added unless the sets hold it).
#         A take list's cap counts the starter's copy: cairn:2 is one more Cairn.
#   a1    the shipped newcomer's and expert's Act 1 (players-run.ts, 500 dev seeds)
# The routes measure:   T3R4=... sh probe/routes.sh NAME 'JSON of course keys' 'JSON of the meadow sizes'
#   which is: node packages/discover/bin/routes.ts --game delve --scales probe/scales.ts#scales --runs 0 --workers 2
#   Drive Home's partners searched among named cards only (the tool's own cache serves every other arm):
#     T3R4=... sh probe/among.sh NAME 'JSON' 'JSON' TAG delve_hone
# Drive Home's fires in the first fight:   node probe/count.ts --seeds 200 --set ...
# Paired counts and intervals:             python3 probe/pairs.py BASE ARM ...
# Drive Home's share of damage:            python3 probe/dmg.py RUN ...
# The first fight, told, and a chosen row: r3's trace.ts and row.ts with round 4's sets (example-r4.txt).
