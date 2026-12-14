# T4 r2 p0 unit-4-worth: the cage's value and its counts

Lane `yard-trunk-lanes/harness`, branch `yard/beast/T4`. Nothing committed: the integrator commits.

## What I wrote

| Path | What it is |
|---|---|
| `yard/games/beast/mechanics/cage/value.ts` | `cageValue`: the cage's fight state in health at a search's leaf. The cells' prize money (the one term times `runWorth`); a room that walked in because a door cleared the one before (LN38); the cage as the turn's end will leave it (a held door costs its price, so the worth falls by the door's price a bar short; past that the burst); bars as far as they will stand and cover what is loose; Cornered by its next hit; Hype by the best reader the deck holds, capped by what the room can take; this turn's big noise and Megaphone by the readers in hand; a power down by the turns the room has left. Exports `FOE_HP`, `FOE_STANDS`, `BAR`, `BLOCK`, `prizeWorth`, `cellPay`, `roomsBrought`. |
| `yard/games/beast/mechanics/cage/counts.ts` | `cageCounts()`: the seven counts of `CAGE_COUNT_IDS` in order, each with `read`, `set`, `says` (2.9's sentence), `claims` and its core mechanic. Each reads what the screen draws (words.ts `cageView`): Fright with its panic in it; Hype and the big noise only where the view draws them. Each `set` leaves a state the rules reach: a thing under its nerve leaves the cage, a thing with panic is at its nerve, Cornered's stacks are sized as a burst sizes them, and the push moves through its panic alone. It does not import index.ts, which calls it as it loads. |
| `yard/games/beast/test/value.test.ts` | Replaces round 1's. 11 tests, by behaviour on the cage fixture. |
| `yard/games/beast/test/counts.test.ts` | New. 11 tests: the declarations; each read equals the view over greedy fights; each set read back; each claimed source raises and lowers its count in play; each claimed move shows when the count is taken away, read with sim's `movesOf`. |

Both test files pass (22 tests, 0.6 s). `tsc -p games/beast` shows no error in my four files.

## Shown by behaviour

All with the searching player (t2) on the fixture, beside a blind copy whose cage states no value:

- **LN38.** In the wave fight, with the moth one Fright from its nerve: with the value it plays Hello, Everybody! and the door brings the wave in. Without the value it leaves the moth loose.
- **The held door.** With a moth short by 1 or 3 bars (2 or 6 health), it holds. With 20 short (40 health), it lets the cage burst. On the fixture the switch falls between 5 and 8 bars short.
- **Hype.** At Hype 10, with a moth in a cage its bars just hold, it plays Go Viral and holds the door when The Unboxing is in the deck. With no Hype reader in the deck it keeps Go Viral in hand.

On the pack, `mechanic.contract` run alone fails only on the dare's `cleared` (the sibling ask `T4-cleared-stays`). The value is finite and changes nothing in the probe. In a whole t2 run, the value costs about 9 µs a call, about a tenth of the run's time.

## What T5's count checks will read (a preview, not this gate)

I ran `content.counts-explained` and `content.count-twice` on the pack, with verdicts in my scratch.

- `content.count-twice` passes.
- `content.counts-explained` fails 4 counts:
  - **Hype.** The Biscuit Tin is Nan's first choice, so Hype stands at 3 in 137 of 161 fights in decks with no card that reads it. It shows nothing.
  - **Cornered.** It is raised and spent in one step: the burst's hit lands in that same turn. Filed as `T4-count-same-step`.
  - **The big noise.** It is drawn only beside a reader, so the share probe finds none of its makers. Filed as `T4-gated-makers`.
  - **The dare's open dares.** These are unit 6's.
- Fright, panic, push and bars pass. Each is raised as claimed, and its most-shown move is the one claimed.

## Kept from round 1

Round 1's pen value is gone with the pen. I kept its leaf prices (`FOE_HP`, `FOE_STANDS`, from eval.ts) and the shape of its tests: a blind copy and the searching player's door. I did not keep its pricing of a catch as the whole room on every catch: see decision 1.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| LN38 by crediting a room that walked in after a clear (a wave due only as the room clears, which is how the routes stress refills), at the leaf's price of it and a thing's standing more | Every cell worth the full room (round 1; the value.ts stub's words) | A cell worth a room everywhere makes holding the door worth any price: hold − burst ≈ room − price. sim.py met the same and capped holds in its pilot (`HOLDK`), which the harness's players lack. With the credit, the player holds at 2 to 10 health, bursts at 16, and still shuts the last door | Add `roomsBrought`'s room to every cell in `cageValue` |
| A point of prize money is worth the chassis's dollar (0.1, eval.ts `optionalGold`) times its common card (50), over the game's common card price: 0.5 in the pack | 1 a point, or unpriced | The pack's economy is the chassis's at a fifth (content economy). The price follows A3's prices | `CHASSIS_DOLLAR`, `CHASSIS_COMMON`, or `tuning.runWorth` |
| The Fright count is the view's Fright, panic in it; panic is its own count | Fright capped at the nerve | The view draws "Fright 11 of nerve 8, 3 past it". `count-twice` passes, because panic works through Fright | `read` as `maxHp - hp` |
| The push count's `set` moves only its panic. The things' own push stays | Empty the cage (it would then read as a count that takes foes out), or add a contract field | No state holds the base push. The push's most-shown move is costs at the turn's end, as its sentence says | A push offset in `CageState` (contract) |
| Hype and the big noise read through the view | The raw state | 2.9 draws the noise only beside a reader. The raw count would stand in every fight with Hello, Everybody! and show nothing | Read `s.hype`, `s.noise` |
| Bars claim `out` and `guards` at the turn's end | `out` alone | On greedy runs, guards is shown most (65 fights) beside out (53) | `claims.does` |
| Fright and Hype claim a card as their raiser, not the turn | Add the turn for The Stick of Chalk's door (Fright), and for Ring Light's and The Crowd Goes Wild's doors (Hype) | 24 runs met neither turn raise. A claim play never shows is itself a fault | Add `"turn"` and a clause |

## Late notes

109 rows, LN6 to LN256. None came while I worked. The per-row list is in the result. Taken: LN38, LN229 and LN232, with LN172, LN174, LN177, LN153 and LN12 as they bear on these files. Every other row is not mine.

## Done

- `value.ts`, `counts.ts` and their tests, as above.
- Filed `T4-count-same-step` and `T4-gated-makers` to the harness.

## Open, worst first

1. **Hype stands where nothing reads it.** This comes from the Tin, and from makers with no reader. `content.counts-explained` will fail it at T5. The view draws Hype "once the deck names it or he has some" (words.ts `cageView`, unit 5). 2.9 says the noise is "drawn only in a deck that reads it, as Hype is". Drawing Hype only beside a reader would move the count with it, because counts.ts reads the view. But it would also hide Hype's makers from the share probe in decks with no reader, the same problem `T4-gated-makers` names for the noise. The choice is the integrator's or A3's.
2. **Cornered is read as showing nothing** (`T4-count-same-step`).
3. **The big noise is read in too few fights** (`T4-gated-makers`).
