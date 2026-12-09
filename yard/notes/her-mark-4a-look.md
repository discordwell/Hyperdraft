# Her Mark, stage 4 wave a: an independent look

Run: 2026-12-09, branch `yard-story` at 7b461043 (wave a as integrated, `her-mark-4a.md`). I changed no code and moved
no record. Log: `her-mark-4a.look.notes.md`.

**How I looked.** I ran `pnpm wiki:build`, then built the client with
`YARD_ART_OUT=<design worktree>/art-runs/yard-noir/final/B pnpm client:build` (572 keys: 512 real, 60 drawn). I used one
Chromium (Playwright's new headless mode) and served the build on port 4951. The expert bot (`--skill expert`) played
the fights by pressing the real controls through `e2e/drive.ts`. I read every story string and made every day choice
by mouse. To reach late screens I played runs headless and loaded their saves. I played five routes:

1. **Vault form, 1440.** From Act 1 day 9 (seed 1063031): the Jungle, Sorkin, a rest, then the boss. Then the Act 1 seam
   by hand, from the boss's rewards to Act 2's first fight. Then Act 2: Rosa Hears Things with *Rosa's tip* filled by
   mouse, the tipped elite followed and won, Rest, Study, and day 7.
2. **Act 2 boss to Act 3, 1440** (seed 1063031). Then Stop Press with *The night wire* filled, the act's last elite left
   for the tip, and Act 3 day 9.
3. **Ledger Cage, 1024x768** (seed 1063003). I took The Float, pressed Esc on the half-typed close, and reloaded the page
   in the middle of the closing cutscene.
4. **Ledger Cage at Instant and Reduced** (seed 1063017).
5. **Act 2 to Act 3 at 1024** (seed 1063003). Plus one variant: *The night wire* with no elite left. I marked the choir
   as already offered in the save, which a real run can reach.

No console error showed in any session. I closed the browser and the server.

## Verdict

**The seams themselves are good.** The pictures match their lines, and the lines are few and short. The words set in
code sit inside their blanks at 1024 and at 1440. The flow cannot be pushed into a broken state: Esc, Esc held down, a
reload in the middle, Instant and Reduced all land on a working office. The heal ignores The Float.

**The run around them does not hold together. Every route contradicts itself at both seams.** The seams were built ahead
of the acts they join. The split's ruling 10 accepts that for Acts 2 and 3, and says no build of this wave alone goes to
the play copy. One contradiction is not covered by any ruling: Act 1's boss close against Act 1's closing cutscene (1
below). So would the owner, who asked for a story that holds together from any run's pieces, say this wave's part does?
No, not if he plays it as it stands. He would say the seams are the right shape and the acts around them still tell
another story. Act 1's C1 close has to land before or with any push of this wave. Ruling 10 only names Acts 2 and 3.

## What I understood, scene by scene

*I read the task, the integrator's record and story v3's BUILD before playing, so this is not a blind read. Below is
what the screen alone told me.*

- **Act 1 day 9, the chalk.** Tuesday chalked a cage on my door: the Ragman has caught Dot. Clear.
- **Act 1's close (as built).** Fenn is dead. Dot had traded him the black book, and he sold it to the Dunne people and
  told them where she slept. I read this as: the book is gone and Dot is in danger.
- **Act 1's closing cutscene.** I hold that same black book on its chain in the loft, and Dot stands by an open wire
  cage. The book lists ten years of names, some marked for the Hill, hers too, and A. Sloane witnessed every row. I burn
  it. On the Hill, a man in gray gloves feels it through a mirror. The pictures say all of this without the lines. I
  also took it that Dot has been rescued.
- **The heal.** The screen goes black and the HP bar fills. It reads as a pause; nothing says why.
- **Act card, then Act 2's opening.** ACT TWO · BLACK WATER. I took Dot home, and Ida would not take her carbon back.
  Dot comes to my office: Hale's miners owe on the same kind of paper. Number Nine killed Tom Pruitt in 1921 and fell
  again this dawn. Act 2 is a mine disaster and the mayor. Clear.
- **Act 2's day-1 office.** Rosa phones: "Your redhead checks coats here. The cops come tonight." Who is the redhead? Dot
  was in my office one panel ago. Then the case is *Get Dot talking*, and its close has Dot leave "with a little black
  book held to her chest". I watched that book burn a minute earlier.
- **Act 2 days 2 to 7.** Section Four of the Crown Line caves in. Number Nine fell "at dawn" and Section Four "this
  morning", so I could not tell whether these are two collapses or one. Rosa's tip: next day an elite lead arrives,
  phoned in by "a Treasury man who wouldn't give his name". Nothing in the words ties it to Rosa. Rest: Doc sewed me up.
  Study: Dot brought "the colliery's" safety reports, though the cases are a tunnel dig. Day 7: "The Hill remembers its
  witnesses, Mr. Sloane." That one is a threat, and it lands.
- **Act 2's close and closing cutscene.** The close says "Dunne went under with his valve key ... Dot had walked up the
  Hill to sell the book back". The panels then say "Hale went under", the men came up at dawn, and the Ledger reads
  MAYOR LOST IN MINE FLOOD · GORSKI ELECTED: "Gorski had City Hall by midnight." I don't know who Gorski is. "The Trust
  still had its paper": the Trust is named here before any screen has shown it.
- **Act 3's opening.** Dot: "You burned it? That was evidence." That reads as Act 1's book, two acts late. The carbon's
  band shows PAY TO THE ASHWORTH TRUST and WITNESS A. SLOANE; she files *Pruitt* against the Trust and sends me to serve
  "him" at the League's ball. Clear and good.
- **Act 3's day 1.** The lamp outside my window lit itself. Then the Ball's card reads "A Treasury man's subpoena for
  Mayor Hale", and its first line is "His Honor gets served tonight". The newspaper just said he drowned.
- **Act 3 day 9.** Feld comes up the stairs: a League lamp burned on my landing, and nobody carried it up. With the
  window's lamp and the Rest line, the lamps make one eerie thread. Good.

## Findings, worst first

1. **Act 1's close and its closing cutscene contradict each other, on every Act 1 route.** Not in ruling 10 and not in
   the integrator's list. One close serves all three boss forms (`content-noir/src/story/act1.ts:22`, `ragmanLoft`). It
   says the book was sold to the Dunne people and says nothing about Dot being found. The closing cutscene then shows
   Augie reading and burning that book, with Dot by an open cage. And Act 2's opening says "Dot went home."
   - Story v3 C1's close fixes all three: "...'Her paper went back up.' Dot came out on her own feet. I gave her back
     her tin. She didn't take my hand. I took the book off his wrist."
   - C1 waits for `yard-core2`'s numbers, so the seam as built ships with the old close. Either C1's close lands with
     this wave before any push, or the push waits for C1.
2. **The seams contradict the acts they join, on every route (ruled: split ruling 10 and 12).** Listed so the owner
   knows what he would meet:
   - Act 2 day 1: after Dot visits the office, Rosa's call ("your redhead checks coats here") and *Get Dot talking*
     follow, and Last Call's close hands Dot "a little black book", the one burned at the Act 1 seam. Ruling 12 covers
     the call; the book is not mentioned anywhere.
   - Act 2's boss close says Dunne went under, and Dot went up the Hill to sell the book back. The closing cutscene says
     Hale went under.
   - Act 3's Ball serves "a Treasury man's subpoena for Mayor Hale" right after MAYOR LOST IN MINE FLOOD.
   - The act card ACT TWO · BLACK WATER sits on the old Act 2 painting, a rye barrel on a hoist.

   C3, C6 and C8 clear these. Until they land, every run reads as two stories.
3. **"Gorski had City Hall by midnight." needs the documents.** Gorski is named nowhere else in the built game (a search
   of `content-noir/src` finds only `acts.ts:45`). "The Trust" is first named in the same line, before Act 3's carbon
   band shows it. The Act 2 wave introduces Gorski; until then the line is a stranger's name in a headline.
4. **The hot tip's mark is close to invisible where the player reads it, and nothing in the words ties the elite to the
   tip.**
   - On the lead card and the map pin, the tip glyph is drawn cream on cream paper. `Fact sym="tip" tone="spot"`
     (`run/hub/CityMap.tsx:50`) resolves to rgb(243, 236, 218) on the paper, against ink rgb(29, 26, 25) for its
     neighbours; only its thin dark offset shows (zoomed crops in the log).
   - On the fight's band, the same glyph is a yellow blob, and its clock does not read at 20 px.
   - The tipped elite arrives through its usual channel: a nameless Treasury man for Rosa's tip, the Ledger's society
     page for the night wire. Rosa's close and Stop Press's close don't mention the tip.

   So the one pay that is new in this wave is the hardest to see paid. The hover text, "Hot tip, today only. Followed,
   it is that elite; let go, that elite is lost for the act.", is right. A regression test would hold the tip mark's
   contrast against its own background, on paper and on the band.
5. **When a filled tip takes the act's last elite, its label flips to "If it fills: 15 gold."** `rewardMarks` in
   `encounter/band.ts` takes `p.gold` from the run after the fill has set `run.tip`, so `tipLead` finds no elite left.
   - Measured on the Stop Press save (expert regular 1063031, Act 3 day 8). The step's label before the fill: "A hot
     tip: an elite lead tomorrow, for one day". After the fill: "15 gold.", and its mark is now a coin.
   - Meanwhile `run.tip` is `a3_5_the_athenaeum_choir`, and gold moved only by the case's own 15 (64 to 79).
   - So the player is told one pay, sees "+15" on the receipt, and meets the elite the next day.

   A regression test: a tip that takes the last elite keeps its tip mark until the encounter ends.
6. **Rest's line is on screen for about 1.2 seconds** (`shared/timeline/durations.ts:199`, `beatTimings.rest: 1200`).
   Measured by polling the page every 50 ms: the line appears and is gone 1.2 s later at Normal.
   - R3 wrote Acts 2 and 3's Rest lines, of 13 and 12 words ("Rain on the glass all night. Doc came up at six and
     sewed what he could.").
   - At that pace no one reads them; this is the same class as stage 1's flashing call.
   - Study's line waits for a press. Act 1's Rest line has the same 1.2 s on the trunk.
7. **On day 2 of Acts 2 and 3 the shut places give a reason that reads false.** Study, Rest, the map and the door say
   "No day off until you have followed a lead this act". This shows the day after the player pressed FOLLOW on the cold
   open's only card. Rule 109 doesn't count the cold open as a lead, but K2 made it a card the player follows. On day 1
   the same reason is also odd on THE MAP and GO OUT, which are not days off. A reason about the cold open would read
   true.
8. **At 1024x768 the heal beat's top bar wraps.** It shows "ACT 2 BLACK / WATER" and the 12-day calendar as 10 + 2, at
   the one moment the bar is the only thing on screen. Seen in the real Act 2 to 3 seam with 5 relics; the bar widens
   for the heal. The office's own top bar fits.
9. **An optional step's pay never reaches the receipt.**
   - *Learn the marks* shows up as a second card offer with no label.
   - *The night wire* with no elite left paid its 15 gold at the fill (64 to 79). The receipt shows only the case's
     +5 and +15.

   STORY 10.3 says the glyph shows the pay, and it does during the fight. After the fight there is nothing to check.
10. **Act 1 day 9: the words say "a cage", and the picture shows a circle with a cross.** The office door shows the chalk
    channel's sign, `office.prop.chalk`, briefed as "a circle with a cross through it", while the passage says "in
    Tuesday's hand: a cage".
11. **The screen reader hears art keys.** The live region announces "[panel.a1.book] Ten years of names..." and the same
    for every cutscene line. The owner reads by eye, so this is low.
12. **The day-1 case file's only card is blank.** Acts 2 and 3 show the cold open's title and FOLLOW, and nothing under
    the title.
13. **Nits.**
    - Two Scenes thumbnails are both labelled "Watch again: act 2".
    - The shut reasons end without a full stop.
    - Act 2's day 5 and day 7 both open "The telephone. A voice that gave no name:", so the threat reads as the same
      informant. That may be meant.
    - Seen, and the integrator already lists them as other units': Act 2's day-2 caption is still "Coyle's car"; *The lamp
      on the floor* pays only a casebook line.

## Checked and right

- **The seam's order and pace (R1, K1, K2), at Normal on route 1.**
  - Order: the relic and the rare (chosen at the HP the boss left), the close (it waits; Esc skips its typing), four
    closing panels at about 3.2 s each, the heal, the act card with no line, three opening panels, then the day-1
    office with the call first and one pin.
  - About 27 s from the close to the office. It does not drag, and a press or Esc goes faster.
  - On Act 2's day 1 the map, door, cot and lamp are shut. Following the pin shows the case card and then the fight.
    No fight shows before that.
- **The seam cannot be broken.**
  - Fifteen Esc presses in 1.5 s land on the office.
  - A reload in the middle of the closing cutscene continues on the day-1 office with the heal done. The rest of the
    seam is skipped, but the opening is in the Scenes list.
  - Continue on day 1 opens the office with the call again.
  - The Float did not stop the heal (68 to 70).
  - At Instant with Reduced motion, the cutscenes still play at reading pace.
- **The words.** I compared what I read with STORY v3: 7.2 and 7.3 (the four cutscenes), 10.1 (Rest and Study, all
  three acts), 10.2 (day passages: Act 1 day 9, Act 2 day 7, Act 3 day 9, none with a joint before it), Act 3's call,
  and the sergeant's ruling line. All match to the letter. No player string says "never needs", "remembers this" or
  "reads it yet". The optional tooltip reads "‹NAME› · OPTIONAL / ‹goal›. If it fills: ‹pay›."
- **Pictures against their lines.**
  - Augie with the chained book and Dot by the cage.
  - The pages' A. Sloane column, set in code inside the blank at 1024 and 1440.
  - The lighter. The gray glove at the mirror with a book burning in the glass.
  - The stoop with the carbon in the handkerchief.
  - Dot in the rainy office with the notices. The headframe with Hale's poster.
  - The diver's helmet, sash and carnation. The cage of miners at dawn.
  - The Ledger headline, set in code.
  - Dot with the law book. The carbon band, set in code inside its blank. The clerk's bars with the carbon on the
    handkerchief. The Hill road.

  No person stands on another person's painting on this wave's screens. Lines fit one line under each panel at 1024.
- **Rest and Study in the office in every act (R3, K3).** The cot shows each act's window: brick, then rain, then the
  lamp. The city keeps only the Fence.
- **The hot tip (R7).** *Rosa's tip* filled, and the Deacon's Furnace came the next day for that day only. Followed, it
  was won. With no elite left, *The night wire* paid 15 gold.
- **Nothing else broke.**
  - The trunk-era save fixture opens to "This save is from another build." with 3 RUNS PLAYED.
  - A recorded run sends `POST runlog` (204), and the save carries its record.
  - The wiki builds. Rules 101, 107, 182 ("up to 40 times; cleared after that, the case is passed"), 186 and 187 read
    plainly.
  - No old-hook text in `client/dist` or `wiki/dist`; the only hits are a source-map comment and the minifier's `$4`.
- **Not looked at.** Hard. The Roofs form (it shares the close). A whole run in one sitting. The ending, which waits for
  the Act 3 wave.
