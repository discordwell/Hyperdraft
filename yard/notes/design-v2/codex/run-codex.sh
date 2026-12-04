#!/bin/bash
# Runs one headless Codex turn for the independent encounter-screen design (design v2),
# with a hard wall-clock limit, and keeps its transcript in this folder.
# A copy of docs/yard/noir/ui/codex/run-codex.sh, pointed at yard/notes/design-v2/codex/,
# with image generation switched off (the mocks use the finished art and code-drawn symbols).
#
#   run-codex.sh <run-name> <limit-seconds>                     # new session; prompt on stdin
#   run-codex.sh <run-name> <limit-seconds> resume <session-id> # follow-up; prompt on stdin
#
# Writes <run-name>.transcript.jsonl (codex --json events), <run-name>.last-message.md
# and <run-name>.stderr.log. The limit kills Codex's whole process group, because the
# Paradev wrapper runs the real binary as a child rather than exec'ing it.
# Playwright cannot start a browser inside Codex's sandbox; run shoot-service.mjs beside it.
set -u
ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
OUT="$ROOT/yard/notes/design-v2/codex"
MODEL=gpt-6.2-sol
name=$1
limit=$2
shift 2

if [ "${1:-}" = resume ]; then
  cmd=(codex exec resume "$2" -m "$MODEL" -c 'model_reasoning_effort="xhigh"' -c 'sandbox_mode="workspace-write"' -c 'features.image_generation=false' --json -o "$OUT/$name.last-message.md" -)
else
  cmd=(codex exec -m "$MODEL" -c 'model_reasoning_effort="xhigh"' -c 'features.image_generation=false' -s workspace-write -C "$ROOT" --json -o "$OUT/$name.last-message.md" -)
fi

cd "$ROOT" || exit 1
start=$(date +%s)
perl -e '
  my $limit = shift @ARGV;
  my $pid = fork();
  die "fork: $!" unless defined $pid;
  if ($pid == 0) { setpgrp(0, 0); exec @ARGV or die "exec: $!"; }
  $SIG{ALRM} = sub {
    print STDERR "run-codex: wall-clock limit of ${limit}s reached; stopping\n";
    kill "TERM", -$pid; sleep 15; kill "KILL", -$pid;
    exit 124;
  };
  alarm $limit;
  waitpid($pid, 0);
  exit($? >> 8);
' "$limit" "${cmd[@]}" >"$OUT/$name.transcript.jsonl" 2>"$OUT/$name.stderr.log"
rc=$?
echo "run-codex: exit $rc after $(($(date +%s) - start))s" >>"$OUT/$name.stderr.log"
exit $rc
