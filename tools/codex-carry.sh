#!/bin/bash
# codex-carry.sh DIR PROMPT_FILE LOG [MINUTES]: codex-run.sh, and when the session dies of a 503 (the account paused) it is resumed, the same session, every 2 minutes until it goes on. Gives up when nothing has answered for MINUTES (40). Everything goes through the gate.
D=$1 P=$2 L=$3 MAX=${4:-40}; cd "$D" || exit 1
~/moth-tools/codex-run.sh "$D" "$P" "$L"; good=$SECONDS; n=0
while ! grep -q "^exit 0" "$L" && grep -q "503\|stream disconnected\|Connection" <(tail -12 "$L"); do
  [ $((SECONDS - good)) -gt $((MAX * 60)) ] && { echo "carry: nothing answered for $MAX minutes" >> "$L"; break; }
  id=$(grep -o -i "session id: [0-9a-f-]*" "$L" | head -1 | awk '{print $3}'); sleep 120; n=$((n + 1)); echo "carry: $(date -u +%H:%M) resume $n of $id" >> "$L"
  size=$(stat -c %s "$L"); echo "Go on from where you were cut off: the connection failed, nothing else happened." | codex exec resume "$id" -m gpt-6.3-astra -c model_reasoning_effort=xhigh -c sandbox_mode=workspace-write -c sandbox_workspace_write.network_access=true --skip-git-repo-check -o "$L.last" - >> "$L" 2>&1; echo "exit $?" >> "$L"
  [ $(($(stat -c %s "$L") - size)) -gt 6000 ] && good=$SECONDS
done
echo "carry: done" >> "$L"
