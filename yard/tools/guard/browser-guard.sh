#!/bin/bash
# browser-guard: find and close test browsers this project left open.
#
#   yard/tools/guard/browser-guard.sh report          list them, change nothing
#   yard/tools/guard/browser-guard.sh reap            close the ones over the limits, list the rest
#   yard/tools/guard/browser-guard.sh watch [SECS]    reap every SECS (default 300) until stopped
#
# Why (2026-12-05): a headless page left open on a fight screen held 6 to 10 cores, and an agent that
# was stopped left its browser and its server running with no parent. A rule to close a browser does
# not reach an agent that died, so this checks the process list instead.
#
# What counts: a headless test browser, a browser driver, a test server, or a node process run from a
# look's tools folder (yard/notes/*-tools), whose working directory is in one of this repository's worktrees
# (other projects' processes are never touched). The worktrees are read from git (`git worktree list`, from
# this script's own folder), so no machine's paths are written here; YARD_GUARD_ROOT names one folder instead.
# A copy run from outside the repository (an hourly job's copy in a bin folder) finds no worktree: give its job
# YARD_GUARD_ROOT, the folder that holds the worktrees, or it exits 2 every hour and closes nothing.
# Limits: a detached one (its launcher is gone, parent pid 1) older than DETACHED_MIN minutes (default 60),
# or any one older than MAX_MIN minutes (default 120). A graphics-loop run takes minutes, so both are generous.
set -u
HERE="$(cd "$(dirname "$0")" && pwd -P)"
if [ -n "${YARD_GUARD_ROOT:-}" ]; then
  ROOTS="$YARD_GUARD_ROOT"
else
  ROOTS="$(git -C "$HERE" worktree list --porcelain 2>/dev/null | sed -n 's/^worktree //p')"
fi
if [ -z "$ROOTS" ]; then echo "browser-guard: no worktree of this repository found (run it from inside one, or set YARD_GUARD_ROOT)" >&2; exit 2; fi
# Whether a folder is one of the roots or inside one.
under() {
  local d="$1" r
  while IFS= read -r r; do
    [ -z "$r" ] && continue
    case "$d" in "$r"|"$r"/*) return 0;; esac
  done <<<"$ROOTS"
  return 1
}
DETACHED_MIN="${DETACHED_MIN:-60}"
MAX_MIN="${MAX_MIN:-120}"
mode="${1:-report}"

minutes() { # etime ([[dd-]hh:]mm:ss) -> whole minutes
  local t="$1" d=0 h=0 m=0
  case "$t" in *-*) d="${t%%-*}"; t="${t#*-}";; esac
  IFS=: read -r a b c <<<"$t"
  if [ -n "${c:-}" ]; then h=$a; m=$b; else m=$a; fi
  echo $(( 10#$d * 1440 + 10#$h * 60 + 10#$m ))
}

scan() {
  local reap="$1" found=0
  # Top-level browser processes (no --type=), held-browser drivers and the e2e server.
  while read -r pid ppid etime pcpu cmd; do
    case "$cmd" in
      *--type=*|*crashpad*) continue;;  # a browser's own helpers: its main process stands for them
      /bin/*sh\ *|*/zsh\ *|*/bash\ *|sh\ *|bash\ *|zsh\ *) continue;;  # a shell whose command text names a browser is not one
      *chrome-headless-shell*|*ms-playwright*chrom*|*driver.mjs*|*e2e/serve.ts*) ;;
      node\ *) ;;  # kept only when it runs from a look's own tools folder (below)
      *) continue;;
    esac
    local cwd; cwd="$(lsof -a -d cwd -p "$pid" -Fn 2>/dev/null | sed -n 's/^n//p' | head -1)"
    under "$cwd" || continue
    # A plain node process counts only when it runs from a look's tools folder (yard/notes/*-tools):
    # a stopped look left its brain.ts running for 7 hours (2026-12-05).
    case "$cmd" in node\ *) case "$cwd" in */notes/*-tools*) ;; *) continue;; esac;; esac
    found=1
    local age; age="$(minutes "$etime")"
    # The whole tree's CPU, since the cost is in the browser's GPU child.
    local cpu; cpu="$(ps -Ao ppid=,pcpu= | awk -v p="$pid" '$1==p {s+=$2} END {printf "%.0f", s+0}')"
    local why=""
    [ "$ppid" = "1" ] && [ "$age" -ge "$DETACHED_MIN" ] && why="detached for ${age} min"
    [ "$age" -ge "$MAX_MIN" ] && why="open for ${age} min"
    local what="${cmd:0:60}"
    if [ -n "$why" ] && [ "$reap" = "1" ]; then
      pkill -P "$pid" 2>/dev/null; kill "$pid" 2>/dev/null; sleep 1; kill -9 "$pid" 2>/dev/null
      echo "$(date -u +%FT%TZ) closed pid $pid ($why; children at ${cpu}% CPU) $what [$cwd]"
    else
      echo "$(date -u +%FT%TZ) open   pid $pid (${age} min, parent $ppid, children at ${cpu}% CPU${why:+; OVER: $why}) $what [$cwd]"
    fi
  done < <(ps -Ao pid=,ppid=,etime=,pcpu=,command=)
  [ "$found" = "0" ] && [ "$mode" != "watch" ] && echo "$(date -u +%FT%TZ) no test browser, driver or test server of this project is running"
  return 0
}

case "$mode" in
  report) scan 0;;
  reap) scan 1;;
  watch) every="${2:-300}"; while true; do scan 1; sleep "$every"; done;;
  *) echo "usage: $0 report|reap|watch [seconds]" >&2; exit 2;;
esac
