# Words build, screens 1: W3 and W4

The goal: the owner plays Act 1 of Her Mark in the new words, fewer of them, said by the people in the picture, with no
screen whose only work was to carry text. This builder took BUILD-WORDS.md's W3 (no case-card screen, no office on an
act's day 1) and W4 (the office: arrivals drawn, no pages) on branch `yard-wb-1`, cut from `yard-words-build` at
4dace6558. Working notes: `words-build.screens-1.md`.

## What a player sees now

- **No card before a case.** FOLLOW on a lead card goes straight to the fight. A case no lead card named (each act's
  cold open, each boss, a street case walked to) shows its name over the fight's first frame for two seconds as the
  hand is dealt, on an ink band across the figures' legs; it takes no press and holds nothing. The line the owner quoted
  against (BRIEF 5.21), "Read me this carbon. Bring my Dot home.", stood on the run's first card; it goes with the card
  (her-mark.test.ts, her-mark.spec.ts and vocab-text.test.ts hold that no screen shows it).
- **The opening.** Black has no words. Panel 1 has no line. The act card shows its number alone (ACT ONE, ACT TWO):
  the words table cuts all three act names. After the act card, the fight. `INTRO_VERSION` is 4: cutting panel 1's line
  changed the panels' words (version 3 was never played outside the tests).
- **No office on an act's day 1.** The seam plays the boss's close, the closing, the heal, the act card and the opening,
  then the cold open's fight with its name. A save on a later act's day 1 opens on that fight. The day-1 office, its
  call, its shut map and door and its cold-open card are gone.
- **The office tells nothing in words.** Each lead that came today is part of the room, by its own picture or its
  channel's: Sal's card in the door, the telephone ringing (drawn arcs), Ida, Tuesday, the road kid, the cobbler with
  the paper, Mrs. Kowalczyk, the super or the motorman behind the door's glass, a note, a toe tag, the paper or a pawn
  ticket under the door, the union's handbill on the floor, smoke at the window and a shout at the sill. Its pin drops
  onto the wall map and rings once. No page rises and nothing waits for a click. No caption.
- **The act's days are pictures.** Act 1 day 9: the road kid at the glass, his face beside his one line on paper (the
  only line the office speaks), and a cage in yellow chalk on the door from that morning to the act's end, in the place
  of Tuesday's sign. Act 2: a gray glove across Ida's paper from day 7 ("A gray glove" under the pointer). Act 3: the
  lamps lit the length of Cable Street from day 5, a brass lamp behind the door's glass from day 9, the blotter bare.
- **Ida's paper** on the blotter (Acts 1 and 2), pointed at, opens large to its witness line: the foot of the 1921 note
  as intro panel 4 painted it, cropped to the paper, with the words set on it.
- **Things name themselves only under the pointer.** The plaques that stood at rest show on hover or focus. The
  calendar's pad is the day's number over a strip of the act's twelve days (today's in red pencil, the boss's dark).
- **A day off shut today** shows a padlock, the thing darkened round it, and the table's reason under the pointer:
  "You can take a day off once you've followed a lead this act." or "You can't take a day off two days running." (the
  core's words are mapped at the client's boundary, `PADLOCK_WHY`; the text game keeps the core's). No CLOSED, no
  LOOKING.
- **A day off's close is its picture with no words** (the desk at two, the cot with his shoes on, Sorkin's counter and
  its nailed curtain once his tickets are read; the acts' own for Acts 2 and 3), shown whole over its own colours. A
  press goes to the next morning in the office: no walk home after a day off. After a case the walk home's boot sign has
  no word on it; walking the beat walks home on a dotted loop out from the office's sign.

## How it is built

- Content (`content-noir/src/story`): a case has no opening, an act no call and no caption, a lead no what, arrives,
  soured or adds, a channel no joint but the road kid's "Old Tuesday sent me." (W5's lead-in), the story no black line.
  `ArrivalShow` (a prop, a face at the glass, a ring) is each channel's, or a lead's own. `ActStory.days` is the office's
  days (`OfficeDay`: a face, a line and its speaker, a prop that stays, the window's view). `DayOffStory.picture` (with
  `pictureWhen`) is a day off's close. `canTell` reads a lead's circles: across 24,738 close, lead and act combinations
  it hands on exactly the leads it did before (a scratch probe, run before and after).
- Client: `CaseCard.tsx` is gone; `store.ts` names the case (`caseName`) where a card would have stood; the
  `encounterStart` block holds nothing; `seam.ts` has no office phase. `Office.tsx` is rewritten around `officeToday`.
  `Tip.tsx` can open a thing large (`width`, no title). New office art and the day-off pictures are in the catalog
  (`draw/hub.ts`), `bust/road_kid` among `HUB_BUSTS`.
- The new props (Sal's card, the cage, the pawn ticket, the glove, the handbill, the landing lamp) are placed by the
  client (`city.ts` `PAINTED_PROPS`, measured on the painting by eye), since the manifest measures only the first five;
  a prop the manifest places wins. That also holds when production mounts a frozen folder whose manifest lacks them.
- `loops/frames.ts` derives no day-1 office (`seam-office`, `seam-file`); `screen:card` is the name over the first
  frame. The frames were recorded again (the story is in the hashed pack).

## The table and the tools

- At the head: `census.ts --check`, `census.ts sections --check`, `join.ts --check` and `apply.ts --check` pass, and a
  second `apply.ts` writes nothing. The census reads 3,135 rows; the table holds 2,471 entries.
- **W4 waits on nothing. W3 waits on the three act names** (`content.acts[N].name`): the act card no longer reads them,
  but the run bar (W10's) does, and the log's act line (`protocol/src/narrate.ts:480`, shared by every game) prints
  core's required `ActDef.name`.
- rekey.ts followed the client's keys by git's diff after each change. Answers:
  `docs/yard/noir/words/notes/words-build-screens-1-answers.json` (the blotter tooltip's two cuts stand on their plan
  rows; the page's "Next page" is cut). Five cuts of the day-1 office (THE MAP, The map, GO OUT, Go out, FOLLOW) were
  retired by hand in `chrome.words.json`: their strings left with that office, and the kept labels of the same words
  kept the tool from telling them apart. New entries: "A gray glove" (its tooltip and its name), "A card in the door"
  and "A handbill" (screen readers' names). The two `new:office:padlock-*` strings took their built keys.
- `apply.ts --report` now lists each waiting key under its unit.

## Defects found and fixed, each held by a test

- `apply.ts` took out a bible `say()` whose words another entry keeps as its new text when a plan cut has the same old
  words: Ida's "Keep it, Mr. Sloane." on Act 2's opening went with the blotter's tooltip. Such a line is now listed for
  a person (`apply.test.ts`; it fails without the guard).
- Tuesday's chalk sign and the cage stood one over the other on the door when a chalk lead came after day 9
  (`hub-city.test.ts`).
- The census could not see the large papers' screen-reader names inside a conditional; they are plain attributes now,
  held in the table.
- From the browser look, by eye: the case's name hid Augie's head at 1024 (moved to the figures' legs); the day-9 line
  stood as bare text over the wall map (now on paper); the cot's sleeper lost his head under cover at 1024 (a wordless
  close is shown whole); the shut day off's hard dark rectangle (now a soft darkening round the padlock); the telephone's
  yellow outline (now drawn ring arcs); pale smoke that read as ghosts (now soft and dark).

## What I looked at, in a real browser

The client built with the real art (final/B, the same LFS objects as `yard-words-art`'s), served on 4913 and driven by
a scratch Playwright script at 1440x900 and 1024x768, no console errors: a new profile's opening (freeze, black, the
four panels, ACT ONE, the fight with its name) and a second run's (black, then the fight); the office on day 2 with Sal's
card, the telephone and the new pins; a plaque under the pointer; the padlock's reason; Ida's paper open; Sal's card
open; each arrival kind; day 9 and day 10; Act 2 days 6, 7 (the glove's name) and Act 3 days 2, 5, 9; Rest's look, the
cot's close and the next morning; the walk home; a lead card, FOLLOW, the followed fight with no name; the name over the
Ragman's Loft, Last Call at the Gilded Bell (Act 2's cold open as built) and the Civic Improvement Ball; the seam into
Act 2 to its fight.

## For the integrator

- **Words on pictures (W11), blanks left:** Sal's card opens large blank until W11 sets «BIG SAL · LOANS · TAR STREET»
  (`new:office-arrival-sal:card-printed`) and «SEE SAL» (`:card-pencilled`) on `office/prop/sal_card` (975 x 512; blanks
  20,115-821,355 and 20,395-344,491); the large view already draws `<SetWords picture="office/prop/sal_card">`. The
  handbill likewise (`office/prop/handbill`, 477 x 512, its three bands; the plan's Day 10 key). Ida's paper opens on
  `panel/intro/stove`'s own set words, so W11's «OCT. 1921» and «Ida Pruitt, her mark» show there too. The cobbler's
  masthead (`new:office-arrival-paper:masthead`) would sit on `office/glass/cobbler`, a figure blurred behind frosted
  glass: W11's call whether it reads.
- **Closes (W6):** a close with no words now shows its picture whole (contained over its own blurred colours), not
  under cover: my decision for the day-off closes. A case close with words is still under cover, W6's to decide.
  `Close.tsx` changed only there and in the walk home.
- **Faces:** `bust/road_kid` is in `HUB_BUSTS` (catalog.ts). If W5 or W6 adds it to `SPEAKERS`, keep one.
- **The run bar (W10)** still shows the act's name; with it gone and the log's act line taught to do without, the act
  names can leave content and W3 waits on nothing.
- **The bible (W12):** the two "Keep it, Mr. Sloane." `say()` lines are listed for a person; the seams' safe office
  step before each act's first case goes (W3's note).
- **Not drawn, for W13 or later:** the Act 3 gas lamp lighting itself on day 2 (the window's painting shows it lit);
  smoke at the window and the person shouting up are drawn stand-ins (soft dark smoke, ring arcs at the sill); the kit's
  pieces on Act 3's bare blotter (W7's kit); Act 2 day 5's toe tag and day 10's handbill come with the plan's cases
  (`OfficeDay` takes them; a toe tag that opens large needs a `PropOpens` like the handbill's). The new props' spots
  could be measured into `hubspots.ts` and the manifest.
- **Pre-existing at the base**, two browser specs fail on strings W1 cut: `her-mark.spec.ts` "a loss in Act 2" (Room 9's
  old Strand line, W10) and `run-screens.spec.ts` "the case file shows every lead" (the Raid Wagon's hook, W5).

## Checks at the head

Each failure below was run again at the base (4dace6558, a scratch worktree with the same real art and the same
frames) and fails there the same way; none is this unit's.

- **Units:** client 88 files, 641 tests; the fast gameplay tests 231 files, 4,063 passed (22 skipped); the words
  tools 4 files, 72 tests; `pnpm typecheck` 27 projects clean. Content hash unchanged (4135ded9d85afbb4).
- **Frames re-recorded** (`pnpm game:frames`, 2 workers, key frames-4076ba981adef227): 319 frames. Every id but four is
  the base's, with the same save and tags; the four gone are the day-1 office's derived frames
  (`run/expert/regular/1056003/292` and `1056010/160`, `#seam-office` and `#seam-file`). `screen:card` now places the
  case's name over the fight (`#card`), not a card.
- **`pnpm gfx`** (port 4917, 2 workers): 357 frames, 756 pictures; facts 1,785 pages, 0 mismatches, 22 of 22 plants.
  Frames fail 49, all the base's at the same ids: faces, rows, marks and contrast on the fight's stage; the
  prologue's freeze line (20 words over 14) and Act 2's opening cutscene (18 over 14); 37 words at rest in a fight;
  `bust/big_sal` and `bust/pour_man` missing from the catalog on the map and the district (a case speaker's face on a
  pin); the district's 81 over 80; the case file's 116 words over 108 (128 at the base). Drawn: 1 failure, the
  Ledger's headline (the spec asks for MAYOR HALE DEAD AT 71; `Ledger.tsx` at the base sets ASHWORTH TRUST CLOSES ITS
  DOORS). Mine, fixed: the case's name counted as a block of six words (`#card`), and the drawn act cards that asked
  for the act's name.
- **`pnpm gfx:input`** (port 4917, 2 workers): the resize sweep passes on 13 of 14 screens, the case's name among them;
  it fails on the scry panel (its labels jump 50 px at 1295 wide), the base's too, which stops the loop before the
  specs. The input specs run by themselves: 217 passed, 3 skipped, 13 failed, each the base's (band 3, chips 1,
  choices 2, cutscene's line fit 1, her-mark's loss in Act 2, run-screens' case file at two sizes, scry's tooltips,
  seams' wiki link, table's inspect panel). The base also fails her-mark's two office carbons, which this unit fixes.
  Mine, fixed: the resize sweep lost the case's name (its moment ran out while the sweep stepped the clock; the store
  now ends it, and a placed name holds still), and the cutscene spec waited for the day-1 office.
- **e2e** (`act1`, `screens`, `run-screens`): 3 failed, the same three at the base (the scry count and its place
  control in Act 1's first fight, the lost run's ending field, Room 9's two FROM THE TOP), so the whole-run e2e stops
  in the first fight on both; W3's and W4's flows are held by the unit tests and the input specs above.
