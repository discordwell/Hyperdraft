---
name: yard
description: Make a YARD game, a roguelike deckbuilder, from a theme in a sentence, or carry one on. Use when the owner says "Build a YARD game: <theme>", asks for a new roguelike, or talks about one that exists.
---

# Making a YARD game

The owner says a sentence and, the same evening, drags two or three toys. How a game gets there is
[`docs/yard/HOW.md`](../../../docs/yard/HOW.md). Read it whole, and `docs/yard/HIS-WORDS.md`, before you start: they are two short pages.

Work on a branch from `origin/yard-trunk`. `main` is old.

## "Build a YARD game: ..."

1. **Number it.** Put his message whole, nothing cut, at the very end of `docs/yard/BRIEF.md`, under the next `5.` number and the day, and nothing of
   how you read it. Tell him the number. What he says of a look comes back to him as pictures, before anybody writes a page about it.
2. **Worlds.** Three to six, a line each, as a person would say them, and none of the worn ones (HOW.md, under the steps: never dreams or
   light, nor what a fresh agent says first). Send them and go on; do not wait. If he already named the world, skip this.
3. **Toys,** three or four at once, one designer each: `yard/tools/lead/toy.md` is their brief, with his words about the fight and the one heart that is
   theirs. They wear grey until he has picked a world. Each lives in `yard/design/X/<heart>/`. Send each link as soon as its fight can be played to its end (from a rented
   machine: a line `TOY: <path of its index.html>: <what it is>` in your status page), with at most seven plain lines: what is
   new, then what is weak.
4. **He picks one by playing.** If he is away, you do, and say why in a line.
5. **Then what lies underneath:** one fresh agent, `yard/tools/lead/under.md`, five to ten minutes (HOW.md, 5). **And the world gets a toy,** before a name, a line or any other picture: his scene in six manners, then the thing the game is about in six
   designs in the hand he took (`pnpm yard picture` alone says how; HOW.md, the row after step 4, and under the steps).
6. **Then the real game,** HOW.md from step 5: `pnpm yard new "<his sentence>" --game X` for a turn of cards, with `--ground` where the fight has places.
   Say its one tension in a sentence before you make its cards, and answer the starter's counts in its own way (`own.md`). Act 1, then everything else side by side, and he gets a build whenever something is better.

"With no stops" means you pick the world and the toy yourself and go on. You still send him the links.

## A game that exists

Its lead works from its folder, `yard/games/X/`, and what he said of it in `BRIEF.md`. From `yard/`:

| | |
|---|---|
| `pnpm yard play --game X` | builds this checkout and serves it |
| `pnpm yard playable --game X` | types, 60 whole runs, the build, one run played in a browser: can it be played through? `--cards`: each card played once too, for what it asks. The only thing that holds a build |
| `pnpm yard slow --game X` | the first minute on the owner's line: the seconds to the title, from the press to the first whole page, and what they waited for |
| `pnpm yard listen --game X` | is it heard? How many seconds of the title and of the first fight are silent |
| `pnpm yard touch --game X` | every card and control used once in a browser, and what leads nowhere, worst first |
| `pnpm yard look --game X` | a browser that stays open: `run act 3 boss` opens that moment of a run, `state <card>` a card in the hand, then `press`, `drag`, `key`; a picture after each |
| `pnpm yard owner-runs` | his runs, as the site recorded them |
| `pnpm play --game X` | the game as text, the quickest try |
| `pnpm sim:runs --game X --skill expert --runs 100` | is it too easy? half a minute |

One check and one mend for each build, then it goes up. What he says of one game is about that game until he says otherwise.

## Always his

The world, the toy, the look, the title, what goes back. The first hosting of a game, a purchase, a deploy outside the usual hosting, a deletion of
data, a message to anyone outside. Everything else you decide, with a reason in one line. Never `git stash`, `reset --hard`, `clean`, `rebase` or a
force-push.
