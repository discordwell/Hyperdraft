#!/bin/bash
# Stands in front of the real codex: at most N `codex exec` jobs at once on this machine (N in codex-slots), the others wait here in line.
REAL=${CODEX_REAL:-/usr/local/bin/codex}; T=$HOME/moth-tools
[ "$1" = exec ] || exec "$REAL" "$@"
count() { pgrep -fc 'codex-linux-x64/.*/bin/codex exec'; }
exec 3<&0 9>"$T/codex-gate.lock"; t0=$SECONDS
echo "codex-gate: in line since $(date -u +%H:%M) UTC. This job is not dead and needs no restart: it starts by itself when its turn comes."
flock 9; said=0
while [ "$(count)" -ge "$(cat "$T/codex-slots" 2>/dev/null || echo 2)" ]; do
  [ $((SECONDS - said)) -ge 300 ] && { echo "codex-gate: $(date -u +%H:%M) next in line, $(count) running"; said=$SECONDS; }
  sleep 8
done
echo "codex-gate: started $(date -u +%H:%M) after $((SECONDS - t0)) s"
if [ "${!#}" = - ] && [ "$2" != resume ]; then "$REAL" "$@" < <(cat "$T/codex-note.txt" - <&3) 3<&- 9>&- & else "$REAL" "$@" <&3 3<&- 9>&- & fi
child=$!; trap 'kill $child 2>/dev/null' TERM INT
for i in $(seq 20); do pgrep -f 'codex-linux-x64/.*/bin/codex exec' -P $child >/dev/null || ps -o args= -p $child | grep -q 'linux-x64' && break; sleep .5; done
flock -u 9; wait $child; exit $?
