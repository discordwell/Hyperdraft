# The games

`pnpm yard new "<one sentence>" --game <id>`, run from `yard/` as every command here is, makes one that plays at an address at once, a fight of
cards on a table; with `--ground`, one whose fight has places ("A game with rules of its own", below). The road is `docs/yard/HOW.md`; this page
says where things are.

## The files of a game

| File | What is in it |
|---|---|
| `own.md` | his message, whole; then the game's one tension, and what it does its own way in place of the starter's counts. Written before the cards |
| `game.json` | its name, address and what the harness should know of it |
| `content/index.ts` | cards, foes, fights, relics, statuses, the map, the economy, and the rule of its own |
| `content/events.ts` | the stops where nobody fights: a choice, its price, what it gives |
| `client/fight.tsx`, `table.tsx` | the fight's screen, and where each figure stands on it |
| `client/views.tsx`, `event.tsx` | every other page: map (`MAP_RUNS`: up, down or across), shop, rest, rewards, events |
| `client/skin.tsx`, `art.tsx`, `glyphs.tsx`, `dress.tsx` | its look: colours and type, pictures, symbols, frames |
| `client/beats.tsx`, `audio.ts` | what a thing that happens looks like and sounds like |
| `client/engine.tsx`, `slice.tsx`, `facts.tsx`; `wiki/` | how the page plays the rules and what it tells a test, rarely touched; its rule words |

## A card

A card is data: a cost and a list of verbs, `face(1, hit(6), block(4))`. The forty verbs are in `packages/core/src/ops.ts`, a foe's moves are the
same ones, and a card's text is printed from them (`packages/core/src/text/render.ts`), so it cannot say one thing and do another.

## The hand

The hand is the shell's (`packages/shell/src/ui/hand/Hand.tsx`): the row, the look at a card, picking up, dragging, the number keys, a pick from
the hand, and one rule for playing a card, `plays.ts`. A press never spends one. The game says which cards it holds and where each can go, and
draws the table under it. From the template's `client/fight.tsx`:

```tsx
<Hand
  cards={cards}                                  // { uid, face, ways: [{ key, at }] }; `answer` while a card is picked for a question
  up={m.aim}
  onUp={(card) => send({ kind: "local", msg: card === null ? { t: "drop" } : { t: "aim", card } })}
  row={l.hand}
  spots={layHand(cards.length, l.hand.w, HAND_LAY)}
  table={{ rect: l.ground, says: "the table" }}  // the open ground: `at: TABLE`
  places={foes}                                  // [{ name, says, rect }]: a way's `at` is a place's name
/>
```

A place may be a creature, a source, the hero or a pile; another card of the hand is `cardPlace(uid)`. An `exact` place takes only a card let go
right on it, and one that is `shut` says its word and sends the card back. `any` on a card is a cost of any number of things. `useHandNow` tells
the page which card is held, what is under it and what it would play there, for what it will do. `why` on a card says what it lacks while it can't
be played (`tooDear` for its cost). A card with a `why` and somewhere else to go (`ways` to a pile that takes it unpaid) is shaded and still lifts,
and let go on the open table it goes back and says why there. `gives` names places that hold a card with no action sent yet (the first of two an
ink takes): the hand calls `onGive(uid, place)` and the game keeps it in its own state. `ask` is the question its `answer`s answer, said over
the row: a press on a card answers it, and so does letting it go on the open table. A card too narrow for its rules shows its name and
`face.marks`, two or three things it gives (`marksOf`).

## A rule of its own

When the game's idea is not a verb, it is a module. The starter's is the cold, at the end of `content/index.ts`: foes and snow add to a number, and
at 10 it hurts. It is there to be replaced, and has every part a rule needs:

| Part | Where | What it gives |
|---|---|---|
| the word | `cold(4)`, which is `{ op: "mech", id: "cold", ev: "cold", n: 4 }` | goes on a card's face or in a foe's move, beside `hit(6)` |
| what it does | `cardOp` for a card, `enemyOp` for a foe | `apply` changes the state (`dealHit` for damage), `text` is what the card or the foe's chip says |
| the number | `counts` | stands over the hero's head, `4/10`; with `on: "foe"`, on each foe's plate. `client/counts.tsx` draws it |
| its symbol | `DRAWN` in `client/glyphs.tsx`, under the word's name | the foe's chip, the card's window, the count |
| its page of RULES | `counts` `says`, and `rules`; other words in `wiki/terms.ts` | opened by pressing the number |

`packages/core/src/mechanic.ts` lists the rest a module may do: as a turn starts or ends, as a card is drawn, between fights. A line is enough for
some, as `keepsBlock: () => 5`, which lets 5 Block stay. A game the shared rules do not fit writes its own and says `"rules": "own"` in `game.json`
(`games/broadside`).

## A game with rules of its own

`pnpm yard new "<one sentence>" --game <id> --ground` writes one. Its run is `packages/run` (map, offers, shop, rest, events, an end: its `README.md`)
and its fight a small one on squares, to be thrown away whole:

| File | What is in it |
|---|---|
| `fight/door.ts` | the fight as the run sees it: what can be done, what it leads to, and `forecast`, the turn's end before it is pressed |
| `fight/floor.ts`, `cards.ts`, `foes.ts` | its squares, what cards do on them, and who goes where and hits what |
| `fight/board.tsx` | its drawing, and what each place a card can go to is called: no other file names one |
| `content/index.ts` | the Book: the opening, the deck, the map, what a fight pays and a shop asks. `events.ts` and `artifacts.ts` beside it |
| `content/words.ts` | every name, how each verb is said, and what the pages say of this world, from the map's name to the last page |
| `client/engine.ts` | the rules as the shell reads them, rarely touched |
| `client/fight.tsx`, `pages.tsx`, `parts.tsx` | the fight's page, every other page, and what they share |
| `client/skin.tsx`, `art.tsx`, `glyphs.tsx` | its colours, every place a picture will stand, its symbols |
| `wiki/terms.ts`, `pages.ts` | its rule words, and the pages of RULES, made from the data |

`playable`, `play` and `shelf-build` work for it too: they know it only by its client's `engine` (`games/broadside/client/engine.ts`). Four things
help them:

- the title begins a run at `data-control="new-regular"` and `"new-hard"`;
- a control that takes an action says so, `data-action-key="<key>"`. What has none (a drag on a canvas, a page in a window of its
  own) says where a hand goes: `hooks: () => ({ hand: (key) => ({ press: [x, y] }) })`, or `{ drag: [[x, y], [x, y]] }`, in the page's pixels, asked
  again after each until the run moves (`HandHook`, `packages/shell/src/game.ts`). With neither, the page's hook takes it and no hand is tried;
- the pack gives a door to its fight, `game.content.door` with `forecast` and `value` (`packages/run/src/fight-door.ts`). A player then looks an
  action ahead. With none, players pick at random and die in the first act;
- its own two players are `pilots` in `players/run.ts`, `{ looks: (seed) => (s) => key, knows: (seed) => (s) => key }` (`loops/heads.ts`): one that
  chooses as a newcomer does, by looks, and one that knows what things are worth. Write both with the first table of the game's balance: the
  first act is set by the first, the last by the second. Both walk here, and what each won is said: he lies between them. Until a game on
  `packages/run` has its own, that package lends it two. A single `pilot()` is read as the second.

`pnpm play`, `sim:runs` and `gfx:hand` read core's rules and refuse it by name: it brings players of its own (`games/broadside/players/`).
`node loops/own-walk.ts --game X` is these runs alone, in a minute or two.

## A run that outlives its build

A game is built many times a day while somebody is in the middle of a run. `migrateSave` in the client's engine opens a run an earlier build saved. Every
new game has it: one on core hands the state to `continueRetired`, with `anyBuild: true` on the game (`content/index.ts`), under the deal it was taken
with; one on `packages/run` to `carried`. The run is refused whole, and never half opened, where a card, a relic or a fight ahead of it is gone, or where
one of its legal actions cannot be taken.

- **Keep `schema` as it is.** The page refuses another number before it asks `migrateSave`, so raising it ends every run. A module that keeps something new
  needs nothing: an older run is given it as the module's `init` starts it. What lies deeper than that is filled in by the game, before it asks core.
- A foe whose next move is gone makes the one its pattern has at that place.
- **A step that must be done once leaves a mark,** and whoever writes a module's run state anew spreads the old one first (`{ ...was, ... }`). Mothlight's
  mark went with a won fight, and each new build took nine tenths of the money again. `pnpm yard playable` carries runs of today over at every stop and
  names what changes; alone: `node loops/carried.ts --game X`.
- Test it with a run the older build's own code saved; one made up by hand lacks what goes wrong.
- `carried` begins a fight again at its first turn where the fight's own state has another form now (a field renamed or added), and keeps the run.
- A game with a run of its own too looks up every id the state holds, shows it and tries its legal actions, then gives it back or null.

## The commands

| Command | What it does |
|---|---|
| `pnpm yard play --game X --live` | serves it, shows each save, and says a type error over the page |
| `pnpm yard playable --game X` | plays it through: sixty runs of the rules and one in a browser. A minute or two for a new game, ten for a long one. Before every link. `--cards` plays each card by hand too, some minutes more, and holds a build in which a card leaves nobody a way on: before a build that has new cards or a new hand goes up. Under its verdict it advises, from a few runs read beside it: how often the strongest player wins, what waiting costs, whether a boss threatens, what of the pool a run shows, and which cards nobody takes; and what the page leaves out: a source the game takes from and does not credit, a table of sounds nobody hears, two acts with no scene between them, a word of ours in what a player reads |
| `pnpm yard land --game X -m "what changed"` | commits and pushes the game's folder out of a checkout many hands write in, once a copy of it, joined with the newest of the branch, builds and plays: the types of every project the change reaches, tests, the sixty runs, one in a browser where a turn must still end after UNDO, and a picture of a late fight to look at. It names every file that goes, and what would break another game stops it. Nobody's open files are touched. `--path` takes more along, `--hold` leaves an unfinished part as the branch has it, `--quick` is types and build alone. A small game takes two minutes on a quiet machine and four on a busy one; one whose runs are long takes five to ten |
| `pnpm yard met --game X` | which written lines and pictures no code uses, which people, scenes and endings came in no run, and which lines come seldom or in nearly every run, with no browser. It plays for two minutes, up to 300 runs, and says how many it managed: under 50 it names nothing as unmet, and `--seconds 900` gives a game with long fights more. `--unused` is the first part alone, in seconds. Every line stands in a file, with what became of it |
| `pnpm yard alive --wait` | for a lead with builders at work, run in the background: it ends when one of them stands still behind a tool call that was lost, and names it. Without `--wait`: when each last wrote a line, what it waits for, and which messages it has not read |
| `node loops/page-speed.ts --game X` | after `pnpm client:build --game X`: the wait from the press on Hard until the page moves freely, and the milliseconds of a frame, its draw calls and triangles, where the run begins and in a fight; with `--act 3`, a fight of act 3 at its fullest, and as it moves from its start to its end. On a machine with a graphics card |
| `pnpm play --game X` | the same game in the terminal, for reading what a fight really says |
| `pnpm yard heads --game X` | the turns that can be gone on with for ever, then how far two test players get on Hard, one that takes what looks best and one that knows, each beside its aim. From a game's first hour on; about three minutes, and `--seconds 600` for a game whose fights are long |
| `pnpm yard pools --game X` | how large the pool is, how long the run, in how many of ten runs a given card, thing, foe or event is met, and whether a card comes again, beside Slay the Spire (`docs/yard/balance/pools.md` has all games). Under a minute. A game whose run is its own says what it lays out in `players/pools.ts` |
| `pnpm sim:runs --game X --skill expert --runs 60` | how often it is won, how long it runs, where runs end |
| `pnpm client:build --game X`, then `pnpm yard touch --game X` | puts each card in a real hand and uses it every way a player would, answers what it asks, and presses every control. It says what leads nowhere, worst first, each with the command that shows it. `--card "Name"` tries one. A few minutes |
| `pnpm yard look --game X`, then `pnpm yard look press "End turn"` | a browser that stays open and takes one order at a time: `run act 3 boss`, `state <card>`, `press`, `hover`, `drag <card> to <table, hand, foe 1 or words drawn there>`, `key`, `wait`, `picture`, `said`, `logged` (each warning, error and missing file), `close`. Each order says which words came and went, and the last of a command gives a picture; `said` is only what is drawn, so a player who judges the screen can be handed it. `run` alone lists a whole run's moments, and `run` with any of their words (`run act 3`, `run act 2 shop`, `run boss turn 2`, `run last fight`, `run next`) opens the page there, reached by the rules: how act 3 is seen in a game's first hour |
| `pnpm client:build --game X`, then `pnpm gfx:hand --game X` | takes up the cards of every kind of hand in a browser and says which do not answer. It reads the last build |
