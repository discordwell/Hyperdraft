# T2 r1 p0, draft-1: Pelagic's story

The story is written whole in `docs/yard/pelagic/story/draft-1.md`. No code changed.

## What it is

- **Hook.** The shoal your island lives on has stopped coming up, because a lamp-seller has hung his lamps all the way
  to the bottom of the sea, so you take your gran's steel ball down his line and put out every lamp, with the whole
  deep coming at your light.
- **Frame.** Wenna is a grown caller on an island of light-fishers. Sam Polgrain, a city lamp-seller who was born on
  the island, has hung a line of lamps from his ship to the bottom of the Ditch, the trench offshore. The night shoal
  and everything that hunts it now goes down into his pots, and the catch is jarred as lamps for the city. Wenna goes
  down his line in Gran's ball, the Kettle, and opens every lamp. Polgrain's reason is the story's one reveal: as a boy
  his lamp went out at the bottom of the Dim, and he has feared the dark ever since. It is teased three times with
  plain cover readings.
- **Title.** *Pelagic*, the owner's (LN2001), kept. *Light What You Need* and *The Lamp Line* were checked as
  runners-up; no work holds either.
- **Acts and bosses.**
  - The Dim (twilight): Long Molly, a giant squid staked by his tenders, who has Spargo.
  - The Ink (midnight): Trudgeon, his foreman at the pot-works, who has Gran.
  - The Floor (the abyssal plain and the trench bottom): Polgrain himself at the bottom lamp.
- **Powers.** Four, standing by depth with no wheel and no gods: Glow, Drift, Vent and Brine.
- **The run between fights.** The run page is Gran's ink chart of the trench wall, with his line in red pencil. Stops:
  Fight, Hard fight, Rest, Shop (Spargo, in every act), Lamp, Unknown, Wreck and Boss.
- **The kit.** The lights Wenna frees follow her down and are spent at the last fight.
- **Also in the draft.** Pools with links and optional steps; three sample runs; the intro, the seams, the ending and
  the loss; 39 parity marks; the names table; copy checks; hand-offs to T3, A1/A3/A4, T6/T7, the bible and the voice
  page.

## Checks run

- **`belongs.py check`** on the draft, against a scratch copy of the research folder. It gives 26 hits, and every one
  is a design note naming a work to keep clear of. No player line and no proposed name hits.
- **`titles.py check`** on every encounter, stop and control title, the cast and the powers.
  - "The Lure" and "Sleep" are Magic card titles. They are now "A Light on Its Own" and "Get some sleep", and both
    recheck clean.
  - "Heal" and "Patch Up" also hit, so neither is used.
- **`names.py search`** on the cast, places and titles.
  - Dropped: Merryn (the heroine of *Song of the Deep*), the Drop (a Steam game and a film) and Old Sally
    (a character in *Oliver!*).
  - Act 2 was first "the Dark", a Magic set, and is now "the Ink".
  - Kept with reasons: Wenna, Loveday, Spargo, Trudgeon, and the plain words Kettle, Bucket, Noonday, Ditch, Dim
    and Ink.
- **`pnpm yard check --stage T2`** was not run. The gate reads `bible/story.ts` and `bible/screens.json`, which the
  synthesis writes.

## For the synthesis

- **People.** `hero`, `ally.gran`, `villain`, `recurring.pedlar`, `boss-1`, `boss-2`. Gran's two spans away and
  Trudgeon's leaving are given in section 4.1.
- **Facts.** The two ties and the three harms (section 9).
- **Objects.** `hook.line` (words "his line" and "his lamps"), the Kettle and Gran's lamp, traced at both seams and the
  end (section 12).
- **Hook words.** The scenes *The Slip*, *The First Lamp*, *Into the Ink* and *Gran's Lamp* say them, so they must
  list `hook.line`.
- **Method defaults.** 2 and 7 are not taken: there is no genre turn. All the others are taken.
- **Collectible.** The kit: a cap of 3, the boss tops it up to 1, and the fixed piece is a cloud of the shoal.
  Promised 2 to 4 in all.
- **Parity marks.** Section 10, as data for `screens.json`.
- **Voice page.** Its period and trade, with the word list, are in section 13.

## Open

- The gate is unrun on this draft; the synthesis runs it once `story.ts` is written.
- The foe fork (LN2029) is T3's. The story reads true both ways and leans to a mixed foe: people with decks, animals
  that show what they will do.
