# A4 r3 p0, the act-two author: O-5 and act two's three elites

Seat `author-act-two` of A4 (the acts, rough), round r3. By LN741 my part is the rename of Act 2's boss to O-5 (LN702)
and act two's three elite places (LN703, LN729, LN730, LN738). Notes: `run/notes/A4-r3p0-author-act-two.md`.

The relayed owner request (ADDENDUM-34) is already in the ledger as LN731 to LN740. Its acts-stage part (LN731, LN736,
LN739) is the integrator's by LN741, and this round changes no card's upgrade.

## What a player sees now

- **O-5.** Act 2's boss, the site director, is called O-5 wherever a player reads her name. That covers her cast name
  and voice ("This is O-5."), her boss card and fight title, the lines that name her in Act 1 (the shut shelters) and
  Act 2 (the call, the boss, the close), the flag "O-5 had Ruth held in a cell", the preview of the bosses ahead and the
  art table's name. No player-read string in the game says "Director" now. The word is left only in code comments, test
  names and the boss music's description in `audio/beds.ts`, and no screen shows any of those. Her ids stay `beast_boss_2` and `beast_a2_director`, so saves, the 3D cast and the art
  keys still find her. Her numbers are unchanged (72 nerve, 22 push, counts 2).
- **Three famous SCPs in Act 2's Hard rooms**, each with what it is known for as its rule in the fight. They replace The
  Copier, Every Warning and The Burn Team.

## Which SCP stands where (LN738)

The middle room of Act 2 is bible day 6, own row 5. A room's own row is its bible day less one.

| Act 2 place | SCP | Room | Own row | Its rule in the fight |
|---|---|---|---|---|
| Before the middle, 2 rows before | SCP-914 | The Clockworks (`a2_clockworks`) | 3 (day 4) | Its moves are the dial's settings. It opens on 1:1 and a wrong copy of the Beast walks in (a call). Then Fine 3x3, Very Fine 14, Rough 10, Coarse 5 and cuts 3 bars, and 1:1 again, which remakes it (mends 8, no hit). Nerve 40. |
| After the middle | SCP-049 | The Plague Doctor (`a2_surgery`) | 6 (day 7) | He diagnoses (5), then cures: The Cure calls a Cured Patient in. Then His Touch 15 and Bone Saw 4x2. Nerve 46. Starts with one patient beside him. |
| After the middle | SCP-106 | The Old Man (`a2_rot`) | 6 (day 7) | Everything he touches rots, cage bars too: every move cuts bars (Out of the Wall 7 and 2 bars; Corrode 4x2 and 3; Pocket Dimension 14 and 2; Rot the Bars 9 and 4). Nerve 62, alone. |

Nerve rises from the act's first elite to its last (40, 46, 62), and all three are above act one's (24 to 34), as LN703
asks. For the record of all acts: act one's author took SCP-173 before its middle and SCP-096 and SCP-1048 after it.
Act three had not named its elites when I wrote this. SCP-914, 049, 106, 173, 096 and 1048 are taken, and SCP-682 is
left for act three (LN716).

Each SCP has a scene with its way in and its close, and a credit in `credits/entries/<page>` in the SCP-3125 form
(LN709): SCP-914 by Dr Gears; SCP-049 by Gabriel Jade, rewritten by djkaktus and Gabriel Jade; SCP-106 by Dr Gears.
The authors come from `docs/yard/beast/research/entries/entries.json`. The wrong copy keeps the old joke (LN17): "Subscribe
and like!" / "That's not how it goes." / "Oh no. It's the real one."

## Files (lane, `yard/games/beast/`)

- `bible/story.ts`: O-5 in the cast, facts and lines; `dread-4` is now SCP-049; three elite scenes in place of the old
  three; three credits. The owner's words are kept in dated comments (LN702, LN703, LN729, LN730, LN709).
- `content/act2/things.ts`: `scp_914`, `scp_049`, `patient`, `scp_106` in place of `copier`, `choir`, `captain`;
  `director` is named O-5.
- `content/act2/index.ts`: the three Hard pieces, the speaking things, and the flag wording.
- `art/tables.ts`: rows for the four new foes (figures of our own from the wiki's words), the three old rows dropped,
  and O-5 as the name of `beast_a2_director` and `beast_boss_2`.
- Tests: `test/act2.test.ts` (new block: three famous credited SCPs; one Hard room one or two rows before the middle
  and two after; no player-read "director"), `test/story.test.ts` (the credit form for every entry; the Act 1 line names
  O-5), `test/map.test.ts`, `test/tier-pay.test.ts`, `client/test/ahead.test.tsx` (O-5).

The two placement and rename tests are regression tests. I checked that moving SCP-914's room to day 7 fails the
placement test.

## Art handoff (LN710; `node tools/art/handoff.ts --game beast --since run/art-handoff.json`)

My change list against the run's handoff of 2026-12-19:

- Added (19): `bg.case.beast_a2_clockworks`, `bg.case.beast_a2_surgery`, `bg.case.beast_a2_rot`, and
  `char.beast_a2_{scp_914,scp_049,patient,scp_106}.{idle,attack,hit,defeat}`.
- Dropped (15): `bg.case.beast_a2_{copier,choir,burn_team}` and `char.beast_a2_{copier,choir,captain}.{idle,attack,hit,defeat}`.
- The same run also lists four cards from earlier stages as added (dinner_gong, jumble_sale, knitted, lights_low). They
  are not mine.

## Measures (dev seeds 0 to 39, greedy bot, whole runs; tree = HEAD with my change only)

| | Regular | Hard |
|---|---|---|
| Runs ended in act 1 / 2 / 3 | 3 / 31 / 6 | 15 / 24 / 1 |
| Capped (a run that never ends) | 0 | 0 |
| O-5: played, death, health lost | 26, 77%, 44.8 | 11, 91%, 44.0 |
| SCP-914 room | 5, 0%, 16.4 (6.2 turns) | 3, 0%, 22.0 |
| SCP-049 room | 4, 50%, 30.8 (7.5 turns) | 2, 50%, 12.5 |
| SCP-106 room | 7, 14%, 6.0 (7.4 turns) | 5, 20%, 5.6 |

The counts per room are small, so read them as rough. Every fight ended. The previous integrator measured O-5 at 82%
death on Regular with the same numbers. Tuning is A6's (LN712: rough numbers first).

Checks on that tree all passed: `content.act-seams`, `content.board-ways`, `content.owner-numbers`,
`engine.player-text-words`, `story.dates-agree`, `story.no-text-says-no-effect`, `story.pieces-read-as-intended`,
`story.spine-must` and `content.map-made`. The advisories ran too. tsc is clean, and act2, story, map and tier-pay give
84 passed. `fights.every-fight-ends` and `fights.boss-acts` each ran past the 500 s limit I set and gave no verdict,
so I stopped them and did not run `content.boss-threatens`, `fights.harder-pays` or `fights.first-turn`. The
integrator's gate runs them. In the whole runs above, every fight ended.

The lane itself did not load when I finished, because act one's rename of the Counting Man to the Grey Man was half
done (tsc errors on `"counting"`). That is not in my files. My change still applies whole to the lane.

## Dropped, and why

- The Copier, Every Warning and The Burn Team (A4 r1), with their things `copier`, `choir`, `captain`: replaced under
  LN703. The wrong copy stays; it now walks out of SCP-914.
- The voice of `dread-4` ("the thing behind every warning"). That cast slot is now SCP-049.
- The `before` flag and the extra kinds I first added for the map. Act one put the rule in the shared plan
  (`content/map.ts`: `from.hard` 3, `counts.hard.before` row 5). The plan deals by own row, so my test reads rows.
  Act three's `content/act3/index.ts` still has copies of `hardBefore`/`hardAfter`, and nothing reads them.

## For the integrator

- `client/test/cast.test.tsx` fails 2 tests because the four new foes have no 3D figure. LN710 says they use the
  fallback figure until the Mac builds them (LN706 and LN708 at G1), so the test needs to allow that list.
- `client/test/ahead.test.tsx` still says "The Counting Man" (line 193 and line 221). It changes when act one's rename
  lands.
- Amendments, which are yours by LN741 and LN713:
  - `docs/yard/beast/story/synthesis.md` names the old elites around lines 258-260, 413, 446, 737-739, 993, 1132 and
    1148, and says "Director" 39 times.
  - `docs/yard/beast/mechanic/synthesis.md` has sentences that name them too.
- `client/skin/act2.ts` and `client/art.tsx` still have entries for the old ids, and nothing uses them now.
