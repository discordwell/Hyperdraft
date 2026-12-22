#!/bin/bash
# alive.sh <folder> [minutes]: a sign of life for each agent of a session. <folder> is where the session keeps its agents' transcripts (agent-*.jsonl, one line
# a step). It prints, once each, the agents whose transcript has not grown for so long though its last line is a tool call: the call was perhaps lost, and the
# agent counts as "running" for ever. Silence is not a hang: it says "look", never "stop". Made on 2026-12-22, after one builder had stood still for 98 minutes.
# One that has been silent for more than four hours is no longer named.
D=$1; m=${2:-20}; [ -d "$D" ] || { sed -n 2,5p "$0"; exit 2; }; declare -A said
while true; do
  while IFS= read -r f; do a=$(basename "$f" .jsonl); k="$a $(stat -c %Y "$f")"
    [ -n "${said[$k]}" ] && continue; said[$k]=1
    tail -n 1 "$f" | grep -q '"stop_reason":"tool_use"' && echo "$(date -u +%H:%M) silent for ${m}+ minutes in the middle of a tool call: ${a#agent-} (last $(stat -c %y "$f" | cut -c12-16))"
  done < <(find "$D" -name 'agent-*.jsonl' -mmin -240 -mmin "+$m"); sleep "${EVERY:-60}"
done
