# Mothlight's new card pool

You said Mothlight's pool was small and its runs felt the same. This is where that stands now. It was built, tuned and
then checked by a seat that built none of it. The details are in `moth-pool-check.md` (the check) and
`moth-pool-tune.md` (the tune).

## What the pool is now

- **73 cards and 27 relics.** It was 23 cards and 12 relics. There are 4 starters, 29 commons, 28 uncommons and 12
  rares. Four relics are lanterns, the first choice of a run.
- **Six kinds of deck:**
  - Wick: end the turn on 1 energy, bank Grit, then hit many times.
  - Ash: burn cards and get paid for the pile.
  - Trail: many cards in one turn.
  - Lamp: energy and cards saved for a later turn.
  - Brine: Bleeding.
  - Fog: Exposed, Shaken and a skipped enemy move.
- **Rewards offer four cards, not three**, so you can find a deck's partners in the wider pool.
- **The last two bosses grow.** Their third move gives them Grit, so a deck can't block one cycle of moves and coast.

## Pairs worth knowing about

No card names its partner. A few that the players proved:

- A card that gives back the last card you burned is strong with a free card that draws.
- Grit cards pay best with the cards that hit many times.
- A card that draws and then burns cards from your hand makes your hand-junk useful.

There are more than these. Some pairs the designers expected didn't hold up when measured.

## What was measured

Every number here comes from the workspace's own players on seeds no earlier seat used.

- **Runs differ more.** Two winning decks now share 30% of their added cards; before it was 54%. Every old winning run
  held the same three relics; now 5 of 83 do. Only 37% of normal fights end on turn 1, against 84% before. Before,
  the first turn was the whole fight.
- **Hard got harder.** The strongest player wins 41.5% of Hard runs, against 53% on the old pool. The expert player wins
  35.5% against 41.5%. Regular is still won every time. The tuner had Hard back at the old level, but that held only on
  the seeds it tuned on.
- **The fights end.** No fight in 600 runs went unfinished.
- **No one card carries a deck.**

## What I fixed

- **The game crashed.** At 1024 by 768, with eight cards in hand, 16 of the new cards blanked the screen. The cause was
  in the card's text fitting. It is fixed, and no other card or game draws differently.
- **Echo Chamber lost its live number in hand.** It now shows what it deals again, plays and Grit included.
- **Two texts were too long or used workshop words.** Pyre's words were cut off, and Lantern Hook said "Junk". Both
  are shorter now.

## What is still not right

- **Twelve cards are never picked** by any computer player in 500 runs. Among them: Ship's Bell, Relight, Shatter,
  Tallow, Bellows and Sea Fire. They work when forced into a deck; the players' drafting can't see their value. To the
  players the pool is 57 cards wide, not 69. Your own runs are the real test of them.
- **One lantern is always taken** (Slow Match, every run), and Star Chart is taken in 9 of 10 runs.
- **At the smallest window (1024 by 768) with eight cards in hand,** eight cards still have words cut off. The worst
  are Sea Fire, Lantern Swing, Kingfisher and Tide Mark. Seventeen cards lose their picture there. At 1280 by 720 and
  larger, everything fits.
- **Many cards share a picture:** 40 pictures for 73 cards.
- **A slow, safe deck still exists, but it's short.** Block cards plus banked Grit beat the last boss for about 5 health
  in under 7 turns. No computer player builds it.
- **Fog Lamp hardly ever fires.** One Shaken is gone by your next turn.

## Play it

From `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-moth-pool/yard`, run
`node tools/play-server/serve.ts --dir packages/shell/dist/mothlight-pool-play --game mothlight --port 4876` and open
http://127.0.0.1:4876/.
