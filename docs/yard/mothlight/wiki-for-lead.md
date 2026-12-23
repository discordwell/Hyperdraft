# The wiki in the game, for its lead

Paths are from `yard/games/mothlight/`. Written 2026-12-22 on `mothlight/main` with the phone form in it.

## What is there

| What | Where |
| --- | --- |
| Each rule word: its popout (`short`), its page (`page`), the words a player may bring for it (`asks`) | `wiki/terms.ts` |
| Five pages for what a player asks in none of the game's words: how to win, play a card, heal, take a card out, see an upgrade | `wiki/terms.ts`, `pages` |
| Forty questions with their answers, and a played proof of each | `wiki/questions.ts`, `test/wiki-questions.test.ts` |
| The moves of the foes that answer the player: their rule in place of an order | `wiki/foes.ts` |
| What is held back until a run has met it: foes from Act 2 on, and the page of what rises as a boss falls (that it comes back, the boss's own page says from the start, as its plate does) | `wiki/index.ts`: `foldsFrom`, `comesBack` |
| Which page a tooltip leads to, by the words it opens with; why a card can't be played | `client/wiki.tsx` |
| The first fight's guide: three lines about the one saved energy | `client/guide.ts` |

Every sentence with a rule word in it marks the word. Point at it for the popout, press it for its page. The box in the wiki answers from these pages alone; on the site a model answers after it, from the same pages.

Numbers, cards, relics and foes are read from the game's data. Change a number and the pages change with it. A relic is found by what it does, so one that is changed or dropped takes its line with it.

## How to change a word

- **A popout or a page**: the term's `short` or `page` in `wiki/terms.ts`. The first line of `page` is what the box answers with.
- **What counts as the word**: the term's `name` and `forms`. A new rule word is a new term there; its id goes in `T`.
- **An answer**: `wiki/questions.ts`. Its proof has the same id; change both together.
- **A new tooltip that leads nowhere**: a row in `TITLED` in `client/wiki.tsx`. A title that is a term, a card, a relic or a foe needs none.

## How to turn a thing off

- **The guide**: take `tutorial` out of `client/index.tsx` (two lines), then delete `client/guide.ts` and its test. Nothing else reads it.
- **A question**: delete it and its proof.
- **One word's marks**: delete its term, and what names its id with it; the types say where.
- **All of it**: take `terms`, `kinds` and `wiki` out of `client/index.tsx`. The words are then plain text, and nothing on the screens opens the wiki.
- **The pages of what rises, open from their act on**: take `comesBack` out of `wiki/index.ts`.

After a change: `pnpm wiki:check --game mothlight`, `test/terms.test.ts`, `test/wiki-questions.test.ts`, `client/test/wiki.test.tsx`.

## Found and left for you, worst first

1. **"Burn a card" is two things.** In the shop (`client/road/shop.tsx`) it takes a card out of the deck for good; on the cards it is out of this fight. Proposed for the shop: "Take a card out".
2. **Cards that read two ways**, each with what the engine does and the words proposed:

   | Card | Now | The engine | Proposed |
   | --- | --- | --- | --- |
   | Ink Cloud+ | Apply 1 Shaken to every foe, and 2 Bleeding, 1 more for each card in your hand. | The Bleeding goes to every foe too. | Apply 1 Shaken and 2 Bleeding to every foe, 1 more Bleeding for each card in your hand. |
   | Feeding Frenzy | Whenever a card marks a foe, deal 14 damage to it. | Once for each kind of mark: Red Buoy sets it off twice. | For each kind of mark a card puts on a foe, deal 14 damage to it. |
   | High Water | Whatever you set for next turn happens twice. | So does what was set before you played it. | Everything set for next turn happens twice. |
   | Candle Stub | The wick catches 2 more times. | No Flame comes of it. Only ending the turn on 1 gives Flame, once. | The page of "the wick catches" says so; the card may stay. |
   | Firefly | Deal 4 damage. Burns. | It is also gone when the turn ends, unburned. | Deal 4 damage. Burns. Gone when your turn ends. |

3. **"+2 Flame" is typed by hand** in the End turn button and its tooltip, in `client/fight.tsx` and `client/phone/fight.tsx`. A change to `WICK_TUNING` would leave them wrong. `flameOf` in `mechanics/wick.ts` gives the number.
4. **A boss's plate says what comes** while the first shape still stands ("Comes back: When it falls her choir rises…"), and the wiki waited until it had happened. Settled the same day: the boss's page says it from the start too.
5. **The chart's tooltip for dark water you can't see says "A choice, or an ambush."** The wiki names no ambush.
6. **Two words for one thing**: the chip over a foe says "Hesitate: The enemy skips its next move." (`client/table.tsx`); the cards say "loses its next move".
7. **Night Heron and the Keeper on Regular** hit 1 harder a blow once cornered, as well as twice: the step down for Regular is shared between the blows. Their marks say only "it strikes twice"; their pages give both numbers.
8. **Exposed 1 from a foe** (the Chorister's Descant) wears off before the foes act again. Alone it does nothing; it counts only for blows that land after it in the same turn.
9. The hosted wiki's front page says nothing of how this game differs from others (`differ` in `wiki/index.ts`; the check names it `wiki.no-differ`).

## Marks not given

These stand in folders your builders had open. Each needs the line beside it; `Words` is the shell's `ui/Words.tsx`, `stopPage` and `thingPage` are in `client/wiki.tsx`.

| Where | The line |
| --- | --- |
| `client/pages/title.tsx`, in the `nav` | `<TipButton words={RULES_TIP} data-control="rules" onClick={() => openWiki()}>Rules</TipButton>` |
| `client/road/chart.tsx`, a stop's lines, the omens, the light's sentence | `<Words text={l} />` in place of `{l}` |
| `client/road/chart.tsx`, a stop's tooltip | `useTip({ … }, { page: thingPage(title) ?? stopPage(s.kind) })` |
| `client/road/chart.tsx`, a mark of the key | `useTip({ title: map.kinds[kind], line: "" }, { page: stopPage(kind) })` on the span |
| `client/road/cove.tsx`, what an answer does | `<Words text={props.does} />` |
| `client/road/dark.tsx`, the choice's lines and an answer's | `<Words text={l} />`, `<Words text={line.text} />`, and `tips` for `tips={false}` |
| `client/road/dark.tsx`, an answer's tooltip | ``{ page: relic !== undefined ? `r:${relic.relic}` : card !== undefined ? `c:${card.card}` : null }`` |
| `client/road/shop.tsx`, a relic for sale | ``attrs={{ "data-thing": `r:${r.relic}` }}``, and `tips` for `tips={false}` |
| `client/road/ending.tsx`, a relic | ``useTip({ … }, { page: `r:${props.relic.relic}` })`` |
