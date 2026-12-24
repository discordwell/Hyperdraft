# The rule book inside a game

A game's words live in `yard/games/<id>/wiki/`. The build reads them with the game's own pack, so numbers, cards, trophies and
foes are never written twice.

| File | What it holds |
| --- | --- |
| `terms.ts` | Each rule word: its popout (`short`), its page (`page`), the forms a text may use, what else a player may call it (`asks`) |
| `index.ts` | The wiki as a whole: how the game differs, what is held back until a run has met it (`foldsFrom` by act, `comesBack` for a boss that rises again) |
| `questions.ts` | Questions a page leaves to be worked out, each with its answer and the other ways to ask it. **Each has a proof**, a fight played by a test |
| `examples.ts` | Fights played step by step on a page, each held to the engine |
| `plan.ts` | Turns the page to plan a run from on. A game on core exports `own`, what its pack leaves out (`{}` where that is nothing). A game with rules of its own exports `plan`, whole |
| `hints.ts` | What the game's people tell a player beside the rules: how to play, ways to win, a beginner's mistakes, a line against each foe ([below](#hints)) |

The wiki inside the game is drawn from one file made of all this, `wiki/entries.json`, once the folder has an `entries.ts`:
[wiki-entries.md](wiki-entries.md).

Leave one out and the rest stands. Delete `plan.ts` and the page and its button are gone.

In the client: `terms`, and `wiki` for what the pages draw with the game's own parts (`WikiParts`: a card's face, why an action
is refused, which page a tooltip's title leads to). `tutorial` is a few steps, each a few words beside
the thing to touch, for a game whose Tutorial is one whole fight.

A game has one Tutorial, of four kinds (`lessonOf` in `src/game.ts`; a game with two of the first three does not start). All open by a
press on the title or in Settings, never by themselves, and are left at any moment ([starts.md](starts.md)). They are kept apart, for the
kit to make one of: each leads in its own way.

- `lesson` (`src/lesson/`): the kit's. Positions of the fight with only the step's orders open, and a heading, a sentence
  and Next in the run bar's place. `harness/ground/client/lesson.ts` is one of three steps.
  An order that ends the fight ends the step: the page keeps the last board, one that won it went well, and one that lost the
  run says `wrong` and offers Again. A game that says more of its end has `at` give a position for the page after the fight.
- `coached` (`src/wiki/Coached.tsx`): steps on one fight that goes on from step to step, each done by doing it, with an end
  of its own. The Beast's: `games/beast/client/lesson.ts`.
- `boards`: small boards, one for each step.
- `guided`, or `tutorial` alone (`src/wiki/Tutorial.tsx`): the first fight of a run that is the same for everybody, with the steps of
  `tutorial` beside it. A game that says the steps itself gives `guided: { msg }`, which its slice hears as the fight opens (Last Train),
  or `guided: { own: true }`, where the way out is its own too (Moult).

`boards` (`src/app/Boards.tsx`): up to about six small boards, each one thing to do, said in at most eight words and done by
doing it. A board is a state of the game's own engine (`Engine.starts`), so the real page, cards and rules play it. The next
board opens when the step's `came` says true, the same one again when it says false, and after two wrong tries `at` rings the
whole move. Nothing in it is saved or counted. `?start=<board>` opens one by its name. Delve! has one: `games/delve/content/lesson.ts` and `client/lesson.ts`.

## Hints

The owner, 2026-12-24: every game has a wiki button, and its wiki has a how-to-play, lists of cards and events, and hints.
A game writes them in one file, `yard/games/<id>/wiki/hints.ts`, in one form (`Hints`, `packages/wiki/src/hints.ts`):

    import type { Hints } from "../../../packages/wiki/src/hints.ts";

    export const hints: Hints = {
      play: ["You sail from stop to stop towards a beacon, fight what is in the way, and beat the boss there to light it.", "..."],
      ways: [
        { name: "Hit with your Block", lines: ["Build one large Block, then strike with the cards that deal damage equal to it."], cards: ["moth_shellback", "moth_jetty"], relics: ["moth_chain"] },
      ],
      mistakes: ["You keep Block for later. It is gone when your next turn starts, so block only what the foes are about to do."],
      helps: { moth_1_crab: "Each card you play turns it to its next move. Stop on the light one." },
      pairs: { moth_shellback: { cards: ["moth_glass"], line: "Sea Glass doubles your Block, and Shellback strikes with all of it." } },
    };

| Part | What stands in it |
| --- | --- |
| `play` | Five to eight lines, as one tells a friend: what one does in a turn, what makes it hard, how a run goes |
| `ways` | Three to five ways to win: a name, a line or two, and by id the cards and relics each is built on |
| `mistakes` | About ten. The first sentence says what beginners do, the rest what to do instead |
| `helps` | One line for every foe, by its whole id |
| `pairs` | May be left out. By a card's or relic's id: what goes well with it |
| `asks` | What a player would type for a thing. In `terms.ts`, where it has always been; here only for a game without that file |

Ids are the content's. A thing named in a line is linked by itself; `[Name]` links one that would not be found. Speak to the
player ("you"), in plain sentences. Each line is true of the rules as they are now: `games/mothlight/test/hints.test.ts` holds
every number in a line to the foe's own. A foe held back until its act holds its line back with it, so `play`, `ways` and
`mistakes` name nobody met only later. `pnpm wiki:check --game <id>` says which foe has no line and which id is nobody's.

A card game outside `yard/` gives the same object as JSON, with its own ids; a deck one plays against stands under `helps`.

## Asking

The box answers from the game's own pages at once, with no line to the site. Where the page is the site's, a model answers
after it from the same pages (`src/server/ask.py`; `HYPERDRAFT_YARD_ASK=off` turns it off, its key stands in the server's
environment alone). It is told which act the player has reached and says nothing of what is held back.

While a name is typed, the pages it may be of are listed. An answer is a place of its own: a page opened under it stands alone,
and the way back leads to the answer. On a phone the box stands in the panel's head, and lets go of the keyboard once asked.

## On a page of the game's own

The rules stand in a panel at the right of a desk and over all of a phone. A game that wants them on a thing of its own gives
`views.rules`, a component handed a `RulesPage` (`src/game.ts`): the `title` it is headed with, `dialog` to lay on the
element that holds all of it, `ask` to lay on the place in its head where the box to ask in goes, what `back`, `plan` and
`close` do (null where there is no such way now), and as `children` what is read. The keys, the focus and a press beside it stay
the shell's. Name the head's controls as the panel does: `data-wiki-back`, `data-wiki-link="plan"`, `data-wiki-close`.

What is read has names to style it by: `data-wiki-body` holds it and scrolls, `data-wiki-page="index"` is the list of words
with a `.wiki-row` for each, a page is an `article` with `data-wiki-part="says"` and `data-wiki-part="lists"` in it, and
an answer is `data-wiki-answer`. `wiki.lettered(name, at)` draws a name in the game's own letters, `at` being a `row` of a
list, a `page`'s own name or a `part` of a page; the shell says the name to a screen reader beside it, so what it draws is
`aria-hidden`. The list ends on a whole row as it opens and where a press on the tab under it leads (`ScrollMore`'s `whole`,
which any list can name its rows to). Names in a game's own letters are many parts to draw, so its list opens with the words
that can be seen, and the others come once it stands (`WORDS_FIRST`).

## The page to plan from

`packages/wiki/src/plan/`. `plan.ts` is the contract, `odds.ts` works the odds out and rolls nothing, `core.ts` reads a game on
core, `page.ts` draws it in the game's skin and letters. A game's `test/run-plan.test.ts` holds its odds to ten thousand dealt runs, within
a point. What a map hides under one word is one stop, and what it may be lies behind a press, each with how likely it is.

Its numbers are Regular's. Its section "On Hard" says what Hard changes, read from the pack and the content (`src/hard.ts`); a
foe's own page says the same of that foe. What only a shop sells reads "For sale only" and is counted by how often it is seen.
An address may name a card or a section: `plan.html#c%3Apick`, `plan.html#on-hard`.
Each fight's row names its foes and what each can take there, on Hard too where that is another number (`cases.ts` `foesOf`),
as its tile does on the page of fights. In an act the wiki holds back they stay behind that act's press.
Over each list stands how many of those he has found in it a run meets by the end of each act, and how often at least one: of
the words he searched and the way he set (`met.ts`). A card's own page, and an artifact's, says its chance by the end of each
act on the usual way and what can bring it (`chance.ts`); in a game without a plan it keeps the strip of others of its rarity.

What a game adds, each only where its data cannot say it:

| Where | What |
| --- | --- |
| `plan.ts`, `own.hard` | A line for each thing the game's own rules change on Hard |
| `plan.ts`, `own.acts` | Lines said openly of an act, by its number: what its dark does. A line every act has is said once over them all |
| `plan.ts`, `own.fights` | What one fight gives that no other does, by the fight's id: a line after its foes, shut where they are |
| `plan.ts`, `own.pays` | What a stop of a kind pays in an act beside the money core counts, as numbers from least to most: Delve!'s ore, by its metal. The page sums it beside the way he sets (`met.ts` `paidAlong`) |
| `plan.ts`, `mayPay` of a stop | It may pay more than the numbers say, by what he does there: the sum of a way names it. An event has it by itself, and so has a prize with money among its things |
| `plan.ts`, `own.stops`, `apart: true` | A stop of its own for a gift no other of its kind gives: `first: { apart: true, name: "First fight", offers }` for what the first fight alone pays. Without it the offers stand at every fight |
| `plan.ts`, `own.signs` | The marks your map draws its stops by, on the page a run is planned from: `{ fight: "<path …/>", last: …, unknown: … }` by the map's own kinds, each the inside of an SVG 24 units square in `currentColor`. State all of them or none: the page never draws some of yours and some of its own |
| `plan.ts`, `better` of a plan of its own | The game's word for a card made better, as it comes so: "refitted". A game on core has it from its own words |
| `plan.ts`, `look` | The page's colours, faces and corners where the skin's do not do: `round` ("0px", "999px") for its presses, which a skin does not say |
| `plan.ts`, a fold's `who` | Those behind the press by id and chance: the page gives each once, with a way to its page |
| `index.ts`, `flagActs` | The act of a flag that gives away somebody met later, where the flag's own words name nobody |
| `index.ts`, `readings` | For each sentence that says when a foe's own rule puts a move in, whether it says that move comes now, read from its words alone: the check plays fights and holds the two against each other. `"made"` where the foe has made that move already in the player's own turn |
| the game's look, `sheet` | Rules of the game's own at the very end of the built pages' stylesheet (`WikiLook`, `src/site/look.ts`): its faces, what its page is made of, a frame |
| `index.ts`, `lines.called` | When a foe makes a move only the fight sets: "While the fall is empty: ". One text, or a function of the foe and its move |

## Checks

    pnpm wiki:check --game <id>        what a page lacks, which words are cut, which claim has no proof
    pnpm wiki:build --game <id>        the pages as files

    vitest run --project 'game*' packages/wiki/test/run-examples.test.ts    each worked example of Harrow, 1931, in two seconds

Its findings are advice. The rules a page keeps to: it says what a thing does in the words of the card, each fact once, nothing
of a surprise in the open. Advice is welcome and stands in `hints.ts`, never between the exact words.

Whole examples: `games/mothlight/wiki` and `games/delve/wiki`. For one game's own notes: `docs/yard/mothlight/wiki-for-lead.md`,
`docs/yard/four-dollars/wiki-for-lead.md`.
