# Her Mark, stage 4 wave b: an independent look

Run: 2026-12-10, branch `yard-her-acts` at 5688bbe57 (wave b as integrated, `her-mark-4b.md`). I changed no code and
moved no record. Log: `her-mark-4b.look.notes.md`. Shots and saves: `yard-hm-scratch/acts-b/look/` (`shots/`,
`saves/`, the contact sheets `sheet-*.png`).

**How I looked.** I ran `pnpm wiki:build` (364 pages), then built the client with
`YARD_ART_OUT=<yard-wb>/art-runs/yard-noir/final/B-frozen-words3 pnpm client:build` (739 keys: 666 real, 73 drawn).
I used one Chromium (Playwright's new headless mode) and served the build on port 4955, with commands on 4956. The
expert bot (`SKILLS.expert`) played the fights by pressing the real controls through `e2e/drive.ts`. I made every day
choice, reward and story press myself, by mouse, and read every story string. To reach Act 1's boss or a late day, I
played runs headless (`mksave.ts`) and loaded their saves. I played five routes and two seams:

| Route | Seed, size | What I chose in Act 2 |
|---|---|---|
| 1 | expert Regular 1063031, 1440x900 | The 1-2 seam by hand, Section Four, Last Call, Coyle's Furnace, rest, Down Number Nine, The Hill Account, rest, Pour Night, The Steward's Report, Glass Plates or The Sergeant's Game, the Last Rally, Sluice Gate Nine (lost on turn 3 at 8 HP) |
| 2 | expert Regular 1063017, 1024x768 | The 1-2 seam by hand. Section Four's first turn by mouse. Then Crates Off the Molly B., The Numbers Man, The Sergeant's Game, Pour Night, Last Call, Coyle's Furnace gone sour, rest, Rye on the Trolley, Down Number Nine forced on day 10, the Last Rally, the boss (lost) |
| 3 | mid Hard 1063052, 1440 | Rosa Hears Things, Pour Night, Down Number Nine with *Say Nell's name* filled |
| 4 | expert Hard 1063045, 1024 | Coffee on the Picket Line; day 9 and day 10, each forced to its ringed lead |
| 5 | expert Hard 1063003, 1440 | Benny's Envelope |
| 2-3 seam | expert Regular 1063003, 1440 and 1024 | The boss won at 5 HP, the seam into Act 3, again with *walt_home* taken out of the save |

No console error showed in any session. I closed the browser and the server.

## Verdict

**Act 2 now tells one story from its seam to its boss, and it holds on every route I played.** The pieces agree whichever
ones a run draws:

- The city pays the special police (Last Call's pay list).
- Crown Hill pays the balance (Coyle's scorched page).
- C. Ashworth's silver goes on to the mayor's campaign (the Hill Account).
- The men's notes are made out to the Ashworth Trust (the rally's slip, the paymaster's book, the Ledger).

The rally's slip and the boss's book are on every route, so the Trust is now shown before the Ledger names it. That
fixes the 4a look's complaint. The new lines are ones people would say, each with a face beside it. Section Four makes a
quiet, clear cold open. The 1-2 seam goes straight into it, and no press, Esc or reload breaks the seam.

**One contradiction inside the act shows on every run from day 5** (finding 1 below): the special police who join are
bootleggers, goons and union men. **The 2-3 seam still contradicts itself, as expected until Act 3 is built.** Hale
drowns, the Ledger says MAYOR LOST IN MINE FLOOD, and then MAYOR HALE stands at the Ball.

So would the owner, who asked for a story that holds together from pieces, say this wave's part does? For Act 2, yes,
once the day-5 line is fixed. He would see that line within five days of any run. He would also see the reward screen
flash before the rally and before the boss (finding 3). He would not say it of the whole run while Act 3 still tells the
earlier story.

## What I understood, scene by scene

*I read the integrator's report, WORDS.md and VOICE.md before playing. I read story v3 BUILD section 5, BUILD-WORDS
sections 2 to 4 and the split's rulings only afterwards, to check what I had seen. Below is what the screen alone
told me.*

- **Act 1's close and closing.** The Ragman, dying: "You think it was my money, Mr. Sloane? Go up Crown Hill and ask for
  Ida Pruitt's paper." The debt goes higher than him. Augie burns the Ragman's book and says, "I signed the Ragman's
  papers for two years and never read one." A gray-gloved man on the Hill feels it.
- **The heal, ACT TWO, the opening.** Augie hands Ida her paper. She says, "Keep it, Mr. Sloane. I won't have it in the
  house." Dot, at the office with a sheaf: "Half the miners at Number Nine signed one of these, mister. They're still
  paying on them." Then HALE COLLIERY · NO. 9 under a RE-ELECT MAYOR HALE poster, with women at the gate. Act 2 is
  about the mayor's mine and the same paper. Clear.
- **Section Four** (its name over the first frame, no enemies). It is a cave-in. A cop at the gate (LT. ABEL STRAND
  under him) says, "This is company business, Mr. Sloane. Go home." I shore the roof and dig. The shift boss: "That's
  five of them tapping. There's only four men down there." That is eerie and lands. The close shows four men in
  blankets and the mayor in white tie posing for a photographer. The shift boss: "...The company's calling it an act of
  God, and I told them those props wouldn't hold." Clear: negligence, and the mayor takes the credit.
- **Last Call.** Rosa: the cops raid her at midnight, so take a briefcase out of her coat room. The close shows a pay
  list, "Office of the Mayor, City of Harrow / Special police: one week paid in advance", and Rosa: "Take it with you.
  I never saw it." The city pays gunmen.
- **Coyle's Furnace.** Matt Gorski's card says Coyle is burning the special police payroll and "The union needs those
  pages." So Gorski is union. Coyle looks like a preacher with a Bible and says, "Put every page in the fire, boys." The
  scorched page: "Special police, Number Nine, 40 men / Balance to Crown Hill." The Hill pays the rest.
- **Day 4.** A grey figure behind the door's glass, then Nell's card: "My Walt went down on the deep shift a month ago.
  The men who come back up don't know their own wives." Day 5: a toe tag under the door: "Two drowned miners came in
  with salt water in their lungs. Where'd they find salt water in Harrow?" Something is wrong down there.
- **Down Number Nine.** A miner: "Turn that lamp out. They don't like the light down here." Two glassy men with their
  lamps out, Nell at the cage, and later a blind white thing from the old workings. *Say Nell's name* brings Walt back;
  the close shows him and Nell at the cage. Without it, the close shows Augie looking at his face wrong in a black glass,
  and crates "Consigned to C. Ashworth / Civic Improvement League, Crown Hill". Clear, and the strangest scene of the act.
- **The Hill Account.** Dot wants to know who on Crown Hill gets the company's silver. The bank book reads "Received in
  silver / C. Ashworth, for the Civic Improvement League". The beaten guard: "It all goes out again on Monday, to the
  mayor's campaign." Ashworth bankrolls Hale.
- **Day 7 or 8.** A gray glove lies on Ida's paper on my blotter. The gloved man has been in my office. Good, no words.
- **Pour Night.** An anonymous note in block capitals: the men who talked to the union's lawyer are being poured into
  concrete tonight. Close: "We only talked to the union's lawyer. That's all we did."
- **The Steward's Report and Glass Plates.** Walt's report No. 4: the heading runs past the survey line, out under the
  lake. Ostrow: "That's the mayor's grandfather, at the flood in 1889. Spitting image, isn't he?" Same face, forty-two
  years apart.
- **Day 10.** A handbill under the door: LAST RALLY BEFORE THE VOTE · MINERS' UNION HALL · GORSKI FOR MAYOR.
- **The Last Rally.** A big man in green with hip waders, HARLAN DUNNE under him: "That's a company man, boys. Throw him
  out." The miners fight me because he said so. I read out the men's debts with Dot at the clerk's table and Gorski in
  the chair. The honest miners leave, and Dunne, off-screen with his face beside it: "Go on, sit down in Number Nine! I
  hope you drown down there." Gorski's close: "We're going down to sit in Number Nine until election day. Nobody digs for
  Hale till then." Augie holds a slip, "Pay to the order of the Ashworth Trust". Clear. Who Dunne is beyond the floor's
  heckler, and where he went, the game never says. Nothing contradicts that.
- **Sluice Gate Nine.** The sit-down is flooding. Hale stands in the black water, dry: "Come on in, Mr. Sloane. The
  water's fine." The water hurts me and the miners, not him or his divers (a webbed hand and a brass helmet under them).
  As I take the paymaster's book, he says, "Mr. Ashworth has been very generous to this city." I close the gate, get the
  men out and beat him. The close: the book afloat, two pages stamped "Ashworth Trust".
- **Act 2's closing.** Hale's glove, sash and carnation float in the water: he drowned. At dawn the men come up in
  blankets, Nell holding Walt's hand (with *walt_home*) or waiting with her arms folded (without). THE HARROW LEDGER:
  MAYOR LOST IN MINE FLOOD · GORSKI ELECTED · ASHWORTH TRUST SAYS MINERS STILL OWE. Clear and whole.
- **ACT THREE.** Dot: "We can sue the Ashworth Trust over Ma's paper. You're the witness." Then the Ball, with MAYOR HALE
  standing under his name and Ashworth's "Ambrose Hale gave his whole life to this city." He is alive again. This is the
  expected contradiction (split ruling 1).

## Findings, worst first

1. **Day 5's line says gunmen join every case, and the extra men are other kinds** (every route, from day 5). The
   Casebook line and the mark on every lead card say "The company has hired gunmen as special police. One of them joins
   every case." What actually joins depends on the case (`act2/cases.ts:44-169` and `act2/street.ts`, each
   `later(SPECIAL_POLICE, ...)` or `ifFlag: SPECIAL_POLICE`). It is a Bootlegger, a Goon, a Union Man, a Precinct Dick,
   a Flatfoot, or a Miner at Glass Plates; a Torpedo joins only in Rosa Hears Things' last wave. The armband that would
   mark them (`new:enemy:hired_gun:armband`) is not painted. In play the joiners carry only their kind's name, and
   nothing on screen tells a player that these men are the special police. The split's ruling 15 left this for the
   tuning wave because a kind change moves numbers. It
   gave a second option that moves no number: a line that says "one more man", as day 9's does. That is a words change
   (table, bible, `act2/flags.ts:23`) and could land before any push.
2. **A rule number shows on the first fight of every Act 2.** Section Four has no enemies. Pressing any card that targets
   an enemy shows: "You cannot play this now: it targets an enemy and none is on the board (rule 71)."
   (`shots/r3-s4-hand3.png`). The words table holds only the client's wrapper (`HandCard.tsx:38`, `drag.ts:160`,
   `keys.ts:136`). The "(rule 71)" comes from core (`core/src/engine/encounter.ts:223`, noir's `ruleNumbers: true`), so
   the census never read it. WORDS rule 7 bars it. The mechanism is the base's, but this wave makes it reachable on every
   run, on a fight a player meets with a fresh hand of attacks.
3. **The reward screen flashes back between a timed close and the next fight.**
   - The close before the Last Rally (day 10's case) and the rally's own close (before the boss) are timed beats of
     6 s (`session.ts:385`, `durations.ts` `close: 6000`).
   - At the end of each, the case's reward screen comes back for about half a second, then the fight
     (`sheet-flash.png`, frames 4 and 5; `sheet-lrout1024.png`, frame 7).
   - Before Act 1's boss it does the same (`sheet-flasha1.png`), so the cause is the base's. But this wave adds both
     Act 2 cases, so every Act 2 run now shows it twice.
   - The rally's close also matters more than most. Gorski's "We're going down to sit in Number Nine until election
     day" is the only telling of why men are in the water at the boss, and it goes on the timer without a press.
4. **The rally's three portraits have no plaques.** «Mayor Hale 1889 · Mayor Hale 1909 · Mayor Hale 1929»
   (`new:fight:the_last_rally:painted`) waits on a painting, so the three identical faces read as campaign portraits. The
   plan's "family resemblance" then lands only on routes that take Glass Plates, an optional lead, where Ostrow's 1889
   line tells it. This is listed for the art run. Until then, most runs lose the act's tease of Hale's long life.
5. **Sluice Gate's strikers stand on the gate wheel, not in the water.** At 1440 and 1024, the four men are drawn small on
   the wheel's hub, above the water line (`shots/r3-boss-001.png`, `r3-boss-013.png`). *Get the men out* still reads
   (get them off the wheel), but the plan has them waist-deep. Also, the plan's Dunne's hat by the open wheel is not on
   the plate. Nothing says who opened the gate, and Dunne leaves the story at the rally. Nothing contradicts that.
6. **Filling *Say Nell's name* hides the midpoint's hint.** With *walt_home*, Down Number Nine's close shows Walt and
   Nell (`close/down_number_nine.walt_home`) instead of the black glass and the crates' «Consigned to C. Ashworth» and
   «Civic Improvement League · Crown Hill». A player who fills the optional step never sees Ashworth's crates or the
   glass. BUILD-WORDS W13 ("with *walt_home*, Walt at the cage") does not say whether that picture replaces the other
   or adds to it. The maintainer should decide; one way is to keep the crates in the Walt picture.
7. **Nell at the glass is a grey stand-in.** On days 4 and 5, the midpoint's arrival is a generic grey person in the
   door's glass. It reads as "someone at the door"; her card then names her. This stand-in is listed
   (`office/glass/nell`).
8. **Two papers under the door overlap at 1024.** On a route where Pour Night's note and Doc's toe tag both arrive on
   day 5 (route 2), they lie on top of each other on the floor. Their targets overlap: the note at x 68-106 and the tag
   at x 90-146, at the same height. Both open, but the note is half under the tag. Minor.
9. **Rosa's two leads share one case and one close.** "The city pays those special police double what strikebreakers
   get." follows "I've got a bookkeeper in my back room who talks after his fourth drink." It does not follow from The
   Sergeant's Game's pitch ("A bookkeeper took a police sergeant's whole pension at my card table"), where it reads as a
   fact told for the plan. Minor.

Nothing was clipped or unreadable at 1024x768. I checked the case file with four leads, the toe tag and Pour Night's
note opened large, the handbill, the Ledger's three lines, the opening's panels, the rally's first frame and reverse
shot (Dunne's shout clear of the IN PLAY rail), and the boss's chips. Every face beside a line is the speaker's own. I
found no person on another person's painting. Gorski's lead face is the seated chairman at the rally, and Coyle is his
own figure. No player string says "carbon", Crown Line, subway, sandhog or Treasury (searched the built bundle and the
wiki). The one old kind id a player can reach is the wiki path `enemies/sandhog.html`, already listed.

## The seams and what the wave could have broken

- **What stands between Act 1's boss and Act 2's first fight, on every route.** The close (needs a press), then the
  closing's four panels (about 12 s), the heal (about 2 s), ACT TWO (about 3 s), the opening's three panels (about 10 s),
  then Section Four with its name over the first frame. Section Four is the first thing to play, and it has no enemies.
  Its reward and the shift boss's close come next, then day 2's office. The first case with anyone to fight is the first
  lead followed from day 2. This held on all three seeds, on Regular and Hard.
- **The seam cannot be pushed into a broken state.** Esc held down (15 presses) lands on Section Four. A reload in the
  middle of the closing comes back to the title with CONTINUE, which goes straight to Section Four; the rest of the seam
  can be watched again from the case file. Instant with Reduced shortens the fights but not the cutscenes (each panel
  still about 3 s, the whole seam about 28 s), as at 4a. None of this drags, and Esc skips each panel.
- **The 2-3 seam.** The boss's close waits for a press, with no words. Then the closing, heal, ACT THREE and Act 3's
  opening, played through at 1440 and 1024, with and without *walt_home*; each variant matches its flag.
- **Old saves.** An Act 2 save made on the trunk's content (hash 6635ece7, not in `retired`) shows the title's "This
  save was made by a different version of the game." and no CONTINUE. That is the content-hash rule every content wave
  meets. A trunk player who is mid-run loses that run when this ships.
- **Run recording.** With `?record=1`, a new run from the title shows the record notice, and the first fight's chunk is
  POSTed (204).
- **The wiki.** Section Four, the Last Rally, Sluice Gate Nine, Mayor Hale and the Diver read plainly. There are two
  enemy pages named Mayor Hale (`hale.html` for Act 3, `mayor-hale.html` for Act 2), as ruling 1 expects. Case pages
  print flag ids ("set *lapel_lamp*", "set *walt_home*"), as the base does everywhere (ruling 3).

## For the maintainer

- Finding 1 can be closed with words alone (the "one more man" option) if the tuning wave is far off.
- Finding 2's "(rule N)" reaches players through every core refusal reason, not only rule 71. Section Four only makes
  it certain. The census does not read core's `why` strings.
- A latent one, not this wave's: `Margin.tsx:52`'s wave note ("Another one comes in next turn.") targets
  `[data-way-tail]`, which the Scene's room tail also carries (`WayChips.tsx:76`). A profile that has not been taught
  that note and meets Section Four sees it pointing at the Roof, with nobody coming. Only a loaded save reaches that.
- On a forced day (Hard's ringed elite on day 9, then the midpoint on day 10; or the midpoint alone on Regular), the case
  file shows every lead with all but one FOLLOW greyed. It is a screen with one choice (WORDS rule 8), and it was there
  before this wave.
- The Fish Trucks has no bringer of its own, so its card takes the face of whoever hands it on (Nell at the midpoint's
  close on route 3), or shows no face (route 1). This works as designed (`HandOn`). It reads oddly only because Nell
  hands on a docks lead.
