# T2 r1 p0, draft 4: Dig Quietly

The draft is `docs/yard/delve/story/draft-4.md` in the gameplay lane
(`yard-trunk-lanes/gameplay`), written blind, in the shape LN13 sets.

## The hook, the title, the villain

- **Hook.** Himself had the made pressed out of clay to do his work so he would never have to; their work keeps him
  awake; and his cure is to press them all flat and start again.
- **To a friend.** "You're clay, and your lazy maker wants you quiet. Permanently."
- **Title.** Dig Quietly: the two words on his tablet. No game, film or book by that title was found. Keep It Down
  is taken by an itch.io game on the same premise. Greenware and Deadwork were free but do not carry the hook.
- **Villain.** Himself, the maker of three worlds, met in the intro as a voice up through the floor. Each act's boss
  is a remedy he sends: the Noble Rot, then the Salt Cellar, then Himself.

## What the draft holds

1. The hook, the story on one page, and the test for playing the comic frame straight enough to carry a last boss:
   the stakes are lethal and never undercut, the comedy is only in voices, and the last fight is in earnest.
2. Four titles checked on the web on 2026-12-07, and the pick.
3. The villain, and each boss's tie and harm in the words a run reads before the fight.
4. Eight recurring people with a want, a fear and a placed line, and who introduces whom. Hob dies at the Act 2
   seam.
5. Three places around the colour wheel: cobalt on white, celadon and salt white, violet and turquoise. No place
   takes colour from wood, earth or flame. Night falls when Himself lies down. Its tell is the snore stopping.
6. The run layer: one descent, opened block by block as a cross-section face. Din bills later, as arrivals. The
   Damp is home and is safe because it is muffled. The draft says what is carried and what can be lost, and how
   the face differs from the lead board, Spire's map and Dome Keeper.
7. The spine and pool of each act: 14, 11 and 9 pool pieces, so Act 1's pool is largest, with follow-ups. Every
   piece has a way in, a way out and a reason for its fight. Every optional step pays. Grievances are the
   collectible, with 3 or 4 at the finale. Three sample runs.
8. Every cutscene, each counted within 12 words a panel and 48 a cutscene.
9. All 15 of Spire's screens and all 17 of the founder's, each marked ours, changed or absent with a reason.
10. Every proper name checked against the list "Belongs to one game" and on the web. The draft also names the
    nearest works: The Neverhood, The LEGO Movie, Feet of Clay, Don't Wake God and Dome Keeper.

Section 11 maps the story onto `types.ts` for the synthesis, with role ids so that no id carries the title or the
hook. Section 12 takes all ten method defaults.

## Checked

- A script counted words in all 25 cutscene panels and in every case opening and close. Each is within its limit.
- A grep found no colliery noun (scrip, union, flood, company, coal) in a player line. No line says a thing has
  no effect.
- The dates agree: every "forty years" is the time since the Old Floor was pressed and the Top was made.
- `pnpm yard check --stage T2` was not run. The story checks cannot read delve until ask `T1-story-table` closes,
  and no `story.ts` exists yet.

## Done, and open

Done: one complete story draft, committed to the comic frame. Open, worst first:

- The run layer is a new layer behind an interface. That is size L, and it does not exist yet.
- The comic tone's fit is a reader's and the owner's call. The draft gives its test, but no reader has run it.
- The story checks cannot run on delve until `T1-story-table` closes.
- The title search was a web search, not a trademark search.
- Nobody has measured whether the snore and a darkening light read as a timer (K14, T5).
