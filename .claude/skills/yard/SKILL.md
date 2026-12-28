---
name: yard
description: Make a YARD game, a roguelike deckbuilder, from a theme in a sentence, or carry one on. Use when the owner says "Build a YARD game: <theme>", asks for a new roguelike, or talks about one that exists.
---

# Making a YARD game

The owner says a sentence and, within the hour, drags the first toys. How a game gets there, step by step, is
[`docs/yard/HOW.md`](../../../docs/yard/HOW.md). Read it whole before you start, with `docs/yard/HIS-WORDS.md` and the one page of what comes back,
`docs/yard/AGAIN.md`. This page has only what those do not: files, commands, and what is always his.

Work on a branch from `origin/yard-trunk`. `main` is old.

**A message of his goes on whole, without your reading of it,** in the minute it comes: to whoever can carry it out (`yard/tools/lead/order.md` is the form), to the end of
`docs/yard/BRIEF.md` under the next `5.` number with the day, and into the game's `own.md`. What you add is a question or an idea, marked as yours. In the
repository, which is public, what is private in it and how he plays is left out and marked "[...]".

**Before he sees a thing:** `python3 yard/tools/lead/cold.py PAGE.png ...`, a minute or two. Never an agent of your own session for that: it knows his last remark.

## "Build a YARD game: ..."

| Step of HOW.md | Its file or command |
|---|---|
| 1. The sentence | `BRIEF.md` and `yard/games/X/own.md`; tell him the number |
| 2. World and story | `yard/tools/lead/under.md`, his message in its place, started by `python3 yard/tools/lead/cold.py --order FILE`; kept as `yard/games/X/under.md`. The telling at its head goes to him within half an hour |
| 3. Toys | `yard/tools/lead/toy.md` for each designer; each toy lives in `yard/design/X/<heart>/`. From a rented machine a line in your status page: `TOY: <path of its index.html>: <what it is>` |
| 3. The frame beside them | `pnpm yard new "<his sentence>" --game X`, with `--ground` where the fight has places |
| After 4: the world gets a toy | `pnpm yard picture`; called without anything it says how |
| 5 and 6. The fight, Act 1 | its one tension in a sentence before its cards, and the starter's counts answered in its own way (`own.md`) |

"With no stops" means you pick the world and the toy yourself and go on. You still send him the links.

## A game that exists

Its lead works from its folder, `yard/games/X/`, and what he said of it in `BRIEF.md`. From `yard/`:

| | |
|---|---|
| `pnpm yard play --game X` | builds this checkout and serves it |
| `pnpm yard playable --game X` | types, 60 whole runs, the build, one run played in a browser: can it be played through? The only thing that holds a build. It also says of each page, at 1728x934, 1280x720 and 844x390, which words lie over words, what covers a word or a button and what runs off the page, each with a picture. With `--cards` each card is played once too, for what it asks |
| `pnpm yard slow --game X` | the first minute on the owner's line: the seconds to the title, from the press to the first whole page, and what they waited for. The goal is three and five, and nothing seen half |
| `pnpm yard listen --game X` | is it heard? How many seconds of the title and of the first fight are silent. A game that wants none on a page says so (`GameAudio.bed` answers null) |
| `pnpm yard hand --game X` | its hand with 5, 8, 10 and 12 cards and every list it has, pointed along: what is covered, cut, too small or jumps, in ten lines and one sheet |
| `pnpm yard touch --game X` | every card and control used once in a browser, and what leads nowhere, worst first |
| `pnpm yard look --game X` | a browser that stays open: `run act 3 boss` opens that moment of a run, `state <card>` a card in the hand, then `press`, `drag`, `key`; a picture after each |
| `pnpm yard film games <address> <the last build's>` | two builds side by side, page by page, as one goes up; with nothing named, all games side by side |
| `pnpm yard film seams X` | how it opens and how its fights and its runs end, both sides of each break photographed, and what somebody who knows nothing says has just happened. After each change to a page of the story, a boss or an end; one part alone: `film seams X opening`; the page after every boss of every act: `film seams X bosses`; a whole run, page by page: `film seams X run` |
| `pnpm yard art people X [NAME]` | all pictures of the game on sheets, by who is in them, whoever is named nowhere first. After a figure is changed, and with `film seams X run` after a round of pictures |
| `pnpm yard owner-runs` | his runs, as the site recorded them |
| `pnpm play --game X` | the game as text, the quickest try |
| `pnpm sim:runs --game X --skill expert --runs 100` | is it too easy? half a minute |

One check and one mend for each build, then it goes up. What he says of one game is about that game, until it comes back in a second one (`AGAIN.md`).

## Always his

The world, the toy, the look, the title, what goes back. The first time a game goes on the public site, a purchase, a deploy outside the usual hosting, a deletion of
data, a message to anyone outside. Everything else you decide, with a reason in one line. If he has not answered when the next step could begin, you pick and go on, and
his page stays open. Never `git stash`, `reset --hard`, `clean`, `rebase` or a force-push.
