#!/bin/bash
# check.sh [GAME...]   What a build is asked before it is named. At the end one line a part, green or red; exit 1 if one is red. Nine minutes with two games, one part at a time.
#   gone       names gone from src/cards against origin/main, and the three test files the deploy runs by name
#   client     the type check and every page test
#   server     every server test (the roguelikes' only if scripts/roguelike changed)
#   build      the client and the compiled rules, as serve.sh makes them
#   compiled   kinds.py; the compiled rules with no client beside them, as in the image: tests/table, and each game's match taken over from the plain form
#   doors      every door whole on the page
#   weigh      how much somebody has to fetch on the way into these games, on a phone's line, against what is meant (`weigh.json`): advice, never red
#   play-GAME  a match through the page, desk and phone by turns: the games named, or those whose files changed against origin/main; with the shared frame six more by lot
# What each part said lies in HANDS/check/<commit>, the pictures of the matches in shots/ there.
#   ONLY="gone client"   only these parts ("play": the matches).   PORT=8461: where the build is served meanwhile.   PLAYWRIGHT_FROM: see browse.mjs
# A match that is red: look at its picture first. On a crowded machine a page is late, and a page test that timed out passes alone.
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd) top=$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)
cd "$top" || exit 1
changed() { git diff --name-only origin/main...HEAD; git status --porcelain | cut -c4-; }

if [ "${1:-}" = --part ]; then
  set -e
  case $2 in
  gone)
    for f in test_client_pages test_no_agents_for_visitors test_deck_ids; do [ -e tests/server/$f.py ] || { echo "tests/server/$f.py is gone, the deploy refuses the build"; exit 1; }; done
    python "$here/names_gone.py";;
  client)
    "$here/types.sh"; cd frontend
    npx vitest run --maxWorkers=4 --minWorkers=1 --testTimeout=60000 --hookTimeout=90000;;
  server)
    not=(); changed | grep -q '^scripts/roguelike/' || not=(--ignore=tests/test_publish.py --ignore=tests/test_server_roguelike.py --ignore=tests/test_build_yard.py)
    python -m pytest -q -n 4 tests "${not[@]}";;
  build) BUILD=1 "$here/serve.sh";;
  compiled)
    python "$here/kinds.py"
    bare=$(mktemp -d); trap 'rm -rf "$bare"' EXIT
    cp -r src tests data scripts docs pytest.ini Dockerfile "$bare/"; cp -r "$3/compiled/." "$bare/"
    python -m tests.table.forms write "$bare/forms"
    cd "$bare"; python scripts/compile_cores.py --try; python -m tests.table.forms read forms
    python -m pytest -q -n 5 --deselect tests/table/test_lessons.py::test_every_game_has_a_tutorial tests/table tests/draft/test_run.py tests/server/test_matches_outlive.py;;
  esac
  exit
fi

out=${HANDS:-$HOME/hands}/check/$(git rev-parse --short=10 HEAD) port=${PORT:-8461}
mkdir -p "$out"; [ -n "${ONLY:-}" ] || rm -f "$out"/*.txt "$out"/*.exit  # with ONLY other parts of the same build may be under way in this folder (2026-12-29)
wanted() { [ -z "${ONLY:-}" ] || [[ " $ONLY " == *" $1 "* ]]; }
said() { local name=$1; shift; "$here/heavy.sh" "$@" > "$out/$name.txt" 2>&1; echo $? > "$out/$name.exit"; }

git fetch -q origin main
for part in gone client server; do wanted $part && said $part "$here/check.sh" --part $part & done
if wanted compiled || wanted doors || wanted play || wanted weigh; then
  said build "$here/check.sh" --part build; at=$(tail -1 "$out/build.txt")
  if [ "$(cat "$out/build.exit")" = 0 ]; then
    wanted compiled && said compiled "$here/check.sh" --part compiled "$at" &
    if wanted doors || wanted play || wanted weigh; then
      AT=$at MATCHES=$out/matches "$here/serve.sh" "$port" > "$out/served" 2>&1 || cat "$out/served"
      games=("$@")
      if [ $# = 0 ]; then
        files=$(changed); every=(cats hearthstone pokemon mtg yugioh depths scp clankers finance minecraft kindling draft)
        declare -A also=([cats]='|src/(ai|engine)/cat_house' [hearthstone]='|src/cards/hearth/' [mtg]='|src/decks/|frontend/src/table/magic/' [draft]='|src/cards/cube/|frontend/src/table/magic/')
        for g in "${every[@]}"; do
          grep -qE "^(frontend/src/table/games/$g/|src/(ai|cards|engine)/$g|src/table/games/_?$g${also[$g]:-})" <<< "$files" && games+=("$g")
        done
        if grep -qE '^(frontend/src/table/([^/]*|kit/.*|audio/.*)|src/table/[^/]*)$' <<< "$files"; then
          mapfile -t more < <(printf '%s\n' "${every[@]}" | grep -vxF "$(printf '%s\n' "${games[@]}")" | shuf -n 6); games+=("${more[@]}")
        fi
      fi
      cd "$out" || exit 1
      wanted doors && SERVER=http://127.0.0.1:$port said doors bash -c "cd '${PLAYWRIGHT_FROM:-$PWD}' && node '$top/scripts/shelf/doors.mjs'" &
      sizes=(phone desk) n=0
      wanted play && for g in "${games[@]}"; do size=${sizes[++n % 2]}; said "play-$g" node "$here/play.mjs" "$g" "$size" "$port" & done
      wait
      if wanted weigh; then # alone, when the matches are through; and scripts and styles pressed, as the image has them
        node "$top/frontend/press.mjs" "$at/frontend/dist/assets" > /dev/null
        BUDGET=1 said weigh node "$here/weigh.mjs" "$port" $(printf '%s\n' "${games[@]}" | grep -vx draft); echo 0 > "$out/weigh.exit"
      fi
      "$here/serve.sh" stop "$port"
    fi
  fi
fi
wait

red=0
for e in "$out"/*.exit; do
  name=$(basename "$e" .exit); wanted "${name%%-*}" || continue; told=$out/$(basename "$e" .exit).txt
  last=$(sed 's/\x1b\[[0-9;]*m//g' "$told" | grep -E '^ +Tests |passed|failed|names gone|"wrong"|cut|^/.*/serve/' | tail -1 | cut -c1-300)
  if [ "$name" = weigh ]; then grep -E '^ADVICE|within what is meant' "$told" | sed 's/^/advice  weigh  /' | cut -c1-420
  elif [ "$(cat "$e")" = 0 ]; then echo "green  $name  $last"; else
    red=1; echo "RED    $name  $last"
    why=$(sed 's/\x1b\[[0-9;]*m//g' "$told" | grep -E '^(FAILED|ERROR|E  )|FAIL |error TS|is gone|: error:|not a function' | sort -u | head -8)
    [ -n "$why$last" ] || why=$(tail -4 "$told")
    [ -z "$why" ] || cut -c1-240 <<< "$why" | sed 's/^/         /'
  fi
done
echo "all of it: $out"
exit $red
