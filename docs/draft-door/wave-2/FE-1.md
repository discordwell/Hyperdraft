# FE-1: The client kit and the word counter

Wave 2. Depends on nothing. Later units that need it: every game's board unit (CATS-8 first, in wave 5, then SCP-5, PKM-7, DEP-9, FIN-8, HS-10, MTG-14, YGO-12, CLK-9, MC-13) adopts the kit and turns the word check on; every game's intro unit (CATS-9 first, in wave 6) fills `IntroScreens`. Plan: `docs/draft-door/PLAN.md` §4.6, row FE-1. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

## Goal

The owner asked for far less text on screen, flavor only on a right-click, what happens in a game made clear, and a two-screen introduction per game. Today each of the ten boards draws its own turn label, log, error box, end overlay and card panel, and none of them follows one rule. This unit builds those parts once, in `frontend/src/components/draft/`, with the rules of PLAN §3.2 and §3.3 built in, and a counter that checks a rendered screen against the text budget.

Nothing a player sees changes in this unit: no board uses the kit yet. What a board unit gets:

- `TurnBanner`: one line that says whose turn it is and what to do now.
- `ActionLog`: the log of both seats, visible by default, that replays the bot's turn one action at a time, about 400 ms each, and can be skipped.
- `RefusalNote`: the engine's reason at the control that was refused, and a disabled control that shows its reason on hover.
- `EndScreen`: who won and why in words, the final numbers, Rematch and Back to Draft, Escape; nothing behind it stays live.
- `Inspector`: right-click or long-press opens a card's full rules text, keyword reminders, current numbers and flavor; Escape and a click outside close it; it never covers the primary buttons.
- `KeywordTip`: a keyword or icon with its one-sentence meaning on hover, linked to the game's wiki glossary.
- `IntroScreens`: exactly two screens, at most 60 words each, every game term linked, shown before a game's first match.
- `frontend/src/test/wordsAtRest.ts`: counts the words on a rendered screen by PLAN §3.2's rule, and finds any flavor string in the at-rest DOM.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`; `docs/design/brand.md` (voice, and the lab tokens the brand uses).
- PLAN §3.2 (the rule for text: rules 1 to 7 and the check), §3.3 (items 1 to 7), §3.4 (the introduction), §3.5 "Where" (the wiki route, for `KeywordTip`'s link), §4.2 ("Machine", "Proof words").
- `docs/draft-door/tests.md` §4.3 (the word count) and its prior art in the YARD client: `yard/packages/client/src/shared/hooks/words.ts` (the token rule and the `data-card` and `data-words` classes) and `yard/harness/checks/screen/words-at-rest.check.ts`. Read them with `git show HEAD:<path>` if the sparse checkout hides `yard/`.
- How the play notes counted, which the counter must match: `pokemon.play.md:197-215`, `scp.play.md:89-100`, `cats.play.md:125`, `finance.play.md:162`, `depths.play.md:138`.
- Wave-1 reports: `PKM-1.md` items 2 and 3 and `HS-2.md` item 2 (the end boxes they built), `MC-0.md` items 1 and 4 (its end box and the "Leave the match?" dialog), `FE-0.md` "Design" (the per-game `draft/<game>.ts` configs hold no JSX).
- Prior art in the client, read only: `frontend/src/components/game/PKMEndOverlay.tsx` (focus held on two buttons, Escape, z-[70] above the header strip and pinned panels), `frontend/src/pages/HSGameView.tsx` (`HSEndOverlay`), `frontend/src/components/cards/CardInspector.tsx` and `frontend/src/hooks/useCardInspector.ts` (the click-to-inspect modal and its `InspectableCard` type), `frontend/src/components/game/shared/gameLogShared.ts` (today's guessed log icons), `frontend/src/components/game/PKMTurnBanner.tsx`.

## Files you own

- New: `frontend/src/components/draft/*` (the seven components, an `index.ts`, and one `*.test.tsx` per component).
- New: `frontend/src/test/wordsAtRest.ts` and `frontend/src/test/wordsAtRest.test.ts`.

## Do not touch

- Every existing file: the boards, views and hooks belong to the game tracks; `frontend/src/types/game.ts` is SRV-2's this wave; `frontend/src/components/lab/*` and `components/brand/*` are FE-0's and FE-3's; `frontend/src/pages/DraftWiki.tsx`, `App.tsx` and `components/lab/RulesSheet.tsx` are FE-2's; `frontend/src/draft/*` belongs to the units that name each file. Do not migrate any board to the kit.
- `frontend/src/components/cards/CardInspector.tsx` and `hooks/useCardInspector.ts`: the click-to-inspect modal stays until no board uses it; the board units decide.
- `frontend/vitest.config.ts`, `package.json` and `package-lock.json`: add no dependency. React, `react-router-dom`, Testing Library and happy-dom are already there.
- `src/**`: no Python changes.

## Contracts other wave-2 units are briefed against

SRV-2 and FE-2 run beside this unit and cannot import from it, so these shapes are fixed here and in their briefs. Keep them exactly.

- **A log line.** `ActionLog` takes entries of this shape, which is SRV-2's `GameLogEntry` with its three new fields: `{ turn: number; text: string; event_type: string; player?: string | null; icon?: string; card_ids?: string[]; amount?: number | null; timestamp?: number }`. Declare the type in the kit; do not import it from `types/game.ts`, whose new fields arrive with SRV-2.
- **Icon keys.** The server writes `icon` from this list: `play`, `cast`, `attack`, `block`, `damage`, `heal`, `death`, `draw`, `discard`, `set`, `turn`, `ability`. The kit's default icon map covers each; a board may pass its own map, and an unknown key draws no icon.
- **The glossary link.** A term's entry is at `/draft/<game>/wiki#glossary-<slug>`. The slug is the term lowercased, every run of characters outside `a-z` and `0-9` replaced by one `-`, and leading and trailing `-` removed. FE-2's page uses the same rule. Test it on this table, which FE-2 tests too: "Divine Shield" → `divine-shield`; "First strike" → `first-strike`; "Sneaky" → `sneaky`; "+1/+1 counter" → `1-1-counter`; "Pokémon Tool" → `pok-mon-tool`.

## Change

Build each part with its test, and commit each green part on its own. Every part follows PLAN §3.2: its own words are few and short, and the counter below counts them.

1. **`wordsAtRest.ts` first**, because every component test uses it.
   - A word is a whitespace-separated token that contains a letter (`/\p{L}/u`). Numbers, `4/2`, `⌑2` and icons are not words.
   - Visible means not inside an element that is `hidden`, `aria-hidden="true"`, `role="tooltip"`, the open `Inspector` (mark its root `data-inspector`), `script`, `style`, `template` or `noscript`, and not under an inline style with `display: none` or `visibility: hidden`. happy-dom has no layout, so the counter cannot measure the viewport or clipping; the real-browser counts stay with the BROWSER units.
   - A card face is the nearest ancestor with `data-card="<id>"`; its words are counted per face. A log line is an element with `data-log-line`.
   - Export the budgets as constants: 8 words per face at rest (the name included), 100 per screen, 40 per screen outside card faces, 8 per log line, 60 per introduction screen.
   - Export `countWords(root)` (words per face, words outside faces, the screen's total, words per log line) and `checkAtRest(root, { flavors })`, which returns one plain message for each face, screen or log line over budget and for each flavor string found anywhere in the DOM: text, hidden text, or an attribute value. At rest, flavor is never in the DOM at all.
   - Test it on fixture DOMs built from the play notes, with counts by this rule: SCP's faces "Blast Door / B 4/4" (3 words), "Enhanced Interrogation / ⌑2" (2), "SCP-0863 Anomalous Specimen / 4/2" (3) (`scp.play.md:94-97`); Pokémon's Lapras "130 HP Lapras Icy Wind 30 Splash Arch 100 W: Lightning RC: 2" (9 by this rule; the note's 13 counted numbers), Professor's Research "SUPPORTER Professor's Research Discard your hand and draw 7 cards." (9), Wartortle "100 HP Wartortle" (2), an Energy "Water" (1) (`pokemon.play.md:203-209`). Add cases for each exclusion above, a face of 9 words and a screen of 101 that fail, and a flavor string in a `title` attribute that fails.
2. **`TurnBanner`.** One line, `role="status"`. While a match is live it is never empty: the board's prompt for a pending decision ("You won the trick · pick a pile", "Block?") when there is one, else "Your turn" or "<opponent>'s turn". It renders nothing once the game is over (the `EndScreen` speaks then). Test the three cases and the word count of each default.
3. **`ActionLog`.**
   - Shows every entry of both seats, newest last, open by default. Each line is its icon, its text and its amount, marked `data-log-line`, `card_ids` kept on the element for the board's highlight.
   - Replay: entries that arrive after mount and belong to the other seat are revealed one at a time, every `stepMs` (default 400), and `onStep(entry)` is called for each so the board can highlight the acting cards and float a number. Entries of the viewer's own seat show at once. A visible Skip control reveals the rest at once and calls `onStep` for none of them. The first render shows the existing entries with no replay.
   - Test with fake timers (`vi.useFakeTimers()`): three bot entries take three steps; Skip shows all; an own-seat entry shows at once; an unknown icon key draws no icon.
4. **`RefusalNote`.** Two parts. A note that shows a refused submit's reason next to its control, `role="alert"`, dismissed by the board or by the next submit. A wrapper for a disabled control that shows the reason on hover and on keyboard focus, in a `role="tooltip"` element mounted only while shown (a disabled `button` gets no mouse events in some browsers, so the wrapper listens). Test both, and that the tooltip is absent at rest.
5. **`EndScreen`.** The generalized `PKMEndOverlay`: a heading naming the winner ("You win", "You lose", or "Game over" with no winner), one line with the cause in words that the board supplies, the final numbers as label and value pairs, Rematch and Back to Draft. Rematch calls a callback the board wires to the state's `match_config` (SRV-2); show a pending state and an error line. Escape calls Back to Draft; focus starts on Rematch and Tab stays on the two buttons; the overlay is z-[70], above the header strip (z-30) and a pinned card panel (z-[60]). Test each of these.
6. **`Inspector`.**
   - Opens on `contextmenu` (call `preventDefault`) and on a touch held 500 ms that does not move; a hook returns the handlers a board spreads on a card face. Shows the card's name, cost, current numbers, full rules text, each keyword's reminder text and the flavor. Flavor is rendered only while the Inspector is open.
   - Closes on Escape and on a click outside.
   - Never covers the primary buttons: a pure function places the panel from the anchor point, the panel size, the viewport and the rectangles of every element marked `data-primary-action`, flipping or shifting until it overlaps none and stays inside the viewport. Test the function on rectangles (happy-dom gives none), and test the component: flavor absent before `contextmenu`, present after, gone after Escape and after an outside click; a long-press opens it and a moved touch does not.
   - Take a card shape that a board can fill from what it already has: the fields of `InspectableCard` (`hooks/useCardInspector.ts:37-56`) plus `keywords: { term: string; reminder: string }[]`. Declare it in the kit.
7. **`KeywordTip`.** A keyword or an icon with a number; on hover or focus, a `role="tooltip"` with the term and its one sentence, mounted only while shown. The term links to its glossary entry (the contract above), opened in a new tab so a live match is never left. Test the tooltip, the link and that nothing extra is in the DOM at rest.
8. **`IntroScreens`.**
   - The content type allows exactly two screens: a tuple of two, so a third does not type-check. A screen is data, since the per-game `draft/<game>.ts` files hold no JSX (FE-0): a heading, a text in which a glossary term is marked (for example `[[Sneaky]]`), and optional card names the game draws with its own face component through a `renderFace` prop.
   - Next, Back and Close; Escape closes. Every marked term renders as a `KeywordTip`.
   - Export `useFirstMatchIntro(game)`: it says whether to open the introduction before this browser's first match of `game`, and records that it was shown. The per-browser flag is read and written in `try`/`catch`. When storage throws, keep the flag in memory, so the introduction shows once per page session and never blocks the match.
   - Export `checkIntro(content)` for each game's intro unit: two screens, at most 60 words each by `countWords`, every marked term linked. Test it on a fixture content: a 61-word screen fails, an unmarked glossary term the fixture lists fails, and storage that throws on `getItem` and on `setItem` still shows the introduction once and then not again in the same session.

## Proofs

1. **Every component test and the counter test pass.** Run vitest with a cache directory outside the coordinator's `node_modules` (PLAN §4.2 "Machine"): link `frontend/node_modules` to hd-bots' packages and do not commit the link. A guess, not yet tried here: a config in your scratch folder that imports `frontend/vitest.config.ts` and adds `cacheDir: '<scratch>/vite-cache'`, run from `frontend/` with `npx vitest run --config <that file> src/components/draft src/test`. Paste the output: every file passes.
2. **The counter matches the rule.** The fixture cases of step 1 pass, and the report lists each fixture with its count.
3. **Types and build.** `cd frontend && npx tsc --noEmit` exits 0; `npm run build` exits 0.
4. **The whole client suite, once at the end.** `npx vitest run` (with your cache config): every file passes.
5. **Python untouched.** `git diff --name-only <base>..HEAD | grep -v '^frontend/'` prints nothing but your report. suite_diff is not needed.

## What must not change

- Every existing file. The kit is new code that nothing renders yet.
- The play: no board, hook or request changes.

## Recordings

No server code changes, so no recording changes.

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <files>` is allowed only to restore files after a base run (PLAN §4.2).
- **No shims.** Never replace source with a loader shim. Delete or edit the real source.
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Start no dev server, no tournament and no long-lived process. Vite and vitest write their cache outside the coordinator's `node_modules`.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`). Show both runs.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files in your scratch folder, outside the repository.

## Return

- The commit hashes in order, one line each.
- Files added, with their line counts.
- Each proof: the command and the last lines of its output.
- Each component's props, one line each, and the exported helpers (`countWords`, `checkAtRest`, `checkIntro`, `useFirstMatchIntro`, the placement function, the slug function) with their signatures.
- The counter's fixture table: each fixture, its expected count and the play-note line it comes from.
- How you set vitest's cache directory, so the next units can copy it.
- What this brief asked that you did not do, and why.
- Breaks you met that belong to another unit, one line each.
