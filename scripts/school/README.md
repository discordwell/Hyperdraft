# The school

Agents that have never seen one of our card games sit down and learn it, match after match, against our own bot. What they may keep from match to match is what is tried out; what each turn of
theirs gave away is what is measured; what they came to believe is tested by program. One evening a game, for any of the twelve. What came out so far: `docs/school/index.html`; what others found before: `docs/school/READING.md`.

A learner gets the rules as our wiki tells them, its deck's list, and the board in words with `look`, `try_moves` and `play`. It gets no `think`, no weighed lines, no handbook. It is a headless `claude` with an empty memory and no
settings, so nothing of the one who starts it leaks in.

## An evening

Once: `scripts/table/lead/README.md` (Python, the compiler), then `BUILD=1 scripts/table/lead/serve.sh` and `ln -sfn FOLDER ~/hands/school/rules`, so that the rules are compiled and stay the same all evening. Runs lie in `~/hands/school/<run>`.

| What | Command (`python scripts/school/...`) | How long |
|---|---|---|
| Let them play | `play.py fires-1 --game hearthstone --deck Hunter --foes Priest,Rogue --ways none,notes,review,practice --learners 6 --matches 20` | 50 minutes; 270 MB a learner, hardly any processor |
| What each turn cost | `measure.py fires-1` | 10 to 15 seconds of one core a match |
| Our own bots on the same scale | `measure.py --bots hearthstone Hunter Priest,Rogue` | |
| The curves | `curve.py fires-1` | at once |
| Is the scale true? | `proof.py fires-1` | 15 minutes on three cores |
| What is a page worth, on the same turns for everybody | `exam.py fires-1 --make 64`, then `--pages none,review@5,review@20` | 10 seconds a turn; `--model` for a smaller one |
| The beliefs, tested | `bank.py fires-1 --turns 500`, `bank.py fires-1 --start`, then `claims.py fires-1` | 4 seconds of a core a turn |
| A belief held for whole matches | `bound.py fires-1 "face"` | |
| Do they do what their page says | `followed.py fires-1 none tested handbook` | at once |
| How much of what they give away can be said in a rule | `sayable.py fires-1` | a minute |
| The turn that lost a match, found quickly | `dearest.py fires-1` | 0.75 seconds of a core a turn |
| Turns worth showing | `moments.py fires-1` | at once |
| A learner's turn on the real board | `onto.py fires-1 review-1 3 --turn 7`, then `node shoot.mjs http://127.0.0.1:8400/play/ID out.png` | |
| The page | `draw.py docs/school/words.json docs/school/index.html` | |

Every command goes on where it stood when it is given again; only two `play.py` at once must not share a learner (`--first`).

## A new game

`play.py`, `measure.py`, `exam.py` and `bank.py` need nothing. Worth adding: its kinds of move in `PARTS` (`measure.py`), so that one sees in what somebody got better; and `claims_<game>.py`, written after reading the learners' pages.

## What to know

- **`dearest.py` stays as it is,** and so do `decisions`, `same` and `turns`, which it uses: the card games may put it on the page after a match (29 December 2026; it waits for the owner's word).

- **Compare ways, not numbers.** The scale runs a few points high: the judge that names the best line is asked again what it is worth. The order holds (`proof.py`).
- **A match is noise.** Ways are compared on the same deals, and even so a difference of 1.5 wins of 100 a turn takes some sixty matches a way. The exam sees finer.
- **Only open turns count.** In a lost match nothing costs anything any more.
- The bot thinks without a clock here (`run.no_clock`): a full machine makes it slower and not weaker.
