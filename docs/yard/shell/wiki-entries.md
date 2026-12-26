# The file a wiki is drawn from

Every game's wiki is drawn from one file beside its page, `wiki/entries.json`. The type is `Entries` in
`yard/packages/wiki/src/entries.ts`, where each field says what it is for.

- **A game on core** gets the file from its build. It has a `games/<id>/wiki/entries.ts` that exports `entries`
  ([below](#a-game-on-core)); with no such file there is no `entries.json`, and its wiki is the older one ([wiki.md](wiki.md)).
- **A game with rules of its own**, in whatever language, writes the file by itself. This page is for whoever does that.

## A small one, whole

A game with one card, one foe and one word:

```json
{
  "v": 1,
  "game": { "id": "low-tide", "title": "Low Tide", "hook": "Get home over the sand before the sea is back." },
  "say": { "relic": ["shell", "shells"], "money": "coins", "acts": [{ "name": "The Sandbar", "ground": "bg/sandbar" }] },
  "sections": { "foes": { "name": "Crabs", "pic": "e:shore_crab" }, "cards": { "pic": "c:sand_wall" } },
  "how": {
    "turn": [
      { "head": "Read the crab", "text": "The sign over it says what it does when your turn ends.", "shows": ["e:shore_crab"] },
      { "head": "Play your cards", "text": "You have 3 energy a turn. [[t:block|Block]] stops a pinch.", "shows": ["c:sand_wall"] }
    ]
  },
  "cards": [
    {
      "id": "sand_wall", "name": "Sand Wall", "kind": "Skill", "rarity": "common", "starts": 4,
      "tiers": [
        { "cost": "1", "text": [{ "text": "Gain 5 [[t:block|Block]]." }] },
        { "name": "Sand Wall+", "cost": "1", "text": [{ "text": "Gain 8 [[t:block|Block]]." }] }
      ],
      "does": ["block"], "words": ["block"]
    }
  ],
  "foes": [
    {
      "id": "shore_crab", "name": "Shore Crab", "act": 1, "role": "plain", "health": { "regular": "18", "hard": "22" },
      "rule": "It pinches harder each time, so do not leave it for last.",
      "hint": "Its shell is thin while it digs.",
      "asks": ["the red one"], "looks": "a red crab with one large claw", "fights": ["two_crabs"]
    }
  ],
  "fights": [
    {
      "id": "two_crabs", "name": "Two Crabs", "act": 1, "kind": "first",
      "rows": [
        {
          "foe": "shore_crab",
          "regular": {
            "turns": [
              { "name": "Pinch", "signs": [{ "sign": "attack", "n": "6", "say": "Hits you for 6.", "tone": "hurts" }], "takes": 6 },
              { "name": "Dig", "signs": [{ "sign": "grow", "n": "2", "say": "Its next hits do 2 more.", "tone": "quiet" }] },
              { "name": "Pinch", "signs": [{ "sign": "attack", "n": "8", "say": "Hits you for 8.", "tone": "hurts" }], "takes": 8 }
            ]
          }
        }
      ]
    }
  ],
  "words": [
    { "id": "block", "name": "Block", "sign": "block", "first": 1, "plain": "It stops that much of a hit. What is left of it is gone when your next turn starts.", "short": "Stops damage until your next turn." }
  ],
  "signs": [{ "sign": "attack", "name": "Hit", "line": "It is about to hit you for this much." }],
  "asks": [{ "id": "keep-block", "on": "t:block", "q": "Can I save Block for the next turn?", "a": "No. It is gone when your next turn starts.", "also": ["does block stay"] }]
}
```

Only `v`, `game.id` and `game.title` have to be there. A section with nothing in it is not shown.

## How it is written

**An address** names an entry: a letter for its kind, a colon, its id.

| | | | |
| --- | --- | --- | --- |
| `c:` card | `e:` foe | `r:` relic | `t:` word |
| `v:` event | `s:` stop on the map | `d:` ready deck | `u:` page of the game's own |

**A link** in a text is `[[t:block|Block]]`: where it leads, then what is read. Name every card, foe, relic and word in this
way, on every page but its own. A thing that is renamed later then needs no text changed but the link's.

**Two of one name** are told apart after the name, wherever a list has both: by their acts, else by `beside`, which you write in a
few words ("on the ferry"), else by a foe's health, else by the first word in which their lines differ.

**A picture** (`pic`, `ground`, `shows`, and a step's `scene`, one picture 2 by 1 that fills its place) is an address, whose card or foe the game draws; `glyph:<name>` for a sign; or a key of
the game's own table of pictures, or a name its dress draws itself (`WikiFrame.Pic`, told how wide and how high; `OwnEntries.drawn` lists those names, so the check of the entries knows them). No picture is named on a card, a foe, a relic or a word: the page has it from the address.

**What waits.** What is still ahead in the run stays behind one press. `waits` on an entry or a fight says what has to have been
first: `{ "act": 2 }`, `{ "met": ["shore_crab"] }`, or `{ "secret": true }` for the press alone. With `"unsaid": true` its name
is not said before either. Rules that give away a second life or the end go into `later`, never into `exact`.

**What a player types.** `asks` holds what somebody calls a thing who does not know its name, `looks` what it looks like,
`also` the other ways to ask a question. The search finds by them and nothing shows them. A renamed thing keeps its old name in
`looks`. A sign may have its `looks` too, "a clenched fist": then "what does the fist mean" finds it, or the word it is the
sign of. In `games/<id>/wiki/entries.ts` these stand in `signLooks`, by the sign's name in the game's table of signs.

## The parts

| Part | What stands in it |
| --- | --- |
| `say` | The game's own words for what every game has (relics, money), the acts by name with their `ground`, who says the hints (`helper`), what a foe loses as it is beaten where the game calls it no health (`health`, read from its words), the head over the signs that stand over a foe (`over`), and `examples` of what to type: each is a name or a question that finds something from the first day on |
| `sections` | For each of `how`, `cards`, `decks`, `foes`, `relics`, `events`, `words`, `hints` and `plan`: a name of its own, a picture, a line. Give the eight that every game has (all but `decks`) a picture each. A card's picture stands for the cards as the first of a pile, any other as it is |
| `how` | How a turn goes in four to eight steps, what makes it hard, how a run goes |
| `cards`, `groups` | Every level a card can reach, each with its whole text; what it is about, by the id of a group; what goes well with it (`goes`) under a head that says why |
| `decks` | Ready decks, in a game that has them |
| `foes`, `fights`, `aims` | A foe has the one sentence that makes it another foe than the rest. Its turns stand in its fights, for a number often hangs on who stands beside it |
| `relics`, `events`, `eventKinds`, `stops` | Every choice of an event with what it asks and what it gives |
| `words`, `wordGroups`, `signs` | `plain` says what a word means in one or two sentences with no other of the game's words in it. `shows` is the card, foe, relic, event or stop whose picture shows best what it means. `short` and `exact` are the rules' own. `first` numbers those a newcomer needs first |
| `asks` | Small questions in a newcomer's words, about thirty of them, each on the page of what it is about. The search puts their answers first |
| `plans`, `mistakes` | What a run can be about, and what beginners do wrong with what to do instead. The search finds each by its own words and by the names it links to, so none has to be written a second time as a question |
| `pages` | Explanations with no other place. One thing has one entry: what an event or a stop tells is no page as well |
| `same` | What players of other games say for what this one calls otherwise: `{ "mana": "energy" }`. Left out, the search has the roguelikes' list (monster is foe, armor is block, attack is damage); `{}` takes it away. A single thing's other names stand in its own `asks` |
| `moved` | Addresses that lead to another entry, for what still opens the old one: `{ "u:steakhouse": "v:steakhouse" }` |

A foe's turns:

- `turns` are the sure ones, in order, with the numbers as they come if nobody falls. Two or three rounds of a pattern are enough.
- A foe that picks by luck has `then`: one line that says how it picks, and the moves, each with its `chance`.
- A foe that comes in later has the turn it comes in `from`, or in words what brings it in (`when`); its turns are then told from its own first.
- A fight that can open in several ways has the others in `or`.
- `takes` is what the player loses if they stop none of it, over all the turn's signs.
- `hard` is left out where Hard changes nothing.

**Read it out of the rules.** Play each fight with the game's own engine and write down the signs the page shows. A number copied
by hand is wrong after the next change of the game.

## Look at it

From `yard/`, no build needed:

    node packages/wiki/bin/entries.ts --check path/to/entries.json

It prints how many of each entry there are, how large the file is, and what is wrong with it: a link that leads nowhere, an id
that stands there twice, a foe with no turns, plain words that take more than two sentences. The list is advice; the page draws
what it is given. Under 90 KB packed (brotli, as the site sends it) the file opens at once on a poor line.

## A game on core

    node packages/wiki/bin/entries.ts --game <id> [--out DIR] [--say c:coal_shovel]

The builder (`packages/wiki/src/build-entries.ts`) reads the cards, foes, relics, words, odds and prices out of the pack, and
plays every fight for the turns. `games/<id>/wiki/entries.ts` adds what no rule says; its type, `OwnEntries` in
`packages/wiki/src/entries-own.ts`, says of each field what comes when it is left out. An empty object is enough to begin
with. `events.ts` (`events`, `eventKinds`, `stops`) and `hints.ts` beside it are read where they are there, and win over it.

A wiki that cannot be made stops no build. The game then goes out without it, and whoever presses WIKI is told that it did not
come. The site's build says so at its end, on lines that begin with `!!`, and `pnpm yard playable` among the first of its advice
(`site.no-wiki`).

A foe that is kept for saved runs alone goes on the list `undealt` (`PackWikiData`, `packages/wiki/src/pack.ts`): nothing is
told of it, nor of a fight that holds it.

A line written by hand links by an id in brackets: `[c:coal_shovel]` says the name the card has now, and leads there. Write
names in this way, and a renaming changes no text.

The game's client has to say what stands over a foe (`wiki.meant`, `WikiParts` in `packages/shell/src/game.ts`), so that the
turns show the page's own signs.

| For | Field |
| --- | --- |
| Cards by what they are about | `groups`, `groupOf` |
| A word in plain sentences, the ones needed first, and what shows best what it means | `plain`, `first`, `shows` |
| A foe's sentence, its hint, what it has its eye on | `foes` |
| A fight that is told as an event | `toldIn` |
| Rules that give the end away | `later` |
| A thing that is not to be listed | `without` |
| The old names of what was renamed, for the search | `once` |

`--game` also says where a table speaks of something that is gone, which picture is not there, and which text still has an old
name. A page of the game's own (`terms.pages`) that has the name of another entry is left out, and its address leads there.
`packages/wiki/test/entries/<id>.test.ts` holds a game's file: copy one and put your id in it.
