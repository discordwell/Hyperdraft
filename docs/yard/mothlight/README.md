# Mothlight

Three dark beacons. One little moth. Bring the night ferry home.

From `yard/`: `pnpm yard play --game mothlight --port 4876` in a browser, `pnpm play --game mothlight --seed 1` in text. Continue returns to a saved run; a changed content hash ends the save.

## The rule the game is about

End your turn with exactly 1 energy and gain 2 Flame: +2 damage a hit for this fight. Win a fight with exactly 1 energy left and the lantern stays lit: the next fight starts with 2 Flame, and 2 more for each win like it in a row. Miss once and it goes out. (`mechanics/wick.ts`; `grit` is Flame's id in the rules.)

## Where things are

| What | Where |
| --- | --- |
| Cards, one file a plan | `yard/games/mothlight/content/cards/` (`kit.ts` holds the words they are written in) |
| Relics and starting lanterns | `content/relics.ts` |
| Foes: health, moves, and the one rule each has about what you play | `content/foes.ts` |
| What those rules do, their words, and the marks on a foe's plate | `mechanics/foes.ts` |
| Who meets you together, and where | `content/coasts.ts` |
| What a card held over a foe would do | `client/outcome.tsx` |
| Pay, prices, rest | `content/economy.ts` |
| The wick and the lantern | `mechanics/wick.ts` |
| The 3D sea, Pip and the foes | `client/skin/`, tied to the shell's replay clock in `client/crossing.tsx` |
| Pages between fights | `client/views.tsx` |
| Every sound and all the music, drawn by code in the page | `client/audio/` (`cues.ts` says what each event sounds like; `node games/mothlight/client/audio/render.ts OUT` writes a WAV, a picture and the measured levels of each) |
| What comes next | [next.md](next.md) |

Drag a card out of the hand onto the stage or onto a foe. A click or a tap never spends one; letting go back in the hand cancels.

## Numbers on 2026-12-22

The searching test player (`t2`, runs from the `dev` seeds), on Hard: 57 of 160 won, 23% of ordinary fights won on turn 1, no run lost in Act 1. On Regular 39 of 60. These are a bot's numbers: they compare two builds, and do not say how often a person wins.

The seed deals each act one of its hard fights and one of its bosses, and what the last run met goes to the bottom of the pile (`packages/core/src/run/deal.ts`).

Set on the same decks, the hard fights of Acts 2 and 3 cost 10 to 14 of about 50 health and the dearest ordinary ones 9 to 10.

The bosses of Acts 2 and 3 against the decks that won runs held as they met them: the quickest quarter of those decks took 3.8 to 5.0 turns on average and lost 11 to 13 of about 50 health.
