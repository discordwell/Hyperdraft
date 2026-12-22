# The games

`pnpm yard new --game <id> --from "<one sentence>"` makes one here that plays at an address at once. The road is `docs/yard/HOW.md`; this page says
where things are.

## The files of a game

| File | What is in it |
|---|---|
| `own.md` | the game's one tension, and what it does its own way in place of the starter's counts. Written before the cards |
| `game.json` | its name, address and what the harness should know of it |
| `content/index.ts` | cards, foes, fights, relics, statuses, the map, the economy, and the rule of its own |
| `content/events.ts` | the stops where nobody fights: a choice, its price, what it gives |
| `client/fight.tsx`, `table.tsx` | the fight's screen, and where each figure stands on it |
| `client/views.tsx`, `event.tsx` | every other page: map, shop, rest, rewards, events |
| `client/skin.tsx`, `art.tsx`, `glyphs.tsx`, `dress.tsx` | its look: colours and type, pictures, symbols, frames |
| `client/beats.tsx`, `audio.ts` | what a thing that happens looks like and sounds like |
| `client/engine.tsx`, `slice.tsx`, `facts.tsx` | how the page plays the rules, and what the page tells a test. Rarely touched |
| `wiki/` | its rule words, for the wiki made from the pack |

## A card

A card is data: a cost and a list of verbs, `face(1, hit(6), block(4))`. The forty verbs are in `packages/core/src/ops.ts`, and its text is
printed from them (`packages/core/src/text/render.ts`), so a card cannot say one thing and do another. A foe's moves are the same verbs.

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

A place may be a creature, a source, the hero or a pile; another card of the hand is `cardPlace(uid)`. `any` on a card is a cost of any number of
things. `useHandNow` tells the page which card is held and what is under it, for what it will do. A card too narrow for its rules shows its name
and `face.marks`, two or three things it gives (`marksOf`).

## A rule of its own

When the game's idea is not a verb, it is a module: hooks at the start and end of a turn, state in the fight and in the run, its own words on the
page. The starter's is `plain`, at the end of `content/index.ts`, and does nothing. `games/mothlight/mechanics/wick.ts` is a whole one in 68
lines; what a module may do is `packages/core/src/mechanic.ts`. A game the shared rules do not fit writes its own and says
`"rules": "own"` in `game.json` (`games/broadside`).

## The commands

| | |
|---|---|
| `pnpm yard play --game X --live` | serves it, and shows each save |
| `pnpm yard playable --game X` | plays it through: sixty runs of the rules and one in a browser. Before every link |
| `pnpm play --game X` | the same game in the terminal, for reading what a fight really says |
| `pnpm sim:runs --game X --skill expert --runs 60` | how often it is won, how long it runs, where runs end |
| `pnpm client:build --game X`, then `pnpm gfx:hand --game X` | takes up the cards of every kind of hand in a browser and says which do not answer. It reads the last build |
