# T2 r1 draft-1: report

The draft is `docs/yard/delve/story/draft-1.md` in the gameplay lane (`yard-trunk-lanes/gameplay`), the path LN13 gives. It takes research.md 4.1's warm frame and commits to one design.

## The draft in four lines

- **Hook.** Someone in a mountain village has been starving the little folk who hold the mountain up, and the village's newest miner digs down to set it right before Midwinter Night.
- **Ten words.** "Little folk hold the mountain up, and someone's starving them."
- **Title.** *The Quiet Seam* (beside *The Keeping Lamp* and *Midwinter Deep*, each searched on the web).
- **Villain.** Reuben Hart, the innkeeper at the shaft head, share-bearer for thirty winters. For three he has fed the village's share to beasts he raised to hunt the little folk, who kept his son. Met in the intro; the Act 1 and Act 2 bosses answer to his whistle on spine lines.

## LN13's ten items, where they are

1. Hook, sentence and ten words, with three rejected alternatives: §1.
2. Three titles checked on 2026-12-07, two more dropped (one too near the founder's licensed novel *Minecraft: The Mountain*), the pick: §2.
3. The villain, the three bosses, the tie each run hears, the harm said before each fight, and each boss case's opening: §3.
4. Ten people (eight recurring), each with a want, a fear, a line placed on a spine scene, and who introduces whom; dates that agree: §4.
5. Kettle and three depths, each with its ground and light (slate blue and winter sky; copper green and lichen glow; violet crystal and cyan lake; no wood, earth or flame), what lives there and why it fights: §5.
6. The run layer, the Cut: a dug cross-section a depth per act, tells instead of icons, nights at home, noise that makes later nights heavier and never takes what was dug; what is carried and lost; how it differs from the lead board and Spire's map; its size, L: §6.
7. The spine of each act, pools of 12, 10 and 8 with elites and nights, follow-ups, optional steps that pay, the turn's hints with covers, the share (3 or 4 pieces), and three runs as players tell them: §7.
8. Six cutscenes, each within 12 words a panel and 48 in all, and the ending (the deep given new terms; Reuben lives): §8.
9. All 15 of Spire's screens and the founder's 17, each marked ours, changed or absent with a reason: §9.
10. Every proper name against the "Belongs to one game" list, six on the web, two dropped and renamed ("daystone", RuneScape's; "Kit", the first game's relic word); the nouns shared with Four Dollars' Act 2, counted: §10.

## How it was checked

- Every cutscene panel and total, and every boss opening, counted by a script against the limits.
- The shared nouns with `docs/yard/noir/story-v2/STORY.md` §3, §5.2, §6.2, §7.2 to §7.4 counted by a word-boundary script over 47 nouns: the colliery's own (coal, colliery, company, scrip, union, strike, flood, sluice, black glass, deep shift) appear nowhere in the draft.
- The share's numbers (bread fixed, cap 3, floor 2, promised 3 to 4, two elite finds of different kinds) read against `deal()` in `packages/lint/src/story/collectible.ts`: every route ends with 3 or 4, and no elite's find can be sold.
- `pnpm yard check --stage T2 --game delve` was not run: delve has no `story.ts` yet (the synthesis writes it), the story checks cannot read delve until ask `T1-story-table` closes, and the gate writes the run's verdicts.

## Done

One whole story draft in the warm frame, covering LN13's ten items, with its hook, title and villain first.

## Open

- The Cut is an L run layer and needs the run-layer interface before A4. Nobody has costed it on the engine.
- The draft is not yet data; the story gates have not run on it.
- Whether nights that come "around every third dig" read as a clock is untested (fork K14).
- Act 3 ends on a winter night, as Four Dollars' Act 3 does; the words differ.
