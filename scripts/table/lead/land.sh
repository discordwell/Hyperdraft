#!/bin/bash
# land.sh   Joins the branch you stand on into cards/main and pushes both. Everything has to be committed. It merges cards/main in first and asks whether the two
# halves still go together: does the server import, does the client type-check, does nothing throw once compiled (kinds.py). If not, nothing is pushed.
# Tests that hold the client's words against the rules are only told about: what is red there is mended next, or it holds the build down.
#   DRY=1   all of it but the push.   Nobody pushes main: that is what is deployed.
set -eu
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd); cd "$here/../../.."
branch=$(git branch --show-current); [ -n "$branch" ] && [ "$branch" != main ] || { echo "Stand on a branch of your own."; exit 1; }
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "Commit first:"; git status --short | head; exit 1; }
# A file that others import and that was never added is green here and breaks everybody else (kit/tug.ts, 2026-12-29).
left=$(git ls-files -o --exclude-standard -- frontend/src src | while read -r f; do n=$(basename "${f%.*}"); ! git grep -qE "(from|import\()[ ]*['\"][^'\"]*/$n['\"]|(from|import) [a-zA-Z_.]*\b$n\b" -- frontend/src src || echo "$f"; done)
[ -z "$left" ] || { echo "Imported, and not in the repository (git add):"; echo "$left"; exit 1; }
exec 7> "$(git rev-parse --path-format=absolute --git-common-dir)/land.lock"; flock 7  # one at a time, of all worktrees of this clone
git fetch -q origin cards/main main
GIT_LFS_SKIP_SMUDGE=1 git merge -q --no-edit origin/cards/main || { echo "A conflict with cards/main. Resolve it here, commit, and land again:"; git diff --name-only --diff-filter=U; exit 1; }

gone=$(git diff --name-only --diff-filter=D origin/main...HEAD -- src/cards data assets)
[ -z "$gone" ] || { echo "NOTE: these files of cards, decks or data are gone; the cards in them have to live on in another file:"; echo "$gone" | head; }
said=$(mktemp -d); trap 'rm -rf "$said"' EXIT
mine=$(git diff --name-only origin/cards/main...HEAD)
games=$(sed -nE 's#^frontend/src/(table/games|wiki/looks)/([a-z]+).*#\2#p' <<< "$mine" | sort -u)
wiki=$(grep -E '^(src/wiki|frontend/src/wiki/looks)/' <<< "$mine" | grep -oE 'cats|clankers|depths|draft|finance|hearthstone|kindling|minecraft|mtg|pokemon|scp|yugioh' | sort -u | paste -sd' ' | sed 's/ / or /g' || true)
advice() {
  local ids red=0; ids=$([ -z "$games" ] || python "$here/reads_client.py" $games)
  [ -z "$ids" ] || timeout 100 python -m pytest -q -n 3 $ids || red=1
  # Three times in one night a landing left a page test red that every other landing then met: what every game promises is asked whenever the client has changed.
  if grep -q '^frontend/src/' <<< "$mine"; then
    (cd frontend && timeout 100 npx vitest run --testTimeout=60000 src/table/every-game.test.tsx src/table/sheets.test.ts $(for g in $games; do echo "src/table/games/$g/"; done) 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | sed -nE 's/^ +(×.*)/FAILED \1/p; s/^ +(Tests .*)/\1/p'; exit "${PIPESTATUS[0]}") || red=1
  fi
  [ -z "$wiki" ] || timeout 100 python -m pytest -q -n 2 -k "$wiki or who_asks_finds" tests/wiki || [ $? = 5 ] || red=1  # 5: no test of that name
  return $red
}
python -c "import src.server.main" > "$said/server" 2>&1 & server=$!
"$here/types.sh" > "$said/types" 2>&1 & types=$!
python "$here/kinds.py" > "$said/kinds" 2>&1 & kinds=$!
advice > "$said/advice" 2>&1 & advice=$!
no() { echo "$2"; head -30 "$said/$1"; echo "Nothing is pushed."; exit 1; }
wait $server || no server "The server does not import."
wait $types || no types "The client does not type-check."
wait $kinds || no kinds "Compiled, as on the site, these lines throw in the middle of a match:"
wait $advice || { echo "NOTE: red, and it lands all the same (a picture that is not checked out here is no fault):"; grep -E '^(E  |FAILED|ERROR)' "$said/advice" | cut -c1-300 | head -12; }
bare=$(git diff -U0 origin/cards/main...HEAD -- tests | grep -E '^\+.*["/]frontend["/]' | grep -vE 'client_source|recorded/' | head -5 || true)
[ -z "$bare" ] || { echo "NOTE: these new lines of tests read the client's files by path. Where the compiled rules are tested there is no client: client_source(...) of tests/client.py skips there."; echo "$bare"; }
[ -z "${DRY:-}" ] || { echo "it would land $(git rev-parse --short=10 HEAD)"; exit 0; }
git push -q origin HEAD:refs/heads/cards/main
[ "$branch" = cards/main ] || git push -q origin "$branch"
echo "landed $(git rev-parse HEAD)"
