# W1 r2, looker-rules: beast's wiki read against the rules and the owner's rows

## Result

The gate passes, 8 of 8, and the wiki's own 13 checks pass. Round 1's fixer mended most of what round 1 found. The
built wiki still falls short of the owner's rows in five places:

- Most pages still lead with an empty frame.
- Three rule sentences still say what the engine does not do.
- The intent icons have no picture and no meaning.
- The Front Gate's sentence about the Porter's timing is not exact.
- The credits page gives two licences.

Nothing found stops a player.

How I looked:

- I built the site from the words lane at `eec6c61c8` with `pnpm wiki:build --game beast --out <my scratch>`: 13 of 13
  checks, 356 pages, 26,257 links.
- I ran `pnpm yard check --stage W1 --game beast` there: 8 of 8 pass.
- I read the pages against the rule text, the owner's rows and the engine's code and data (`yard/games/beast/mechanics/`,
  `yard/games/beast/content/`, `packages/core/src/`).
- I tried the tooltips, pictures and icons in a headless Chromium.
- I read round 1's reports (`run/results/W1/r1/p1/`) only as what their writers say they did.

## Findings, worst first

"The site" is the built wiki. Each finding says where it shows and how to see it again.

### F1. Most pages lead with an empty frame (L101, L104, LN193) - worst 3

- 120 of 123 card pages, all 58 trophy pages and 37 of 42 enemy pages lead with a frame that has no picture. On the
  all-cards page (`cards/index.html`), 3 of 123 cards show a picture. Fight pages lead with their room's plate.
- Only 25 art keys have a final (`yard/games/beast/wiki/index.ts` `PICTURES`). In a checkout without the art pulled,
  as here, those 25 files are LFS pointer text, and `site.js` drops them, so no page shows any picture. The hosted
  build refuses pointer art, so there the 25 would show.
- `wiki.pages` passes, because it counts an empty frame as a picture.
- To see it: open `cards/index.html`, or count with
  `grep -c 'data-art="card/[^"]*" alt' cards/index.html` against `grep -c '<img src=' cards/index.html`.
- Waits on asks `W1-wiki-standins` (graphics) and `W1-pages-source` (harness).

### F2. Three rule sentences say what the engine does not do, and the wiki contradicts itself (LN4001, L54) - worst 2

The rules page `rules/the-cage.html` and the manual quote these as written. Next to each one, the glossary states the
truth, and the glossary entry cites the false rule.

- **Rule 1**: "Fright falls only when the cage is calmed or bursts, or a card lets a thing out."
  - The Quiet Thing's "Eat the Noise" takes 6 Fright off.
  - SCP-3125's moves take off 8 Fright on a turn when no card was aimed at it.
  - The Fright term says "and when a thing's own move takes it off".
- **Rule 2**: "Keter things push hardest."
  - The Director is Safe and pushes 22. The Site Van is Euclid and pushes 22.
  - The Thing in Gold is Keter and pushes 5.
  - The class and push terms say "Its push is its own, whatever its class."
- **Rule 8**: "A quiet card frightens nothing."
  - Selfie is Quiet and frightens 4.
  - The Quiet term says "it frightens nothing but what its words say".

Source: `yard/games/beast/bible/rules.json` (`cage.nerve`, `cage.push`, `cage.loud`) and `mechanics/cage/words.ts`
`CAGE_RULES`. Waits on ask `W1-rule-words` (gameplay).

### F3. The wiki has no icons: intent chips are blank and their glossary entries are empty (L103, LN496) - worst 2

- Every intent chip on an enemy, fight or gallery page is a coloured pill with a number and no picture. For example,
  The Counting Man's four moves show 6, 8, 4×2 and 14 on red pills.
- The page's SVG symbols are empty (`<symbol id="g-hit" viewBox="0 0 24 24"></symbol>`).
- In the glossary's "Intent icons" part, each entry shows only a name: "hit", "heal", "hesitate". There is no
  definition (`<dd><p></p>`). A chip's tooltip shows the name only.
- "hesitate" is the icon for "calls one more in" (The Director's "Security to the Lift", Head of the Table's "Any Other
  Business"). Nothing says that.
- Statuses have no icon in the glossary either. The home tile says "Decode keywords, statuses and icons", but no page
  shows how Cornered, Starstruck or the count look on the screen.
- Cause: `yard/games/beast/wiki/index.ts` passes no `glyphs`, so `packArt` and `intentIcons`
  (`packages/wiki/src/pack.ts`, `model.ts`) use the bare glyph id as the name and leave its line empty.
  `PackWikiData.glyphs` takes the client's glyph set, and the client draws one for each of these
  (`yard/games/beast/client/glyphs.tsx`).
- This is the words lane's own to mend.

### F4. The Front Gate's Porter is told as acting every turn (L54, L84) - worst 2

- `cases/beast-a3-gate.html`, "The Scene: The Porter":
  - "Every turn, in turn and repeating: After You: lets the next thing you walked past through the gate, if fewer than 3
    are here, then nothing."
  - "On other turns it does nothing."
- The engine runs After You, then Holds the Gate (which does nothing), from turn 1
  (`yard/games/beast/content/act3/index.ts` `PORTER_PATTERN`). So a walked-past thing comes through on turns 1, 3, 5 and
  so on, while fewer than 3 things are on the board.
- The sentence says "every turn" and then "other turns". Its "then nothing" reads as part of After You's condition. A
  reader cannot tell how often a thing from the queue comes in. A fixed order must be exact (L54), and L84 asks what
  brings each part of the fight in.
- Source: `packages/wiki/src/cases.ts` `describeScene`, lines 124 to 148.

### F5. The credits page gives two licences (B5.26-licence, LN231, S1-Q1) - worst 2

- `credits.html`'s Story part says the setting and SCP-3125 are under CC BY-SA 3.0, and that "What the game makes from it
  is shared under the same licence."
- Its Licence part and every page's footer say CC BY-SA 4.0.
- The Story lines are the client's own list (`yard/games/beast/client/credits.ts`), which the wiki must give as written
  (LN231).
- Waits on ask `W1-drawer-notice` (graphics).

### F6. In the game, rule words outside card text have no popout and no way to the wiki (LN473, LN496, LN536, LN537) - worst 2

- The client still hands the shell no `terms` (`yard/games/beast/client/index.tsx`). So the shell marks only the card
  keywords.
- Without `terms`, the shell draws no wiki panel, no Rules control and no ask box (`packages/shell/src/game.ts`
  `GameWords.terms`).
- The shelf build now hosts the wiki beside the page (trunk `ee853109c`, merged into the lane), which answers
  `W1-shelf-wiki`'s hosting part.
- Inside the wiki itself, the tooltips now work as the rows ask. In Chromium: hover shows one, the pointer can move into
  it, a right click holds it, a word inside a held one opens its own beside it, and a click on that word opens its
  glossary entry.
- Waits on ask `W1-client-terms` (graphics).

### F7. "Hard" is an enemy's role and the setting, on the same lines (LN450) - worst 2

- On enemy pages the elite role reads "Role: Hard" above "Nerve left: 49; on Hard 54" (`enemies/beast-a3-tall.html`).
- On fight pages a chip reads "Hard · 29 nerve left" (`cases/beast-eyes.html`). On the Hard setting that thing has 32.
- The label is the wiki's own choice (`packages/wiki/src/cases.ts` `roleSaid`, lines 610 to 616). The game says "Hard
  fight" for the room and "Hard" for the setting.

### F8. The front page's plain lines are not all true (L51, LN4001) - worst 1

From `differ.html` (`yard/games/beast/wiki/index.ts`, lines 101 to 116):

- "Each act is a map of stops: Fights, Hard fights, Rests, Shops and Stores." The map also has Unknown stops
  (`content/map.ts`, kind `odd`).
- "Things show their intents before they act." A hider does not, until a card is aimed at it (rule 17). Act 1 has
  hiders: the Thing in the Wall, and the chair in The Coat Rack and A Thousand Crates.
- "Every card in your hand can be played." Buffering, which Hard adds, is junk and can never be played
  (`packages/core/src/content.ts`, rule 9). A card that picks its own thing cannot be played while no thing fits (rule
  18).

### F9. The manual's Hard line gives every thing in a Hard fight more nerve (L54) - worst 1

- "On Hard, Hard fights and bosses have 110% of their nerve, rounded up."
- Core raises only things whose role is elite or boss (`packages/core/src/run/difficulty.ts`, line 76). The Hall Moth
  in A Thousand Eyes and the moths beside The Counting Man keep 8.
- Source: `yard/games/beast/wiki/parts.ts`, line 135.

### F10. The manual's first list reads Hello, Everybody! as two cards - worst 1

- Under "Before you start": "10 cards: 4 Surprise!, 3 Put Up Bars, 2 Duck, Hello, Everybody!."
- A single copy has no number and no "and", so the comma in the card's name splits it. The manual's own starter part
  says "1 Hello, Everybody!".
- Source: `packages/wiki/src/manual.ts`, line 169.

### F11. Name Tags names a card with no link - worst 1

- `relics/beast-name-tags.html`: "A thing frightened into the cage by Everybody Back In becomes a Special Guest."
- "Everybody Back In" is a card. It is not linked, and it reads as the game's title.
- It is the only card name left unlinked in card or trophy text. I scanned every card and trophy page for this.

### F12. Two examples say "You have 0 energy." - worst 1

- The game has no energy, and the front page and rule 4 say so.
- The line appears in 2 example pages. Source: `packages/wiki/src/examples.ts`, line 232.

### F13. Three generated lines a newcomer cannot read at once - worst 1

- Fight pages with a bonus say "It pays 7 health as the fight is won, if the fight shows it." The step pays when it is
  met, and "if the fight shows it" says nothing to a reader (`yard/games/beast/wiki/parts.ts`, line 59).
- Held's page says "When it closes: Gain Ruth, held." This reads as gaining Ruth. The flag changes nothing in play, and
  the flags page, which says what each flag changes, does not say so (`packages/wiki/src/site/pages.ts`, line 564).
- "The Director's “Security to the Lift” calls in a Office Security." The article is wrong
  (`yard/games/beast/wiki/parts.ts`, line 46).

### F14. An intent says "mends 6" for Fright taken off (LN4001) - worst 1

- The Quiet Thing's "Eat the Noise: 3 damage and mends 6" never says that 6 of its Fright comes off.
- Part of ask `W1-rule-words` (gameplay).

### F15. Starstruck says how to add more, and not what more does (LN4001) - worst 1

- "To add to the Starstruck a thing holds, play Selfie, ...".
- Its hits stay a quarter softer at any number (`content/statuses.ts`). Short Circuit counts the number, and the screen
  shows none.
- The term should say that more Starstruck softens no more, and say what reads it.

### F16. 19 card texts explain their mechanic (LN495) - worst 1

- Duck, Hold Still, Bump in the Night, Mic Drop and Quiet on Set! explain calm.
- Selfie, Free Samples and Cut to Black explain Starstruck.
- Creepy Mask, Monster in the Vents and Trick or Treat explain Spooked.
- Peekaboo and Musical Chairs explain Jittery.
- Thumbnail Face and Like and Subscribe explain On Camera.
- Plus One explains Special Guest.
- You Won a House! and Prize Nobody Asked For explain a prize.
- Found You! explains hiding.
- The tooltip and the glossary explain each of these again. The owner: "You don't need to explain a mechanic on a card."
- Card text is gameplay's (`mechanics/cage/words.ts`). No ask covers it yet: the fixer files one to gameplay. Round 1's
  fixer kept these by decision. As a judge of LN495, I read the row as asking that they go.

## Rows I read and found kept

- No strategy on any page. I searched for "best", "should", "worth", "good" and others, with no hits.
- Only what is true now: no dates, rulings or history.
- Every keyword and status in card and trophy text is linked with a tooltip, apart from F11.
- 57 of 57 examples pass, each under its rule. Every enemy's pattern is stated in order, and the build checks it over
  400 seeds.
- Round 1's map, money and data findings are mended:
  - Map reach matches `content/map.ts`: the spine rows, Hard fights from row 7, Unknown from row 2, the boss after row
    11.
  - 31 Bonus parts match the 31 steps in the cage's data.
  - Each thing's push, class, hiding and count match `thingDataOf`.
  - Pay matches the economy: a Hard fight 6, a boss 20, the last boss nothing.
- The manual's run lines match the economy: Rest 30%, Read 3, the Shop's prices and stock, Nan's 3 of 10, and the
  healing between acts.
- The `makes` lists in `terms.ts` match the cards' own ops for Spooked, Jittery, On Camera, Creeped Out, Special Guest
  and Starstruck.
- L112: the manual's "The starter deck" part says what the deck holds and that no reward offers a starter card. Search
  finds it. It has no page of its own; the check that would ask for one is not built.
- LN207: no page mentions the fallen staff.

## Not checked

- I did not run the shelf build. The hosting answer is on the trunk, and the build writes into the lane's tree.
- I did not play the game. I read in code what the client and the shell draw.

## Done

- I built and gated the site, read it against the rules and the owner's rows, and checked round 1's mends.
- I wrote 16 findings above. Nothing is fixed here.

## Open

- All 16 findings are open for the fixer, worst first.
- F1, F2, F5, F6 and F14 wait on the asks named in them.
- F16 needs a new ask to gameplay.
- The rest are the words lane's own.
