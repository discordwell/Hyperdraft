# FE-1 report: the client kit and the word counter

Unit FE-1, branch `hd-w2/FE-1`, base `8ced7db7964ceaa91b3ebd8fab49cd0511576ecd`. Written 2026-12-13.

## What changed

Nothing a player sees changes: no board imports the kit yet, and no existing file was touched. A board unit now gets, from `frontend/src/components/draft/`, the seven parts of PLAN §3.2-3.4 with their rules built in, and `frontend/src/test/wordsAtRest.ts`, which counts a rendered screen against the text budget and finds flavor in the at-rest DOM. Each part was checked on the rendered component in vitest (happy-dom).

## Commits (oldest first)

```
3d197a68b3523d2c68539277043ce722c2b7fce8 feat(draft-kit): count the words on a rendered screen by the text rule
79e5208e002a7c8a67b36a63daa8e0649577d5e1 feat(draft-kit): TurnBanner, one line that says whose turn it is
a62d6154115717773514dbd088d618a96b4cea31 feat(draft-kit): ActionLog, both seats' log with the bot's turn replayed
84015487639cd2de0d2364feaa12fba0745a3264 feat(draft-kit): RefusalNote and DisabledReason, why a move is refused
1176f833391b6fdbbebb86bc476d9e57d8d5f23f feat(draft-kit): EndScreen, who won and why, Rematch and Back to Draft
fd118e94e42fdbdf81b9d23af2f155fdb9c1c4bf feat(draft-kit): KeywordTip, a keyword or icon that names itself
993ca6bbc6abda76dccf452885abccc4c3b76d9f feat(draft-kit): Inspector, a card's full text on right-click or a held touch
5ce47f8be8f638aa09950cc6b3784504d3441335 feat(draft-kit): IntroScreens, the two-screen introduction, and the kit's index
```

The commit that adds this report is the last one; it also adds one comment line to `ActionLog.tsx` and corrects the SCP play-note line numbers in the counter test's comments.

## Files added (lines)

| File | Lines |
|---|---|
| `frontend/src/test/wordsAtRest.ts` | 171 |
| `frontend/src/test/wordsAtRest.test.ts` | 193 |
| `frontend/src/components/draft/index.ts` | 19 |
| `frontend/src/components/draft/TurnBanner.tsx` / `.test.tsx` | 30 / 36 |
| `frontend/src/components/draft/ActionLog.tsx` / `.test.tsx` | 191 / 152 |
| `frontend/src/components/draft/RefusalNote.tsx` / `.test.tsx` | 95 / 124 |
| `frontend/src/components/draft/EndScreen.tsx` / `.test.tsx` | 125 / 108 |
| `frontend/src/components/draft/KeywordTip.tsx` / `.test.tsx` | 62 / 76 |
| `frontend/src/components/draft/Inspector.tsx` / `.test.tsx` | 268 / 208 |
| `frontend/src/components/draft/IntroScreens.tsx` / `.test.tsx` | 202 / 187 |
| `frontend/src/components/draft/checkIntro.tsx` | 64 |
| `frontend/src/components/draft/focus.ts` | 15 |

`focus.ts` holds the Tab trap that `EndScreen` and `IntroScreens` share. `checkIntro.tsx` is apart from `IntroScreens.tsx` because it needs React's development build (`act`), so `index.ts` does not export it and no board bundle carries it.

## Components (props, one line each)

- `TurnBanner({ turn: 'mine' | 'theirs' | 'over', opponent: string, prompt?: string | null, className? })`: `role="status"`; the prompt wins, else "Your turn" or "<opponent>'s turn"; nothing when `turn` is `'over'`.
- `ActionLog({ entries: readonly LogEntry[], viewer: string | null, stepMs? = 400, onStep?: (e) => void, icons?: Record<string, ReactNode>, className? })`: lines marked `data-log-line`, `data-card-ids`, `data-seat`; a Log toggle (open by default) and a Skip button while a replay is pending.
- `RefusalNote({ reason: string | null, className? })`: `role="alert"`, nothing without a reason.
- `DisabledReason({ reason: string | null | undefined, children, className? })`: wraps a disabled control; `role="tooltip"` on hover or focus of the wrapper, mounted only while shown; the wrapper is focusable only while it has a reason.
- `EndScreen({ outcome: 'win' | 'loss' | 'none', cause?: string | null, numbers?: { label, value }[], onRematch?: (() => Promise<unknown>) | null, onBack: () => void })`: the kit owns Rematch's pending state ("Starting…") and the error line; with no `onRematch` only Back to Draft shows.
- `Inspector({ target: InspectorTarget | null, onClose: () => void, game?: GameModeId })`: portal to `document.body`, root `data-inspector`, z-[65]; with `game`, each keyword links to its glossary entry.
- `KeywordTip({ game: GameModeId, term: string, meaning: string, children?: ReactNode, className? })`.
- `IntroScreens({ content: IntroContent, onClose: () => void, renderFace?: (name: string) => ReactNode })`.

Types: `LogEntry` (`{ turn; text; event_type; player?: string | null; icon?; card_ids?; amount?: number | null; timestamp? }`, SRV-2's shape), `LogIconKey` (the twelve keys), `InspectorCard` (`InspectableCard`'s fields plus `keywords: { term; reminder }[]`), `IntroContent` (`{ game; terms: Record<string, string>; screens: readonly [IntroScreen, IntroScreen] }`), `IntroScreen` (`{ heading; text; cards?: readonly string[] }`, terms marked `[[Term]]` or `[[Term|shown words]]`).

## Exported helpers (signatures)

- `countWords(root: Element): WordCount` with `WordCount = { faces: { id: string; words: string[] }[]; outside: string[]; logLines: { text: string; words: string[] }[]; total: number }`.
- `checkAtRest(root: Element, options?: { flavors?: readonly string[] }): string[]`.
- `WORD_BUDGETS = { face: 8, screen: 100, outsideFaces: 40, logLine: 8, introScreen: 60 }`, and `wordsIn(text: string): string[]`.
- `checkIntro(content: IntroContent, renderFace?: (name: string) => ReactNode): string[]` (from `components/draft/checkIntro`).
- `useFirstMatchIntro(game: GameModeId): { open: boolean; show: () => void; close: () => void }` (flag `hd.intro.<game>` in `localStorage`).
- `placePanel(at: Point, size: Size, viewport: Size, avoid: readonly Box[], gap = 8): Point`.
- `glossarySlug(term: string): string` and `glossaryHref(game: GameModeId, term: string): string`.
- Also: `useInspector(): { target; bind(card): FaceHandlers; close() }`, `useRefusal(): { reason; submit(send); dismiss() }`, `appendedCount(prev, next): number`, `introParts(text)`, `findTerm(terms, term)`, `LOG_ICONS`, `LONG_PRESS_MS = 500`, `REFUSED_WITHOUT_REASON = 'Refused'`.

## The counter's rule and fixture table

A word is a whitespace-separated token with a letter (`/\p{L}/u`). Text is tokenized per run of adjacent text nodes in one element (so React's `{name}'s turn`, two text nodes, is 2 words), and every element boundary splits tokens. A face is the nearest `data-card` ancestor, a log line the nearest `data-log-line` ancestor, whichever is nearer.

| Fixture | Expected count | Play-note line |
|---|---|---|
| Blast Door, "Blast Door / B 4/4" | 3 | `scp.play.md:97` |
| Enhanced Interrogation, "Enhanced Interrogation / ⌑2" | 2 | `scp.play.md:98` |
| SCP-0863 Anomalous Specimen, "SCP-0863 Anomalous Specimen / 4/2" | 3 | `scp.play.md:96` |
| Lapras, "130 HP Lapras Icy Wind 30 Splash Arch 100 W: Lightning RC: 2" | 9 (the note's 13 counted numbers); over budget | `pokemon.play.md:204-205` |
| Professor's Research, "SUPPORTER Professor's Research Discard your hand and draw 7 cards." | 9 (note: 10); over budget | `pokemon.play.md:206-207` |
| Wartortle, "100 HP Wartortle" | 2 (note: 3) | `pokemon.play.md:208` |
| An Energy, "Water" | 1 | `pokemon.play.md:209` |

All seven pass; together `checkAtRest` reports exactly the two 9-word faces. The other cases: each of the ten exclusions (`hidden`, `aria-hidden="true"`, `role="tooltip"`, `data-inspector`, `script`, `style`, `template`, `noscript`, inline `display: none`, inline `visibility: hidden`) counts 0; a face of 8 passes and 9 fails; a screen of 100 passes and 101 fails (13 faces of 7 plus 9 or 10 outside, so only the screen budget is crossed); 41 words outside faces fail; a 9-word log line fails; flavor in a `title` attribute, in text, in hidden text, split across two elements and inside a `template` each fail.

## Design calls (mine, on the evidence named)

- **Log lines are outside the screen's 100 and 40.** Each line is held to 8 words, and the lines are reported in `logLines`. PLAN §3.3 item 2 makes the log of both seats visible by default, and at the play notes' rate (Finance's feed: 81 words in 16 lines, `finance.play.md:167`) the log alone would fill the 40 words outside card faces. Counting it would fail every board that follows §3.3. It is one line in `countWords` to change if the coordinator wants the stricter reading.
- **An own-seat entry flushes the replay.** When the viewer's own entry arrives, it and everything before it show at once. Order is kept, and a player who acts mid-replay is not made to wait. A line of neither seat (`player` empty) takes no step of its own and shows when the replay reaches it.
- **New log entries are found by overlap, not by length.** SRV-2 keeps the last 50 entries, so the list slides. `appendedCount` takes the longest tail of the old list that starts the new one. Tested: a slid window of 50 replays only its one new entry.
- **The kit owns Rematch's pending and error state.** `onRematch` returns a promise, so the ten boards do not each repeat PKM-1's `rematchPending` and `rematchError` props.
- **`placePanel` keeps `gap` (8 px) from each primary button**, prefers the four anchored corners in order (below-right, below-left, above-right, above-left), then the nearest shifted place. Its candidate set is complete for axis-aligned boxes, and a test checks it against a 4-px grid search on 200 seeded layouts (the result is free whenever the grid finds a free place; 100+ of the 200 have room).
- **`checkIntro` counts the whole rendered screen**, the heading, the text, the faces and the kit's two buttons (60 at most), because §3.4 budgets the screen. A screen of heading 1 + text 57 + Back and Close passes at 60, and text 58 fails at 61.
- **Every unmarked occurrence of a listed glossary term fails `checkIntro`**, its plural included ("Piles" for "Pile").

## How vitest's cache directory is set

`frontend/node_modules` is a symlink to hd-bots' packages, not committed (`git status` stays clean). A config in the scratch folder imports the client's own config and moves Vite's cache:

```ts
// <scratch>/vitest.fe1.config.ts
import base from '<worktree>/frontend/vitest.config.ts';
export default { ...base, root: '<worktree>/frontend', cacheDir: '<scratch>/vite-cache' };
```

Run from `frontend/`: `npx vitest run --config <scratch>/vitest.fe1.config.ts <files>`. The build used the same pattern with `vite.config.ts` (`<scratch>/vite.fe1.config.ts`): `npm run build -- --config <scratch>/vite.fe1.config.ts --outDir <scratch>/dist --emptyOutDir`, which runs `tsc && vite build --config … --outDir …`. The listing of `hd-bots/frontend/node_modules/.vite` was identical before and after the build.

## Proofs

1. **Every component test and the counter test pass.**
   `cd frontend && npx vitest run --config <scratch>/vitest.fe1.config.ts src/components/draft src/test`
   ```
    ✓ src/test/wordsAtRest.test.ts (33 tests) 25ms
    ✓ src/components/draft/KeywordTip.test.tsx (11 tests) 38ms
    ✓ src/components/draft/ActionLog.test.tsx (11 tests) 76ms
    ✓ src/components/draft/RefusalNote.test.tsx (10 tests) 55ms
    ✓ src/components/draft/EndScreen.test.tsx (9 tests) 74ms
    ✓ src/components/draft/Inspector.test.tsx (13 tests) 73ms
    ✓ src/components/draft/TurnBanner.test.tsx (5 tests) 29ms
    ✓ src/components/draft/IntroScreens.test.tsx (14 tests) 121ms
    Test Files  8 passed (8)
         Tests  106 passed (106)
   ```
2. **The counter matches the rule.** `npx vitest run --config <scratch>/vitest.fe1.config.ts --reporter=verbose src/test/wordsAtRest.test.ts` lists each fixture passing: `blast-door: 3`, `enhanced-interrogation: 2`, `scp-0863: 3`, `lapras: 9`, `professors-research: 9`, `wartortle: 2`, `water-energy: 1`, `fails the two 9-word faces and passes the rest`, and the exclusion, budget and flavor cases (33 tests, all ✓). The table above lists each fixture.
3. **Types and build.** `cd frontend && npx tsc --noEmit` exits 0 (it also checks the `@ts-expect-error` on a three-screen tuple: without the directive, tsc reported `Type '[IntroScreen, IntroScreen, IntroScreen]' is not assignable to type 'readonly [IntroScreen, IntroScreen]'`). `npm run build -- --config <scratch>/vite.fe1.config.ts --outDir <scratch>/dist --emptyOutDir` exits 0, ending `✓ built in 2.19s`.
4. **The whole client suite, once at the end.** `npx vitest run --config <scratch>/vitest.fe1.config.ts` exits 0:
   ```
    Test Files  57 passed (57)
         Tests  473 passed (473)
   ```
5. **Python untouched.** `git diff --name-only 8ced7db7964ceaa91b3ebd8fab49cd0511576ecd..HEAD | grep -v '^frontend/'` prints only `docs/draft-door/wave-2/reports/FE-1.md`. No file under `src/`, `tests/` or `scripts/` changed, so the Python suite and `suite_diff` were not run (the run's rule: a client-only unit runs it only if it changed one of those).

## Tests deleted, outcomes changed

None. No existing test changed outcome: the whole client suite passes, and no Python file changed.

## Not done

Nothing the brief asked is left undone. No check above the brief's was run: `/deslop` and the `no-comments` review need a subagent, and this run allows none.

## Breaks and notes for other units

- **SRV-2 and every log unit (SCP-4, CATS-5, PKM-6, FIN-8, DEP-9, MTG-7, HS-10, YGO-12, MC-13):** `ActionLog` draws a line as icon, `text`, then `amount`. A line whose text already holds its number and also sets `amount` shows the number twice ("Bot drew 1 1"). Put the number in one place: the text or `amount`.
- **Board units that adopt the kit:** mount `ActionLog` with the first state's entries. Mounted with `[]` before the state loads, it would replay the whole first log as new.
- **FE-3 and any test of storage:** under Node 25 with happy-dom 15, `window.localStorage` is Node's own object with no methods (Node warns "`--localstorage-file` was provided without a valid path"), so `getItem` throws a TypeError. Tests that need storage install a shim, as `discoveryStore.test.ts` does and `IntroScreens.test.tsx` now does.
- **PLAY-1 and the per-game corpus tests:** happy-dom 15's `document.createTreeWalker(root, NodeFilter.SHOW_TEXT)` yielded no text nodes here, so `wordsAtRest.ts` walks `childNodes` itself. A DOM walker written for the corpus should do the same.
