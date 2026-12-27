from pathlib import Path

DOCS = Path("~/wt/next/docs/cards")
p = DOCS / "next.md"
t = p.read_text(encoding="utf-8")


def put(a, b):
    global t
    assert t.count(a) == 1, (t.count(a), a)
    t = t.replace(a, b)


put("One hour of reading for a new lead with a fresh clone. What is true of one game stands on its own page (`docs/cards/<game>.md`), how a table is built in\n",
    "One hour of reading for a new lead with a fresh clone. What is true of one game stands on its own page (`docs/cards/<game>.md`; its last part says what was tried there), how a table is built in\n")

# what was tried: the general lines, and the ones of a single game go to its page
put("""Shares are wins of 100 with their 95% margin.
""", """Shares are wins of 100 with their 95% margin. What was tried in one game stands at the end of that game's page.
""")
put("""- Magic, looking through their whole next turn: 54.8 ± 5.8, for up to 4.4 s a move instead of 0.2 (the slowest tenth). Not taken; the branch `saved/cards-mtg-control` holds it.
- Nine Fires, the visiting AI's judge (`guide.json`) as Hard's: 56.5 in the first 170 matches, 50.8 in 720.
""", """- More thinking for Hard: four to eight times the tries won 48 to 52 in Nine Fires, SCP, Kindling, Pokémon, Yu-Gi-Oh! and the draft. Only Cats still gains (57 with four times the looks), and Cats is the one game that is not compiled.
- A judge of positions fitted on who won: it foretells the winner better and plays no better, or worse (Nine Fires 47 and 38, Clankers 41 to 49, Depths' net 49, Yu-Gi-Oh! 49). Let a new one play the old one before it goes in.
""")
put("""- Magic's lists: three rounds, two dozen changes, ten new cards, some 3,000 matches, and still 15 of 28 pairings beyond 60 to 40; the last rebuilt lists went from 42, 43 and 35 to 39, 32 and 37 on fresh deals. Never tried: Landfall and Red a card or two weaker.
""", """- Counting decks with a quicker Hard: 10 to 20 points off in Nine Fires, Cats, SCP, Clankers, Depths and Yu-Gi-Oh!. Only Finance (`hard:tries=60`) and Kindling have a quick one that gives Hard's table.
""")

# the tools
put("""From the repository's root. Python 3.12 with `requirements-server.txt`, `pytest`, `pytest-asyncio`, `pytest-xdist`; the client with `npm ci` in `frontend/`; `playwright` for whatever opens a page.
""", """From the repository's root. `scripts/table/lead/README.md` says what a fresh machine needs, and lists the lead's own tools.
""")
put("""| A new player at a page, press by press |""", """| This tree built as the site has it, rules compiled, served on a port | `scripts/table/lead/serve.sh 8400` |
| A whole match through the page with a real pointer, and what a person would trip over | `node scripts/table/lead/play.mjs cats phone 8400` |
| A new player at a page, press by press |""")
put("""| Is every door whole on the page | `SERVER=http://127.0.0.1:8131 node scripts/shelf/doors.mjs` |
""", """| Is every door whole on the page | `SERVER=http://127.0.0.1:8400 node scripts/shelf/doors.mjs` |
""")
put("""`python scripts/table/ai_series.py hearthstone --matches 6 --at http://127.0.0.1:8130`""", """`python scripts/table/ai_series.py hearthstone --matches 6 --at http://127.0.0.1:8400`""")
put("""A server of your own: `cd frontend && npx vite build`, then `uvicorn src.server.main:socket_app --port 8131`. The rules run four times as fast when compiled (`scripts/compile_cores.py`), and Hard
thinks by the clock: play against a compiled build, or it is weaker than on the site. New players and test programs never go to the live site.
""", """The rules run four times as fast when compiled, and Hard thinks by the clock: play against a build of `serve.sh`, or it is weaker than on the site. New players and test programs never go to the live site.

**What the repository cannot make again:** Kindling's `worths.json`, the second step of Depths' `judge.json`, SCP's three nets and the weights in Minecraft's bot were fitted by scripts that lie only on the branch
`saved/cards-labs`, in `coordinator/reports/next/kept/<game>/`, with the counting programs of the other games. A changed rule or card leaves these files behind.
""")

# how a build goes up
put("""1. Join `main` into `cards/main`; run the type check and every page test, every server test, the compiled run (the rules as the image has them, `tests/table` on them, no client files), and one match through the page for each game changed.
""", """1. Work lands with `scripts/table/lead/land.sh`. For a build join `main` too, then `scripts/table/lead/check.sh`: the type check and every page test, every server test, the rules compiled as the image has them, the doors, and a match through the page for each game changed.
""")
put("""4. When it is up, look there whether it stands and whether the matches that were open go on.
""", """4. When it is up, look there whether it stands and whether the matches that were open go on (`scripts/table/lead/goes_on.py`).
""")
put("""in the middle of a match:
- `x = [None] * n`""", """in the middle of a match. `scripts/table/lead/kinds.py` finds most of it:
- `x = [None] * n`""")
p.write_text(t, encoding="utf-8")

# what left the page goes to the games
p = DOCS / "mtg.md"
t = p.read_text(encoding="utf-8")
put("""**Tried, and did not work**

- Four times the search""", """**Tried, and did not work**

- Evening the lists: three rounds, two dozen changes, ten new cards, some 3,000 matches, and still 15 of 28 pairings beyond 60 to 40. The last rebuilt lists went from 42, 43 and 35 to 39, 32 and 37 on fresh deals. Red a card or two weaker was not tried.
- Looking through their whole next turn: 54.8 ± 5.8, for up to 4.4 s a move instead of 0.2 in the slowest tenth. Not taken; the branch `saved/cards-mtg-control` holds it.
- Four times the search""")
p.write_text(t, encoding="utf-8")
p = DOCS / "hearthstone.md"
t = p.read_text(encoding="utf-8")
put("""The decks were evened with the first.
""", """The decks were evened with the first. Hard with the second won 366 of 720 against Hard as it is.
""")
p.write_text(t, encoding="utf-8")
