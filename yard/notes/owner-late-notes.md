# The owner's newest notes (appended by the maintainer while runs are going)

These outrank the brief you were started with where the two differ. Each is in
full in `docs/yard/BRIEF.md` on the main branch (pull it, or read
`/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/docs/yard/BRIEF.md`).

## 2026-12-06, BRIEF 5.14 (what it asks of the gameplay branch)

1. **Between acts the player heals fully or nearly so.** "instead of going from
   a force battle to a force battle, you heal and you should just heal fully or
   near-fully in between acts." Rule 101's heal after an act's boss becomes full
   or near full on Hard and Regular (decide which by what Act 2 then asks, and
   say so). So HP carried into the next act is no longer a tuning lever, and an
   act's boss can be sized to take a built deck close to the edge. Another run
   is writing the cutscenes and removing the forced fight that follows a boss;
   do not build those here.
2. **An optional step always pays something small.** "the fact that they have
   no impact AND that you say they have no impact is truly, worst of all
   possible worlds ... I'd like it if you had a small benefit from all of them.
   Something like they drop a little bit more coin, or you get an extra card
   pick, or maybe it triggers an elite to spawn (it's a hot tip; you have to
   chase it down the next turn or lose it), or you get a little bit of healing
   at the end. It can be randomized." Whoever builds cards (the `cards:build`
   step) owns this for Act 1: every optional step (rules 41 to 43; today several
   only set a flag) gets a benefit from such a table, the story flag kept
   beside it, and no rule, card, tooltip or wiki text anywhere says a thing has
   no effect. The hot tip is a lead to an elite that is lost if not followed
   next.
3. **Rarity.** "every boss always drops only rare cards, and just the mechanic
   of increasing rarity until you see a rare ... rare cards are not just
   commons but better, but having them have sort of their own identity.
   Uncommons kind of in the middle ... sometimes it is better to pick up a
   common than a rare." Rules 101 and 124 already do the first two; keep them
   and check they work as written. The design ask is for the card designers
   and the builder: each rare does something no common does (the spikes and
   the multipliers live here) and is the swingiest card of its deck; a common
   is sometimes the right pick over it.
4. Nothing else in 5.14 (the story, the Act 2 flood, art, the office) is this
   run's to build.

## 2026-12-06, later (BRIEF 5.14, additions)

5. On rarity: "The rules are guidelines, they're not 100%. Slay the Spire has
   adrenaline, which is always a good card but it's not like a build-defining
   card. It's just you never are sad to pick up a fucking adrenaline." So item 3
   is a lean, not a law: most rares are swingy and have an identity of their
   own, and a rare that is simply always welcome is a good rare too.
6. "card rarity should have a visual indication." The observation's card view
   must carry a card's rarity (check that it does on every card face, offers
   and the deck included); write the client's ask in gameplay-client-asks.md.
   The mark itself is being drawn on the client branch.
