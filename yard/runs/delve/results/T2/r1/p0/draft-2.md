# T2 r1 p0 draft-2: report

**The draft:** `docs/yard/delve/story/draft-2.md` in the gameplay lane
(`yard-trunk-lanes/gameplay`), uncommitted, 651 lines. It takes the eerie frame (LN13) and holds LN13's ten parts.
LN13 names that path, and LN13 outranks this brief's "write only your report and your notes".

## The hook, the title, the villain

- **Hook:** something under the hill town of Saltcote is digging up toward it, a little higher every night, and you are
  the digger hired to go down and meet it before it breaks through.
- **Ten words:** "Something's digging up to the town. You dig down first."
- **Title:** *Holing Through* (the tunnellers' word for two tunnels meeting). Checked against games, films and books on
  2026-12-08: no existing work found. The other two checked: *The Sill*, *Inbye*.
- **Villain:** Orrin Fell, the town surveyor. He was the only one of twelve to come up from below the sill forty years
  ago. He hands the player the map on day one, and he has spent forty years drawing the Folk Below a road up into the
  town.

## What the draft decides

- **Three depths, one descent:** The Downs (chalk, fog, Jago Treen), The White Halls (salt, ice-blue, Verity Sayle),
  Under the Sill (malachite and violet glow, Fell). No light comes from flame. Daystones hold a day's sunlight, so the
  palette comes from sky, fog, salt and glow, not orange on black.
- **The turn:** the knocking is speech. It is teased with plain covers in Act 1, and the first thing nothing explains
  comes at Act 1's end: three knocks answer the player's three. Act 2 covers every knock with the Hushed, who knock to
  talk. The turn becomes overt at Act 2's close. Hint lines by act: 11, 13, at least 16.
- **Cast:** nine people, each with a want, a fear and a placed line, plus who introduces whom.
- **Spine and pool:** a spine for each act, with a pool of 14, 11 and 9 cases around it (L15). Every case has its way
  in, its way out, its reason to fight and an optional step that pays.
- **Collectible:** a stopping. At the meeting point the player builds a wall across the Borer's road from blocks the run
  brought down (terms, sillstone, daystone, salt, token). The block world's verb, build, pays off the hook.
- **Run layer:** one sheet of Fell's survey per act, a cross-section the player digs a route across. The marks on it are
  sounds. The tunnel the player digs is the road night arrivals come along. The home is the station where the cage
  lands at each depth. The draft says how this differs from the lead board and from Spire's map. Its engine size is L.
- **Ending:** the deep gets new terms. It is not cleared, and Fell goes down with the Folk Below.
- **Screens:** Spire's 15 and the founder's 17, each marked ours, changed or absent with a reason.
- **Names:** every name and term is checked against "Belongs to one game" and against Four Dollars' docs and content.
  Five surname clashes found by grep were changed.

## Verified

- **Kit dealing.** The harness's own collectible check (`packages/lint/src/story/collectible.ts`, 1,000 routes) ran on a
  skeleton of every scene's slot, day, group, follow-up and Hard flag. Result: no finding; 3 pieces in 296 routes, 4 in
  704; 10 different finales. The first shape gave 36 and 964, so "fewer" almost never happened. Act 3 now gives blocks
  only at the Tenth and the elites. The skeleton is a throwaway in the scratchpad and was not committed.
- **Cutscene word counts,** by script: each panel ≤ 12 words, each cutscene ≤ 48 with its act card.
- **Overlap with Four Dollars' Act 2,** by `grep -oiw`. The spent nouns (scrip, colliery, flood, union, coal, company,
  police, divers, lake) number 65 there and 0 here. Two words that echoed it were renamed (shift, glass).
- **Not run:** `pnpm yard check --stage T2 --game delve`. It reads `bible/story.ts`, which is the synthesis's to write.
  It also cannot read delve's telling until the harness lists delve (ask `T1-story-table`, open).

## The stage's owner rows

- **L13-story:** this outline exists before any mechanic. It fixes what night is and what the finale's blocks are, not
  their numbers.
- **L32:** built on T1's research. It uses findings 4, 7, 14 and 15, sections 4.1, 5 and 7, `story-sources.md` and both
  parity tables. Nothing was read again.
- **B5.14-pieces:** every pool case names only people met on the spine before its first day, or in the case itself.
  Three sample runs are told as players would tell them. The kit check above measures the deal.

## Done, and open

Done: one complete blind draft in the eerie frame, with its kit measured.

Open, worst first:
1. The run layer is size L. If T3 or the build plan cannot afford it, the fallback is fixed routes on the same sheets,
   which loses the dark-road trade.
2. The story gates cannot read delve until ask `T1-story-table` closes. The parity marks are by hand until ask
   `T1-parity` closes.
3. The finale's blocks have jobs but no numbers (T3, A4). The material ladder is a proposal (A3).
4. The White Hare omen is general knowledge, not read in T1's sources. The naming pass should confirm it.
