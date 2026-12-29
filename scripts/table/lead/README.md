# The lead's tools

What whoever leads the card games uses in the first two hours: play a match by program, serve a build, check it, join a branch. Each file's head says the rest.
Which game stands where, and what a build is asked for, is in `docs/cards/next.md`.

**Once on a fresh machine** (Linux; Python 3.12, Node 20 or later, a C compiler for the compiled rules):

```bash
python3.12 -m venv ~/venv && . ~/venv/bin/activate       # and this again in each new shell
pip install -r requirements-server.txt pytest pytest-asyncio pytest-xdist
(cd frontend && npm ci)
mkdir -p ~/tools && (cd ~/tools && npm init -y && npm i playwright && npx playwright install --with-deps chromium)
export PLAYWRIGHT_FROM=~/tools
git lfs pull                                              # the paintings, 2.7 GB; without them a board shows cards with no picture
```

`HANDS` (`~/hands`) is the folder for what is not in the repository: builds, matches, compiled rules, results. A build is 200 MB; old ones in `HANDS/serve` may go.

| Tool | What for |
|---|---|
| `serve.sh [PORT]` | builds this tree with the rules compiled and serves it; open matches go on. The first build takes two minutes, a later one less |
| `play.mjs GAME [desk\|phone\|side] [PORT]` | plays a match through the page with a real pointer and says what a person would trip over |
| `finger.mjs PORT [side\|phone] GAME...` | with a real finger: a card pulled out from under an open description comes along, goes back over the hand and is played over a place; and the words of a long box, the list of what happened and a choice of many cards still roll. A page test hears only the events it makes itself, and called green what hung in the air on a phone |
| `films.sh GAME "WHAT SIZE" ...` | builds and serves this tree, films the door, the middle and the end of a match at the sizes named, three at a time, and lays the films out |
| `near_end.py GAME` | lays down a match as it stood one turn before somebody won it, so that the winning blow, the last page and the way into the next match can be filmed (`MATCH=<id> FILM=1` before `play.mjs`; `DOOR=1 FILM=1` films from the door on) |
| `mtg_scene.py YOURS THEIRS --you JSON --foe JSON`, `scene.mjs MATCH SIZE OUT STEP...` | lays any position of Magic down as a match; films what a hand does in a match (`'drag:Shock>them'`), of any game |
| `sheet.py FOLDER` | lays out a film that `play.mjs` made with `FILM=1`: the pictures of each move and the sounds under them |
| `check.sh [GAME...]` | everything a build is asked before it is named, green or red a line |
| `land.sh` | joins the branch you stand on into `cards/main`, if the two go together |
| `goes_on.py open\|check` | before and after a deploy: do the open matches go on |
| `own_words.py OLD NEW`, then `--live "SENTENCE"` | a sentence only the new build has, and whether the live site shows it: so one knows that a deploy is through |
| `heavy.sh COMMAND` | three heavy things at a time on this machine; the others wait |
| `wander.py GAME` | two who choose at random play match after match and every board is drawn: positions that cannot be drawn, moves that break the match or never come back |
| `kinds.py` | lines that run as plain Python and throw once compiled |
| `names_gone.py` | names gone from `src/cards`; the deploy refuses more than 30 |
| `reads_client.py GAME...` | the Python tests that read these games' client |

The rest belongs to these: `browse.mjs` (a page at one of the four sizes, for a script of your own), `film.mjs`, `cores.py`, `types.sh`.

**Beside them, in their own places:** `scripts/ci_quick.sh GAME` (one game's server tests), `scripts/yardstick.py` (which deck wins), `scripts/table/count.py` (what whole matches say of a game's balance), `scripts/table/hands` (a new player at the page),
`scripts/shelf/doors.mjs` (is every door whole), `scripts/shelf/shoot.mjs` (the pictures on the front page), `frontend/hear.mjs` (a game's sounds as pictures and numbers),
`scripts/engine/same_games.py` (did a change leave the rules as they were).
