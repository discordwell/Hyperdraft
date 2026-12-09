# The maintainer's rulings, put into the table

Working notes for the run that puts the maintainer's four rulings of 2026-12-09 into `words.json` through the section files. Appended as the work goes; a later run continues from the last entry.

## The rulings

1. Period talk stays in names and in what characters say; the game's own words stay plain; one name for one thing; a period name that could stop a player acting is explained by its tooltip or picture, never by a line.
2. The Act 1 lines the owner was sent (`first-run.new.md` at eee8fbd86): the new line stands where a cold reader did not understand the shown one or it contradicted the story; the shown line comes back where the change only smoothed it. Augie's panel 4 line is "I read her all of it but my name." "Homburg" comes back wherever someone who saw the man close describes him. Then `owner-lines.md`.
3. The check's open lines: the rest screen's HP sentence, the Casebook's payroll name, the day-9 road kid; Tuesday's close; the labels that are clauses; Sorkin's soup kitchens.
4. `WORDS.md` says beside its totals that the whole-run count is a floor.

## Log

### 1. Finding the period words

Searched every entry's `why` for slang, period, newcomer and homburg (269 hits, 58 of them on a changed entry), then compared old with new for a list of period words across every changed entry. The scratch scripts are not kept; the decisions are below.

**Restored (a name, or a character's line):**

- Enemy kinds: Yard Bull, Jungle Buzzard, Torpedo, Flatfoot on the Take, Precinct Dick, Mack, Nightbird.
- Case plates: the yard bull, the gate bull, the stoolie, the dry squad dick (Gilded Bell and Raid Wagon), the harbor dick, the dry agent, the walking delegate, the road kid (both jungle cases).
- Steps: Not a bull, Out past the bulls, Off his bindle (Acts 1 and 3), Spot the dips, Off the scabs' wagon.
- Case and lead: Dips on the Trolley.
- Cards and relics: Jimmy, Sneaky Pete, Sleeve Holdout, Telephone Slug.
- Lines: Tuesday's card ("a cop in the jungle"), the paddy wagon's card ("A yard bull's got a drifter"), the Fulton Street close ("every fence in town"), the wake's card ("bathtub gin"), the Peacoat's close ("a gray homburg").

**Kept plain, and why:**

- The game's own words: SHOP on the calendar, "the shop" in the relic drawer's note, Shop, shop and "leave the shop" in the log, "Extra pay" on the lead card. The why of each now gives the ruling's reason, not "slang".
- The Fence on the map: no. The shop is a different house in each act, with its own sign on the map (the Pawnshop in Act 1, the Gilded Bell after). "The Fence" would be a third name for both doors. The map keeps the building's sign, the button says SHOP. One gap: `dayoff.tsx:48` titles the shop sign's tooltip "The Fence" and is in no census row, so the table cannot change it; listed for the builders.
- Sandhog, the old sandhog, the trapped sandhog: Miner stands. A sandhog digs tunnels under rivers; the plan's Act 2 is a coal pit, so the old word is wrong, not only old.
- Trade words, not period talk: the bill of lading, Hod, Sinker, Shore the set, The Float, Spot the slips. A newcomer misreads them in any decade; rule 5 still holds.
- Story terms never shown: the working, the Ledger for the book, the Fourth. Not period words.
- The Numbers Man and The Packard on Pier Nine stand (the ruling names them).
- "the road kid": the plate comes back. Its other fault was in the read-throughs, which called the jungle's enemy and the chalk boy by the same words. On screen the boy has no plate and a face of his own, so the game shows one road kid.

### 2. The lines the owner was shown

Compared `first-run.new.md` at eee8fbd86 with HEAD: 30 lines differ. Spoken lines, decided once:

- New stands (a cold reader did not understand the shown one, or it contradicted the story): the Ragman's close; Mrs. Daly's card; Bridget's opening and close; the brakeman's opening and close ("all in gray" stands: he saw the man from a distance); the cobbler's Twelve Dollars card (the reader took "the Ledger's night clerk" for a ledgers' clerk); the road kid's "Old Tuesday sent me." (on a chalk card before the midpoint, "Tuesday" read as the day). The landlady's Sorkin card is the same words, split in two.
- Shown line back (the change only smoothed it): Augie's panel 4, "I read her all of it but my name." (ruled); Augie's trolley line, "He didn't say a word until his mother's stop."; Tuesday's card, "a cop in the jungle"; Tuesday's beat line, "Hers is the third bedroll from the fire." (the reader understood it and said only that it could go; brought back by hand, since the tool leaves a cut row's return to hand placement).
- Homburg back: the Peacoat, who took the man's money. Nobody else in Act 1 saw him close.
- Names on the route that changed and stand: "the Ragman's man", "Learn the chalk marks", "Read out their debts" (each a reader's misreading).

### 3. The check's open lines

- The rest sign: "{place}. You heal {heal} HP." The heart and number say where it leaves you.
- The Casebook: "The special police's pay", an exhibit's name like Walt Pacek's reports.
- The day-9 road kid: "Old Tuesday sent me. The Ragman's men grabbed the girl you're after down at the yards this morning."
- Tuesday's plan close, 37 words to 17: "The Ragman taught her that. And she drew a mark on my pillar that ain't one of ours." Where the other children go is lost from Act 1, recorded in `facts.md`.
- Clause labels: "the detective Gus paid" is "Gus's detective". A scan of every plate, label and Casebook name found no other clause.
- Sorkin: "The silver? A charity buys it, and who am I to ask? ..." The soup kitchens go (no reason to say them; Pier Nine's crates show it); "who am I to ask?" comes back from the shown line. Recorded in `facts.md`.

### 4. WORDS.md

`join.ts` writes the check's finding under the totals: the whole run is a floor; the plan's story is nearer 1,200 than the walk's count, its painted words nearer 200 than 33.

### Tools

- `voice.ts`: a dated comment that no period word is banned. `voice.test.ts`: nine period words pass, in names and a line; the rest test's line is the new one.
- `sections.ts`: BREAKS is now the names one writer settles for the whole game, the period ones marked kept, with what each word means. The README and `chrome.keys.json` regenerated by `census.ts sections`.

### Checks, after units 1 to 4

join.ts --check, census.ts --check, census.ts sections --check, vitest (22), tsc: all pass. The render check fails on chrome's card and bracketed lines as it did before this run.

### owner-lines.md, and the read-aloud

- `owner-lines.md`: Act 1 on the owner's run, every spoken line with its speaker, in play order. Each line that differs from what he was sent has the sent line under it and why. The plan's day-9 line and the Ragman's arrival are marked new; Tuesday's close is the plan's, with the built one he was sent under it. A short closing note lists the period names back on the run.
- Read Act 1's read-through aloud after the changes (all three parts). No line read as built: the restored lines sound like their people, Sorkin's close reads as his shrug, Tuesday's close is said in one breath.

### Done

Committed and pushed on yard-words. Open for the builders, not for this run: `dayoff.tsx:48` titles the shop sign's tooltip "The Fence" and is in no census row.
