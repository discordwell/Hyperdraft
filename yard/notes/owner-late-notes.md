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

## 2026-12-07, from the maintainer: what the strategy-discovery tool found on Act 1, Hard

Not the owner's words; findings for whoever builds and measures cards. The tool
is on the branch `yard-meta` (worktree
`/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-meta/yard`:
`packages/discover`, `notes/discover-noir-act1-hard.report.md`,
`notes/discover-verify.md`), cut from this branch at 2562539f. Read the two
notes. Each claim below was confirmed by an independent check on fresh seeds.

1. **Spending Spit on Your Hands is the card** (+6 HP a fight on elites and
   bosses); playing it is worth nothing. The expert preset plays it on 29% of
   draws. Loose Thread is a second card of that shape (its spent text, +6 to
   +10 HP a fight); the expert takes it at 1 of 32 offers.
2. **One upgrade is worth about 15 points of Act 1 survival on Hard**; never
   Studying costs 12.
3. **A Block engine outlasts every Act 1 fight.** The Habit that gives Block
   on every spent card (Filing System, two copies) with energy, drinks and draw
   ends Act 1 at 69 of 70 HP on Hard, 25 of 25 runs, about 20 HP a fight better
   than the expert's builds. It does this at 7 to 19 damage a turn over 15
   turns. Under BRIEF 5.10 the answer is not a cap on the Habit: fights that
   can be outlasted for ever are what is conservative (enemies that do not
   grow within a fight, nothing that punishes a long one). Give long fights
   teeth the player can see coming, and let damage builds end fights first.
4. **Grit with multi-hits barely multiplies in Act 1 as it stands** (damage a
   turn beyond the two cards' sum: +0.4 to +1.2). The owner's winning deck
   was that pair plus draw and Block over three acts, so the multiplying
   systems the designers propose need to show up in this measure.
5. **The turn-search pilot is itself a limit**: a rollout pilot beats it by
   5.9 HP a fight, and it overplays a Shaken-and-Block card in a race fight.
   When you name "the strongest line", say which pilot played it.
The tool can be pointed at a build of this branch to check a claim (a card's
use, an upgrade, a pair, a build against the expert's): see its README. Hold a
claim only when it repeats on 48 or more held-out fights and at a second seed.
