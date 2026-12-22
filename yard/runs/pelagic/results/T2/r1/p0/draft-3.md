# T2 r1 p0, draft-3: report

The story draft is `docs/yard/pelagic/story/draft-3.md` in the gameplay lane. It was written blind and is not committed. No code changed.

## The draft in short

- **Frame.** F-deep-3, the research's third: a great body sinks, and every hunter races down to it. No row gives a seat a frame, so the third seat took the third frame. It is played straight.
- **Hook.** A dead whale is sinking to the bottom of the sea, every hunter in the sea is racing it down, and you are an octopus leading a gang of fish after it, to lay your eggs where it lands.
- **Title.** *Pelagic*, the owner's title (LN2001, LN309).
  - *Eight Arms Down* came second. All five sources were searched and none has it.
  - *Whale Fall* was dropped because a Steam game already uses that name.
- **Villain.** Carmine leads a squid pack that eats its own slow ones.
  - He races down beside the player and is met in Act 1's call.
  - He sets Broadbill (a swordfish, the Act 1 boss) and Auntie Glim (an anglerfish, the Act 2 boss) on the gang.
  - He is the Act 3 boss, on the whale itself.
  - Before each fight, the player reads why that boss must fall, and each boss has already hurt one of the gang.
- **Cast.**
  - Maren, the octopus the player plays.
  - Bosun, a grouper.
  - Whisk, a goatfish scout.
  - Old Hollis, a slow sleeper shark who knows what will happen and tells the gang.
  - Agnes, a vampire squid who guides the gang in Act 2.
  - The three bosses.
  - Each has a want, a fear and a line, and the draft says who introduces whom.
- **World.** The acts are *The Blue*, *The Midnight* and *The Bottom*. Section 12 gives each act's ground colour and lights.
  - The three mana colours are Glow, Drift and Heat, and each is strongest at one depth.
  - The whale gives no mana. This keeps the story clear of the dead whale god in Magic's Nauctis set (owned-26 to owned-38).
- **Run page.** The slope, seen from the side and going down. The whale's shape lies at the bottom of every page (B5.27).
  - Rest and Shop are stops on every page (B5.14-office). Shop is the cleaner station.
  - The Unknown stops come from a random pool. Each offers 2 or 3 options, and none simply hands over a card (LN2015).
- **Spine and pools.** Every act has its spine. The pools hold 16, 12 and 10 pieces, so Act 1's is the largest (L15). The draft gives three sample runs, told as players would tell them.
- **Turn.** At Act 3's midpoint, the race turns out to be for a garden: the whale already feeds everything that comes. It is hinted three times before then.
- **Intro, seams, ending.**
  - The intro, *The Whale Goes Down*, is three pictures.
  - Each seam's cutscene closes one act, heals the gang and sets up the next act.
  - The ending, *Somewhere Soft*, is three pictures. The draft also covers the loss.
- **Screen list.** Marked row by row against both parity tables: the reference's 15 rows and Arena's 24.
- **No kit.** Method default 6 was dropped, and section 7.5 says why.

## Checked

- `belongs.py check` found no hit over:
  - the 174 lines a player reads (gathered in this seat's scratch);
  - every proper name in section 10.
- Over the whole draft, `belongs.py check` lists 31 hits. Each one is a place where the draft names another work in order to keep clear of it. None is in a name or a line a player reads. Section 14 of the draft lists where they are.
- `titles.py check` found no hit over every name, scene title and key word. The two names that hit, "The Dark" and "Over the Edge", were considered and not used.
- `names.py search` was run on a copy of the research folder in this seat's scratch, because the tool writes the research's own `names/searched.json`. It checked:
  - the titles: *Pelagic*, *Eight Arms Down*, *Whale Fall*;
  - the cast names.
  MusicBrainz answered 503 for two names, and the other sources answered.
- The stage gate (`pnpm yard check --stage T2`) was not run on this draft. Its story checks read the bible and screen list, which the synthesis writes.

## Late notes

LN2001 to LN2040 were read at the start, at each append to the notes, and before finishing. Every row is listed in the result, either as taken or as not mine.

## Asks

None were filed.

## What is open

- The want, eggs laid where the whale lands, could still read as "a place to reach", which is near the yard's spent home wants. The draft keeps it off a home of Maren's own. A judge may still read it as close.
- "Carmine" is a common name, and other works have characters called Carmine. It is no work's own, and the belongs and titles checks found no hit.
- The figures from memory in section 12 are directions only (L80) and are unchecked. The one figure a line states, "two thousand years", was read from deep R22.

## What is left

- Synthesis: the bible (`bible/story.ts`), `bible/screens.json`, the voice page, and the hook in `game.json`.
- T3: the colours' counts and play, the foe's fork, the mana button's line, the starter, and whether Bosun and Whisk are cards.
- A3: the names of every card, keepsake and foe.
- T6: the look of each depth and of the slope.
