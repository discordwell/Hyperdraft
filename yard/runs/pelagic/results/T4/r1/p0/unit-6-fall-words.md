# T4 r1 p0, unit-6-fall-words: the fall's words

The unit "fall-words" of the architect's plan. It words every card at both tiers and every keepsake, states what each
card grows with, prints the fall's rules, and writes Pelagic's rule terms. Notes: `run/notes/T4-r1p0-unit-6-fall-words.md`.

## What was built

| File | What it does |
| --- | --- |
| `yard/games/pelagic/mechanics/fall/words.ts` | `fallCardText`: each card's words from its `mech.fall` face at the tier, under the game's tuning (F5's Eel, F10's practised faces). `fallRelicText`: the twelve keepsakes, the ink's two included, with F14's two arms. `fallTierWord`: "plain" and "practised". `fallRules`: 59 rules, one rule a line, worded from the tuning's arms (F3, F4, F11, F13; F1's rival adds `RIVAL_RULES`). |
| `yard/games/pelagic/mechanics/fall/scales.ts` | `fallScales`: the `SCALE_COUNTS` a card's numbers read at any tier, from its data (never its words). |
| `yard/games/pelagic/content/terms.ts` | `terms` in the GameTerms shape: section 13's 69 rows. Each page line is one rule with its subject named again. Every figure is read from `fallTuning` and `inkTuning`. `makes` and `reads` come from `rolesOf(game, reading)`, the fall's own reading of its cards, keepsakes and foes. Each status page ends with `makerLines`. Also exports `reading`, `termsOf` and `TERM`. |
| `yard/games/pelagic/test/words.test.ts` | 17 tests: the words at both tiers, the keepsakes, the tier word, the rules under each arm, promise 27, and two breaks. |
| `yard/games/pelagic/test/scales.test.ts` | 6 tests: the statement table, `mechanic.scales-said` and `mechanic.scales` on the fixture under F5 and F10, and two breaks. |
| `yard/games/pelagic/test/terms.test.ts` | 8 tests: shape, one term a row, each line naming its subject, rule ids, figures, makers and readers, rule words, and the real ink. |
| `run/asks.jsonl` | Ask `T4-terms-reading` (to words): `wiki/terms.ts` re-exports `reading` beside `terms`. It joins the architect's `T4-terms`. |

All three test files test through `test/helpers/fixture.ts`. The pack is not here yet.

## Promise 27 and the breaks

| Test title | What it shows |
| --- | --- |
| `promise 27: a practised card does something its plain form does not` | `practisedDoesMore(game)`: for each of the 12 cards 11.6 practises, the face differs in more than a number, and the words say a sentence the plain words do not, with numbers masked. The 31 `UNPRACTISED` cards say the same at both tiers until the pool unit designs them. |
| `break: one number raised (F10's numbers arm), caught by promise 27's example` | The same example on the numbers arm fails its own check. |
| `break: two cards opening alike, caught by page.look-alike` | `openingsTell(g)` runs `wordsAlike` on each card's tier-0 words, with fates by kind. A planted copy words Dazzle (a trick) with the Firefly Squid's (a follower's) words, and it is caught. |
| `break: a card over budget, caught by content.card-words` | `withinTheLine(await cardWords(g))` against `TARGETS["cards.words"].value`. A planted copy adds each named keyword's whole rule to the words, and it is caught. |
| `break: a reader's statement dropped, caught by mechanic.scales-said` | A planted `scales` drops Black Water's inks. The gate fails with exactly `mechanic.scales-missed` at Black Water. |
| `break: a count stated that the card's words never say, caught by mechanic.scales-said` | A planted `scales` states the fall for Jet. The gate fails with exactly `mechanic.scales-stray` at Jet. |

The longest words are well inside the line; the test reads the line from `yard/harness/targets.ts`.

## Checks run

- `npx vitest run games/pelagic/test/{words,scales,terms}.test.ts`: 30 of 31 pass. The one failure is on the real
  ink: the ink unit's rule `bill-no-hit` says "Block", and no Pelagic term covers that word (LN2032). See open item 1.
- `npx tsc -p games/pelagic --noEmit`: nothing in this unit's files. Two errors stand elsewhere: one in
  `mechanics/fall/observe.ts` (fall-value's work in progress) and the DOM types in `packages/shell` (the lane's
  tsconfig changed under another unit).
- The whole `games/pelagic/test` folder: 49 failures. They come from fall-value's unbuilt `fallTell` and
  `fallObserve` and from siblings still in flight. Apart from the "Block" one, none is in this unit's tests, and
  `mechanic-words.test.ts` passes.
- `pnpm yard check --stage T4 --game pelagic`: FAIL. Two gates block:
  - `engine.promise-examples`: no test yet names promises 15 to 18 or 21. Those are the ink's, fall-run's, fall-value's and the pack's.
  - `mechanic.contract`: `content/index.ts` is still the scaffold's pack.

  `content.card-words`, `mechanic.scales`, `mechanic.scales-said` and `page.look-alike` pass, but they read the
  scaffold's 12 cards. They read the fall's cards once the pack lands, and this unit's tests already run them on the
  fixture.
- The wiki checks hold no stage (LN2046). I ran them on the fixture through the kit's functions:
  - `wiki.term-figures`: no misses and no unknown ids, on the plain tuning and on the seven, by-rule, flat-Bite, heals and flat-Bold arms.
  - `wiki.rule-word`: only "Maren", because the fixture's hero is the scaffold's. With the real ink it is "Block" as well.
  - `wiki.term-unused`: deeds, Gang page, curve, Treasure, Unknown and kit, which only the pack's screens and told lines say.
- No new player-visible name: the terms take section 13's names, and "plain" is a word, not a name.

## Decisions

| Kind | What | The other way | Why | To overrule |
| --- | --- | --- | --- | --- |
| words | A card's words are its rules alone. Its cost, kind and body are the face's data, and only a follower with no rule says its body ("A 2/3 follower."). | Open every card with its body and cost. | 8.1's Words column gives rules only. LN2060b asks for far less text. A body-first opening would make many cards open alike. | Add a head clause in `fallCardWords`. |
| words | Tier words "plain" and "practised". | No word at tier 0. | `mechanic.tier-word` wants a word at every tier, and the screen then reads "Nip (plain)". | Change `fallTierWord`. |
| statement | Every eat clause says "eats up to N" and states food. So Curl Up, Settle and Gobble state food, and 14 non-Shoal cards state a count beside 14.6's eleven. | Word those cards around the plan's food words. | The plan's food words include "eats up to N". A card that says them and states nothing fails `mechanic.scales-missed`. | Change the plan's food words. |
| statement | F5 `grows`: the Eel says "for each food, as much as you put down this turn" and states put down. `doubled` states none. | State nothing for `grows`. | LN2077: that arm counts what her side put down, and the measure reads only what is stated. `doubled` reads every follower's bites, which `SCALE_COUNTS` has no count for. | Change `staticScales`. |
| terms | The ink's terms rest on the rules of the ink the game holds, read at load, with the rule of the term's own id first. | Type the ink's rule ids into terms.ts. | The ink unit picked bare ids (`ink`, `bill`, `inked` and the rest) while this unit worked, and the scaffold game holds no ink. | Name the ids in `termsOf`. |
| terms | An intent and the order of its word are two rows, the intent first, so a capitalised "Strike", "Guard" or "Eat" is the intent's. | One term for both. | Section 13 gives them as two rows, and on a tie the match goes to term order. No card or rule opens a sentence with the order. | Merge the rows. |
| terms | A status page's last lines come from `makerLines` over the reading ("To give a foe Dazzled, play Firefly Squid or play Dazzle."). | Hand-written lines. | The kit's template says never by hand, and `wiki.term-makers` holds such lines to the engine. | Drop the `kind === "status"` branch in `row`. |
| words | The redeal is "at no cost". Triggers say "it". | "free", or the card's name. | LN450: "free" is the term for a follower set to guard nothing. "it" keeps the lines short. | Edit `fall.dealt-again` or `triggerWords`. |

## What I need from others

- The ink unit: in `yard/games/pelagic/mechanics/ink/observe.ts`, change the rule `bill-no-hit` to "An ink's bill is
  no hit, so no guard or Away meets it." Pelagic has no Block, and `terms.test.ts`'s real-ink test fails until this
  changes. Or the words lane adds a Block term, if a Pelagic player can ever hold Block.
- The integrator, for the text game: a Pelagic card's head shows no mana cost, kind or body. Core's `faceCost` is null
  without an energy pool (`packages/core/src/observe.ts`), and `cardHead` prints none (`packages/protocol/src/text.ts`).
  These words carry none either, by the first decision. One of two things must show them: the fall's view
  (fall-value's `fallObserve` and `fallNarrate`), or a core member for a module's card head, which is a contract change.
  The shell's client draws the cost from `ManaCost` (LN2052).
- Contract (`bible/plan.ts`, `mechanics/types.ts`): `scalesSaid` has no words for a number per food in the fall or per
  food put down ("for each food in the fall", "for each food you put down this turn"). No named card uses them, but a
  pool card that did would fail `mechanic.scales-stray`. `SCALE_COUNTS` has no count for F5 `doubled`'s bites.
- The words lane: asks `T4-terms` and `T4-terms-reading`. Until both land, the kit reads no Pelagic terms.

## Late notes

| Row | Taken or not mine | How, or why not |
| --- | --- | --- |
| LN2003 | taken | The words put Magic's plain rules in Pelagic's own words: laid, Rested, follower, trick, source. |
| LN2011 | taken | Every rule word is a term in `content/terms.ts`, reached by asks `T4-terms` and `T4-terms-reading`. `terms.test.ts` runs `wiki.rule-word`. |
| LN2032 | taken | As LN2011. The one word left over is the ink's "Block" (see What I need from others). |
| LN2039 | taken | GameTerms in `content/terms.ts`, with the four kinds only. |
| LN2046 | taken | Found by path through the words lane's re-export. Each page line names its subject again, which `terms.test.ts` checks. |
| LN2060 | taken | (a) and (b): words in the rules' own terms, plain and short, one rule a sentence. Hot Plume's name is fall-value's. |
| LN2062 | taken | F10's two arms worded and tested. The numbers arm is the promise 27 break. |
| LN2063 | taken | (b) plain lines. (c) promise 27's example: an upgrade never one number by a little. |
| LN2073 | taken | F13's by-rule arm is worded in the rules and in the Bite term. |
| LN2075 | taken | Vent's figure is read from `t.vent` in rules and terms. |
| LN2077 | taken | F5's `grows` arm is worded and stated as put down this turn. |
| LN2080 | taken | Feather Star and Pick Through open apart from Whisk (`page.look-alike` test). |
| LN2083 | taken | The floor's figure is read from `t.floor` in the rules and terms. |
| LN2084 | taken | My part: the terms use only the kit's four kinds, and the Unknown term says none hands over a card for nothing. |
| LN2001, LN2002 | not mine | T2's title and T1's theme. |
| LN2004 to LN2008 | not mine | The starter, the gang, the button and the lean: other units. |
| LN2009, LN2010, LN2012, LN2016, LN2018 | not mine | T7's phone build, T7's wiki, W1's tutorial, T7's screen, T6's look. |
| LN2013, LN2014 | not mine | The pool unit's makers and bridges. |
| LN2015 | not mine | The pack's Unknown ways. The term's line agrees with them. |
| LN2017 | not mine | Statics read at use belong to fall-play's `floor.ts`. The words say "Your other Shoal strikers" and do not stamp. |
| LN2019 to LN2022 | not mine | The King Below's rows, as LN2022 places them. |
| LN2023 to LN2026 | not mine | T1's brief, research, references and list. |
| LN2027 to LN2031 | not mine | Colours, deck shape, F1, basics and the lean: other units. |
| LN2033 to LN2038, LN2040, LN2041 | not mine | T6's and T7's pictures, comparison and stage, the Codex seats, T3's. |
| LN2042, LN2043 | not mine | Deeds pay (`run.ts`) and the pack's Unknowns. |
| LN2044, LN2045, LN2047 to LN2051 | not mine | T6, T7 and G1 rows. |
| LN2052 | not mine | T7's cost marks. The text game's cost gap is under What I need from others. |
| LN2053 | not mine | The architect's ask `T4-snow-word`. |
| LN2054 to LN2059, LN2061, LN2064, LN2065 | not mine | T7's, T5's and T3's rows. |
| LN2066 to LN2068 | not mine | core-asks, the measures, catch. |
| LN2069 to LN2072, LN2074, LN2076, LN2085 | not mine | T5's readings. The ink term says the first ink is given. |
| LN2078, LN2079, LN2081, LN2082 | not mine | Counts (fall-value), the pool's 56 cards, the rival's ramp, A3's keepsake sizes. |

## Done and open

Done: every named card worded at both tiers, every keepsake worded, the tier word, 59 fall rules under every arm,
the scales statement, 69 rule terms with makers and readers from the data, three test files (promise 27 and five breaks
caught), and ask `T4-terms-reading`.

Open: the ink's "Block" word (one sentence in the ink unit's file); a text-game card head with no cost or body; the
plan's scale words for fall and put-down amounts; and the two asks to the words lane. The stage checks read the
fall's cards once the pack lands.
