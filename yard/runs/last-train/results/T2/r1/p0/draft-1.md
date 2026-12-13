# T2 r1 p0, draft-1: the story, one draft

The draft is `docs/yard/last-train/story/draft-1.md` in the gameplay lane
(`yard-trunk-lanes/last-train/gameplay`), uncommitted, as the brief says. Written blind: no other draft was opened.

## 1. The story in brief

- **Title.** *The Last Train Out of Hell*, the pitch's own and the manifest's. Also checked: *Hell for Leather* (an
  unreleased game and a tabletop game hold it, and it puns on her hide) and *Over the Cattle Guard* (no work; the
  second choice). *Rolling Stock* was dropped: a 2026 Steam game and a 2011 board game hold it.
- **Hook.** You're a cow who died in a slaughterhouse, woke up in Cow Hell and stole the Devil's own train, and now
  you're driving it out with every damned cow who'll climb aboard while he rides beside you, wanting it back.
- **Frame.** No seat frame was given, so the draft joins the Stockyard Line and the Final Sale and adds one fact: Cow
  Hell is fenced by a cattle guard no cow will step on, and only the Devil's line runs over it. That is why she needs
  his train, and how the run ends: his mare balks at the guard.
- **Villain.** The Devil, a courteous cattleman who bought every head at the final sale, rides beside the train from
  the intro's third picture ("Ma'am, that's my train.") and makes three offers. He sends the Hangman Express (Act 1,
  takes the last car with Buck in it) and the Company Town (Act 2, has Buck's partner Bright on its front wheel), then
  stops joking in Act 3 and comes himself. The puns are his, and the names he gave everything.
- **Cast.** Daisy (a dairy cow, a she), Clinker (the imp stoker, who says LN213's line as given), Buck and Bright (two
  oxen), Hornsby (the trader), plus the Hangman and the Superintendent as boss voices.
- **Run.** The Devil's own map of each division's line: the way taken in coal, the ways shut by signal arms, every
  stop's kind and each fight's kind of trouble shown ahead. Services are stops the train slows for: a water stop (rest
  or upgrade) and Hornsby's trading post. Acts: the Stockyards, the Steerworks, the High Range.
- **Ending.** Over the cattle guard into morning; the line ends in a field; "You can stop now."

## 2. The gate

`pnpm yard check --stage T2 --game last-train` was not run. Its gates read `bible/story.ts` and `bible/screens.json`,
which the synthesis writes; a draft writes neither, so the gates cannot read this draft. The draft gives the synthesis
what those files need: spine, must facts, bosses' reasons, chain, cast wants, seams, the hook object, the turn and its
hints, optional pays, and the 15 screen marks (draft sections 3, 4, 7, 8, 10, 14).

## 3. The names check

`python3 yard/tools/research/belongs.py check --dir docs/yard/last-train/research docs/yard/last-train/story/draft-1.md`,
run in the lane on 2026-12-13, exits 1 with one line: genre-3, at the screen list's "Neow (run start)", which is the
parity table's own name for that screen. No name of the game is listed. The output is in the seat's scratch folder,
`belongs-check.txt`. New names were also searched on the web: Clinker, Buck and Bright, Steerworks, Pen Ultimate,
Over the Cattle Guard (no work found for any).

## 4. Late notes

Read at the start, at each notes append and before this report: LN209 to LN225, 17 rows, unchanged.

| Row | Status | How, or why |
|---|---|---|
| LN209 | taken | The draft was written in this session by this seat; no other model wrote any of it. |
| LN210 | taken | The intro's narration is his sentence, word for word across three pictures, with a date; the hook is his plot. |
| LN211 | taken | Section 9: the Devil makes the puns and named every station, crew and machine; act, station and foe names carry them. |
| LN212 | not mine | Balance is T3's and later stages'. The story adds no rule; it hands T3 the Auditor, a foe that charges for every carriage. |
| LN213 | taken | Built first as given: Clinker's first line aboard, dated 2026-12-13. The train never stops until the field, and picks up the damned at flag stops. |
| LN214 | taken | In the fiction only: a card is played or hooked on as a carriage for the fight; the rule is T3's. |
| LN215 | taken | In the fiction only: the train fires from the locomotive back; the rule is T3's. |
| LN216 | not mine | T3 builds the three cards as given. The story makes Heat the boiler's and Clinker its keeper. |
| LN217 | not mine | T3 and A3 build the five cards as given. Double Shift is also the first game's card (research), reported. |
| LN218 | not mine | The mechanic is T3's; the fiction (a hooked-on card rides in its carriage, not in her hand) agrees. |
| LN219 | taken | Every act's pool holds foes that climb aboard, pick a carriage, foul the line ahead and ride alongside; the map shows which. |
| LN220 | taken | The three bosses as he described them, his names kept, each with its reason read before the fight. |
| LN221 | taken | In part: each act's ground and light, the Company Town as a silhouette in smoke, Act 3's burning trestle. The look is T6's. |
| LN222 | not mine | The drawn train is T6's and T7's. The story asks for the damned in the carriages' windows. |
| LN223 | not mine | T3's and A6's. |
| LN224 | not mine | T3's. The pools give a line ahead that changes (switches, gates, slag, burning trestles). |
| LN225 | not mine | A verdict: a bar for the build, not a story input. |

## 5. Done and open

Done: one complete draft. It has the hook (one sentence, and as a player would say it), three titles checked and the
pick, the villain and each boss's reason, a cast with wants, fears, lines and who introduces whom, three acts with
ground, light, who lives there and why it fights, the run page, stops, home and what she carries, a spine and pool for
each act, links, optional steps, three sample runs, the intro, two seams, the ending, the loss, the screen marks, the
names check, the rows met, the handoffs, and the defaults of method taken or dropped.

Open:

- The draft is uncommitted in the lane; the stage's end commits it.
- The synthesis writes `bible/story.ts`, `bible/screens.json`, the hook in `game.json` and the voice page; the gate
  runs then.
- The names check's one line (genre-3, the parity table's screen name) stays as long as the screen list quotes the
  table.
- No ask was filed: nothing in another lane holds up the story.
