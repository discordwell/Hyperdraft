# Her Mark, stage 1: an independent look

Run: 2026-12-08, branch `yard-story` at a909613b (stage 1 as integrated, `her-mark-1.md`). I changed no code and moved
no recorded item. Log: `her-mark-1.look.notes.md`.

**How I looked.** `pnpm wiki:build`, then `YARD_ART_OUT=<design worktree>/art-runs/yard-noir/final/B pnpm client:build`
(497 real pictures, 60 drawn). One Chromium (Playwright's, new headless on the GPU), the built site served on port 4911.
Every screen was photographed and read. I made every day choice by mouse at 1440x900. The expert bot played the fights
by pressing the real controls. I checked the opening, the office, Room 9 and the set words again at 1024x768. No
console error showed in any session.

## Verdict

The old hook is gone from everything the built page and the wiki show. The new hook's lines are the story's, word for
word, and within their budgets. The opening works: in one minute a stranger learns who Ida is, what the carbon did, and
that the detective signed it. The pictures on screen agree with their lines. The variant chooser, the motion levels,
old saves and run recording all still work.

Four things stand between this and what the owner should meet, worst first: the art folder the play copy mounts, how
long Act 1's call stays on screen, an ending line that needs the court panel, and a missing act card. The story's
documents explain the first three; the screen does not.

## What I understood after one minute

*Before this look I had read the task and the integrator's record, which name the hook, so this is not a blind read.
Everything below is on screen in that minute.*

Harrow, 1931, a city run by a smiling mayor named Hale. I play Augie Sloane, who was a cop at the Fourth Precinct and is
now a private detective. Ida Pruitt, a washerwoman who cannot read, brings me the carbon copy of a paper from 1921. She
signed it with an X. It put her daughter Dot, aged nine, "on the Ragman's account", in hock to a loan shark. Dot has run.
An X counts only with a witness, and I was that witness: a gray-gloved gentleman held out the pen. Ida asks me to read
the paper to her and bring Dot home. So the game is a detective hunting a missing girl whose bondage he signed, and
every run starts from that guilt: "Start with what I signed."

The screen does not say:
- whether Ida knows whose name is on it;
- what "on account" means exactly (I read it as indenture);
- whether "at nine" means her age or the hour (I read it as her age).

A returning profile gets only the black line and the call, so "what I signed" rests on memory of the panels. Each of
these is a fair question for the story to answer later, not a hole.

## Findings, worst first

1. **The play copy's art folder still holds the old hook's doorstep.** `docker-compose.prod.yml:71` mounts
   `final/B-frozen-acts` by default. In that folder as it is on disk here, `panel.doorstep_home` is the painting before
   top-up 6: Dot in the lilac coat presses the small coin-sized knot (the four dollars) into Ida's hands. So if stage 1
   is pushed on that mount, the won run shows the old hook's picture under "What's it say?" / "Nothing now, Ma.". The
   folder also has no `relic.float`, no `panel.intro.desk` or `panel.intro.stove`, no `office.prop.blotter` and no hub
   or intro art at all, so those would show as code drawings. The integrator lists the re-freeze as open. BUILD 3 says
   stage 1 is one push "so the owner never sees new words over old pictures", and A8 says "the freeze takes job 10's".
   So the re-freeze (or pointing the mount at `B-frozen-story3`, which holds top-up 6) has to ride with the push. I did
   not check the server's copy of the folder.
2. **Act 1's call is on screen for about 3.5 seconds.** S2 put Ida's 24-word call ("...Read me this carbon. Bring my Dot
   home.") on the cold open's case card, above the case's own opening (about 25 more words) and its steps. The card
   holds for the intro beat, which is unchanged (`TITLE_MS` 3500, `shared/timeline/durations.ts:152, 188`). I measured
   4 s from card to thaw at Normal; Fast halves it. On the trunk that card carried only the opening. This is the one
   line the story says every run hears (STORY 2.6, choice 7), and it is now the line a reader is least likely to
   finish. Cause: `run/CaseCard.tsx` adds the call; the hold did not grow with it (K9 kept the thaw as built). A
   regression test would hold the run's first card at least as long as its words take to read, or until a press.
3. **The doorstep line needs the documents.** As built, a won run plays:
   - `panel.ledger` (MAYOR HALE DEAD AT 71 · HEART FAILURE, no line);
   - the doorstep, Ida "What's it say?", Dot "Nothing now, Ma.";
   - the last image.

   STORY 7.4 puts `panel.end.court` right before the doorstep: "I swore to what I'd witnessed. Every note in his books,
   void." R1 builds that panel in stage 4. Until then, why the carbon "says nothing now" is not on screen. It follows a
   mayor's heart failure. The court picture is painted (A8 job 9) and its line is written, so one panel would close the
   gap. This disagreement is not in the record's list.
4. **No act card before the cold open.** STORY 7: "the panels (once a profile) and the act card, and the cold open's
   first turn". STORY 7.1: "Then the act card, ACT ONE · ON ACCOUNT". BUILD S2: the call shows "after the act card". As
   built the panels go straight to the case card: core `run/days.ts:82` emits `actStarted` only on an act change, so no
   act card plays at a run's start. This disagreement is not in the record's list either. (Act 1's name as built is
   still THE PRUITT GIRL; On Account is stage 4.)
5. **Mid-act, the hook is quiet as built.** On my Night Court run the hook showed in:
   - the black line, the four panels, the call;
   - the day-2 caption and the prop's tooltip;
   - Big Sal's close (an optional elite): "...Ida Pruitt's page said one girl, on account, 1921, and the witness was
     me...".

   A1-8B (pool) never came up; its strings are in the bundle word for word. The Ragman (Sorkin's Vault form) said
   "Reading my tickets, Mr. Sloane? Every one's a debt."; the Jungle and the Act 1 close are as built ("...traded him the
   black book for a train ticket west..."). This is the plan (C1, R1, K1 in stage 4), not a stage 1 defect. But it is
   what the owner meets if he plays stage 1 alone: a strong first minute, a caption on day 2, then little until an
   ending that does not explain itself (3).
6. **Act 2's tooltip has no setup yet.** "Keep it, Mr. Sloane. I won't have it in the house." reads on its own, but why
   Ida gave the carbon back belongs to Act 2's opening cutscene (`panel.a2.home`, stage 4). Low.
7. **"Mark" still means other things.**
   - Every one of the wiki's 112 card pages names its rarity "Uncommon (the marks)" or "Rare (the marks)", linking to
     the glossary's rarity entry.
   - Elsewhere: "a red pencil mark" (a sour lead), and in the client and the wiki's rules text "Its marks show before
     you act" (dead symbols).

   STORY 2.6, choice 1 rules that on screen "mark" means only an X, a chalk sign or the Hill's choosing. The census and
   the changes list did not catch these. Low.
8. **"June Lacey's on the bench."** In a night court frame with the judge's empty chair behind it, "on the bench" also
   reads for a beat as "June Lacey is the judge"; the card then says she is held for vagrancy. Low. Already in the
   build: June's face then fights Augie as a Debtor in the Ragman's wave (the wiki's People page lists her so). The new
   line naming her makes that sharper. C12 gives the debtors their own faces.
9. **Three quote styles in the hook's own lines.**
   - Single quotes: the call, Room 9, A1-8B.
   - Straight double quotes: the Act 2 tooltip.
   - Curly double quotes: the doorstep.

   The integrator explains the choice; the owner still sees three styles. Nit.
10. **The prop's hover box is too short.** The blotter's hot spot keeps the bills' old box. The painting is a third
    taller (art top-up 6: 0.06 against 0.045), so the bottom of the handkerchief shows no tooltip: at 1440x900 the hot
    box ends at y 655 and the paper at about 670. Nit.
11. **AGAIN, FROM THE TOP skips the epigraph.** It starts the next run at the freeze. STORY 7.5 says the next run opens
    on the epigraph, the freeze and the black line. The trunk does the same. Nit.

Seen, and already in the build:
- Room 9's kept picture has no statement or coffee on the table.
- "Today is Friday" on day 8's lead after day 7's passage said "It was Friday".
- From the Top says "an alley on Tar Street" after a death at Fulton Street.
- On a cold cache, intro panel 1's frame shows empty under its caption for a moment.
- The wiki front page's tab reads "Her Mark · Her Mark".

## Checked and right

- **(a) Opening.** Title "HYPERDRAFT YARD / HER MARK / Harrow, 1931". The epigraph says "carbon copy". The freeze lasts
  1.6 s, then black, "Start with what I signed.", for 1.4 s. The four panels play about 3 s each. The card carries the
  call on Ida's channel. The lines, the words and their budgets match STORY 7.1 and 2.5.
- **Set words at 1024 and 1440.** IDA PRUITT, HER X MARK · WITNESS A. SLOANE, FOURTH PCT. on the desk's carbon, and the
  X and WITNESS on the stove's form, all sit inside their blanks. None is clipped. At 1024 the printed words are about
  15 px type: small but legible.
- **Pictures against their lines.**
  - Panel 2: Ida's hands untie the handkerchief under the green lamp, the carbon folded in thirds.
  - Panel 3: Dot's photograph, red hair and gray tweed, in Augie's taped hand.
  - Panel 4: a gray kid glove holds out the pen, a homburg's brim shows at the edge, and a patrolman's bare hand in a
    blue cuff reaches in.
  - The blotter prop: small, but the lilac paper reads.
  - The Float: a roll of bills with a red band, with no line.
  - The doorstep (top-up 6's final/B): Dot presses the carbon on its handkerchief into Ida's hands; Augie stands a step
    below, hat in hand.

  The five stage-4 repaints (`a1.pages`, `a1.hill`, `a3.clerk`, `a2.home`, `end.court`) are in the art tables but on
  no screen yet. Each matches its STORY line.
- **(b) Intro by version.**
  - Old profile, from the trunk head's save (`client/test/run/old-build-save.test.ts`'s fixture): the title says "This
    save is from another build." and keeps 3 RUNS PLAYED.
  - Its first run plays black and the four panels (`introSeen` goes from 1 to 2 on the last panel). Its next run plays
    black and then the card.
  - Esc on the freeze lands on black. Esc on black, or on panel 2, goes to the card and leaves the intro unseen, and the
    next run plays the panels again. Esc on panel 4 counts the intro as seen.
  - Settings' PROLOGUE (in a run) replays black and the panels and changes nothing.
- **(c) Act 1 on loose, Night Court.**
  - The freeze line, the call, the gray gloves in the cracked close.
  - Day 2: the caption, and the tooltip IDA'S CARBON / "I read it to her. Not the last line.".
  - Big Sal's close, word for word.
  - The office's Act 3 has no prop. The Float is offered among the boss relics, and its emblem shows in the run bar.
- **(d) Loss.** WHERE IT SAYS WITNESS on the first Act 2 loss. FROM THE TOP, "...Again, from what you signed.", on an
  Act 1 loss. The lost Over screen's button reads AGAIN, FROM THE TOP.
- **(e) Ending.** Loaded from the recorded frame `run/expert/regular/1056003/523` (the last boss, beat 4) and won by the
  expert: the doorstep's two speakers, then the won Over screen's "One telling, Mr. Sloane. This is the one we'll
  keep.".
- **(f) Wiki.**
  - The front page names Her Mark. Ida's entry reads "Your client. She asks you to read her carbon and bring her
    daughter Dot home.", and the differ page opens "Her Mark is a roguelike deckbuilder...".
  - `relics/float.html` is THE FLOAT with its effect. `cards/mark.html` is SIZE HIM UP.
  - Glossary tags read ONLY IN HER MARK, and no term links the "Mark" in the title.
- **Nothing broke.**
  - The variant chooser: LOOSE is the default. EXTRA LOOSE starts tuning `extra-loose`, the tab reads "Her Mark · Extra
    loose · a909613b", and the save names the variant.
  - Motion: four choices; LIVELY saves.
  - A save of this build continues mid-fight after a reload.
  - Run recording, on a page without test hooks: a player id and the run's history are kept, and `POST runlog` answers
    204 at the run's end.

## The search for the old hook

I searched every file of `packages/client/dist` (the page, its script and source map, `save-format.json`, the art
manifest and status, the art files' names) and `packages/wiki/dist` with:
- `four[ _.-]?dollars?`, `four bills`, `\$4\b`, `another[ -]dollar`, `fourdollars` (case-insensitive);
- the old title, which the first pattern also matches;
- the retired keys by file name: `four_dollars`, `stairs`, `office.prop.dollars`.

Every hit:

| File | Hits | What |
|---|---|---|
| `client/dist/assets/index-ClQ120af.js` | 6 | the minifier's variable `$4` (the list of districts: flats, narrows, lantern_row, cut, crown_hill). No text. |
| `client/dist/assets/index-ClQ120af.js.map` | 3 | react-dom's own source, `index$4`. No text. |
| `wiki/dist`, `client/dist/wiki` | 0 | |
| file names, art manifest, status | 0 | No retired key is shipped. |

Small sums stay as the census meant them to: "eleven dollars", "a dollar a body", "fifty dollars on my head", "Twelve
Dollars and a Watch", "The super paid me the dollar". None names Ida or the hook.

## Would the owner call this hook weak?

No, not the hook. He called the four dollars weak because it was a fee: a small number standing in for a reason. This
hook is a guilt, and it is the hero's own:
- the player is told it in the first line of every run;
- it is shown with objects he can look at: a carbon, an X, a blank witness line, a gloved hand holding out a pen;
- it is put to the player by a woman who cannot read it herself.

It needs no number and no reveal, so it holds on the fiftieth run. It also turns the game's acts into one thing: a man
reading what he never read.

What he could call weak is stage 1 as played:
- the call flashes past (2);
- the middle of Act 1 barely touches the hook (5);
- the ending's "Nothing now, Ma." follows a mayor's heart failure and does not explain itself (3);
- and if it ships on the current mount, the doorstep shows the old coin knot (1).

None of these is the hook's fault. (1) and (2) are this stage's to fix, (3) is one painted panel and one written line
away, and (5) is stage 4's plan.
