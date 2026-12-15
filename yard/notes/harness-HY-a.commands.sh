#!/bin/bash
# Harness unit HY, builder A (the runner and the machines): what the session runs by hand, from the trunk's yard/, once
# yard-hy-a is merged there. Run the steps in order. Step 3 only when no `pnpm yard advance` is in flight for any game.
set -euo pipefail

# 1. The machines file (outside the repository, in the trunk's git folder): each machine's jobs at once, then its speed
#    measured, never typed. YARD_BOX is the session's ssh alias for the second machine; the alias is never a machine's
#    name (a run's record may name a machine by its name, and its commit refuses the alias).
box="${YARD_BOX:?set YARD_BOX to the ssh alias of the second machine}"
file="$(git rev-parse --git-common-dir)/yard/machines.json"
mkdir -p "$(dirname "$file")"
cat > "$file" <<EOF
{ "measures": "box",
  "machines": [{ "name": "box", "ssh": "$box", "root": "/opt/yard-build", "workers": 3, "jobs": 1,
                 "priority": ["nice", "-n", "19", "ionice", "-c3"], "path": "/opt/yard-build/node/bin" }] }
EOF
# Plays the sim's step bench on one worker here and on the box, and writes "speed" into both entries ("here" is added).
pnpm yard machines --measure

# 2. Builder A's ask.
pnpm yard ask --game only-skating --answer T5-away-runs-live --by "harness HY" --how "harness HY-a (4b50999f3): harness/test/machine/away-runs.test.ts names the fixture games stub and stub-map, so harness/test/live-games.test.ts passes at every lane's base"

# 3. The run records already committed, written with no folder of this machine (each changed file is listed; the lines
#    it cannot place are listed for the session to read). The next advance commits what changed.
pnpm yard records --relative
