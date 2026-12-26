#!/bin/bash
# codex-player.sh RUNDIR SEED
#
# A Codex model plays one whole run of HYPERDRAFT YARD as the newcomer
# (briefs/newcomer.md), through the session driver, and writes its report
# (briefs/report.md). Codex is an independent second player beside Claude's
# (bible part 3 section 4, Tier 2).
# Owner, 2026-12-02 (docs/yard/BRIEF.md section 5): lean on Codex as a playtesting model.
#
# It plays from the copy of yard/ this script lives in, reads the manual from
# RUNDIR/../manual.md (`pnpm wiki:manual --out <batch>/manual.md` writes one),
# and touches RUNDIR/DONE when it ends, whatever the reason; DONE holds the reason.
#
# RUNDIR afterwards: the session (session.json, log.jsonl, rejects.jsonl; its
# seed and state are kept apart, src/kept.ts), player.json, the player's notes.md and report.json, and
# Codex's transcript.jsonl, codex.stderr.log and last-message.md.
#
# Rerunning on a RUNDIR that holds a session continues that run.
#
# Environment:
#   PLAYER_MODEL        Codex model (default gpt-6.2-sol)
#   PLAYER_EFFORT       reasoning effort (default: Codex's configured one)
#   PLAYER_TIME_LIMIT   wall-clock limit in seconds (default 10800, 3 hours)
#   PLAYER_HARD=1       start the run on Hard
#   PLAYER_SMOKE_TURNS  stop after this many turns of the first encounter, for a smoke test

set -u

if [ $# -ne 2 ]; then
  echo "usage: $0 RUNDIR SEED" >&2
  exit 2
fi
case "$2" in *[!0-9]*|"") echo "SEED must be a whole number" >&2; exit 2 ;; esac

SEED=$2
MODEL=${PLAYER_MODEL:-gpt-6.2-sol}
LIMIT=${PLAYER_TIME_LIMIT:-10800}
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
YARD="$(cd "$SCRIPT_DIR/../../.." && pwd -P)"
NODE="$(command -v node)"
DRIVER="$YARD/packages/players/bin/session.ts"
BRIEFS="$YARD/packages/players/briefs"

mkdir -p "$1" || exit 1
RUNDIR="$(cd "$1" && pwd -P)"
MANUAL="$(dirname "$RUNDIR")/manual.md"

END_REASON="the runner stopped before Codex started"
rm -f "$RUNDIR/DONE" "$RUNDIR/.timed-out"
trap 'printf "%s\n" "$END_REASON" > "$RUNDIR/DONE"' EXIT

if [ ! -f "$MANUAL" ]; then
  END_REASON="no manual at $MANUAL"
  echo "$END_REASON; write one with: pnpm wiki:manual --out $MANUAL" >&2
  exit 1
fi
if [ -z "$NODE" ]; then
  END_REASON="node is not on PATH"
  echo "$END_REASON" >&2
  exit 1
fi

if [ ! -f "$RUNDIR/session.json" ]; then
  if ! "$NODE" "$DRIVER" new --dir "$RUNDIR" --seed "$SEED" ${PLAYER_HARD:+--hard} > /dev/null; then
    END_REASON="the session driver could not start the run"
    exit 1
  fi
fi

# The driver bound to this run folder: "./session act ..." is "pnpm play:session act --dir RUNDIR ...".
cat > "$RUNDIR/session" <<WRAPPER
#!/bin/bash
verb=\${1:?usage: ./session show|act|summary|check|replay [options]}
shift
exec "$NODE" "$DRIVER" "\$verb" --dir "$RUNDIR" "\$@"
WRAPPER
chmod +x "$RUNDIR/session"

printf '{ "runner": "codex", "model": "%s", "brief": "newcomer" }\n' "$MODEL" > "$RUNDIR/player.json"

SMOKE=""
if [ -n "${PLAYER_SMOKE_TURNS:-}" ]; then
  SMOKE="
This is a short smoke test of the harness, not a full run. Play until $PLAYER_SMOKE_TURNS of your turns have ended (the encounter screen shows turn $((PLAYER_SMOKE_TURNS + 1))) or the run ends, whichever comes first. Then stop playing, write report.json with outcome \"unfinished\" as the report brief says (cite lines from your short log), and run ./session check until it passes."
fi

PROMPT="You are a playtester for a card game. Read the brief at $BRIEFS/newcomer.md and follow it. When your run ends, follow $BRIEFS/report.md.

The manual: $MANUAL
Your run folder (your working directory): $RUNDIR

The session driver is ./session in your run folder. In the briefs it is written play:session <verb> --dir RUN; here you type ./session <verb> without --dir:
  ./session show
  ./session show --all
  ./session act \"play Jab #2 -> Ragpicker 1; spend Duck #3 + Duck #4\"
  ./session act --brief \"...\"
  ./session summary
  ./session check

If notes.md already exists in your run folder, you are continuing an earlier attempt at this run: read notes.md, then ./session show, and carry on.
Work without asking questions; nobody will answer them. Finish only when report.json passes ./session check.$SMOKE"

EFFORT_ARGS=()
if [ -n "${PLAYER_EFFORT:-}" ]; then EFFORT_ARGS=(-c "model_reasoning_effort=\"$PLAYER_EFFORT\""); fi

# Job control gives Codex its own process group, so the time limit stops all of it.
set -m
codex exec -m "$MODEL" ${EFFORT_ARGS[@]+"${EFFORT_ARGS[@]}"} -c 'notify=[]' \
  -s workspace-write -C "$RUNDIR" --skip-git-repo-check \
  --json -o "$RUNDIR/last-message.md" \
  "$PROMPT" > "$RUNDIR/transcript.jsonl" 2> "$RUNDIR/codex.stderr.log" < /dev/null &
CODEX=$!
set +m
END_REASON="Codex is running (pid $CODEX)"

(
  exec 2> /dev/null
  sleep "$LIMIT"
  touch "$RUNDIR/.timed-out"
  kill -TERM -- "-$CODEX" 2> /dev/null
  sleep 30
  kill -KILL -- "-$CODEX" 2> /dev/null
) &
WATCHDOG=$!

wait "$CODEX"
STATUS=$?
pkill -P "$WATCHDOG" 2> /dev/null
kill "$WATCHDOG" 2> /dev/null
wait "$WATCHDOG" 2> /dev/null

if [ -f "$RUNDIR/.timed-out" ]; then
  END_REASON="stopped at the time limit of ${LIMIT}s (codex exit $STATUS)"
else
  END_REASON="codex exited with status $STATUS"
fi
exit "$STATUS"
