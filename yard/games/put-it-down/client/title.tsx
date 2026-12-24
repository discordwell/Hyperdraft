// The first page: one stands before the piano. Its maker's name in gold on the black board is the game's, and the keys under it are what
// can be done (front.tsx): the shell's title page (packages/shell/src/app/Title.tsx) in this game's own frame.

import { type ReactNode, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { GoesOn } from "../../../packages/shell/src/app/GoesOn.tsx";
import { goingOn } from "../../../packages/shell/src/app/going-on.ts";
import { RecordNotice, difficultyLine } from "../../../packages/shell/src/app/NewRun.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { SETTINGS_DRAWER, type Store } from "../../../packages/shell/src/app/store.ts";
import type { Difficulty, GameShape } from "../../../packages/shell/src/game.ts";
import { hasPlayed, lessonKey, lessonLeft, playLesson } from "../../../packages/shell/src/lesson/play.ts";
import { DIFFICULTIES, DIFFICULTY_NAME } from "../../../packages/shell/src/session/past.ts";
import { GivesUp, LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { Front, type Item, press } from "./front.tsx";
import type { Props } from "./parts.tsx";
import { INK } from "./skin.tsx";

/**
 * As a run begins the look goes up the front of the house: the street and the piano's front sink out of the page, and the house of the map comes
 * down from above it. By the names the shell gives a page that turns (packages/shell/src/app/turn.ts), four times as long as it gives a plain one;
 * with the motion setting off there is no turn at all.
 */
const UP = `
@keyframes pid-sinks { to { transform: translateY(100%) } }
@keyframes pid-from-above { from { translate: 0 -100% } to { translate: 0 0 } }
html[data-turn-from="title"][data-turn-to="run"]::view-transition-old(root) { animation: pid-sinks calc(4.2 * var(--turn-ms)) cubic-bezier(.45, 0, .15, 1) both; mix-blend-mode: normal; }
html[data-turn-from="title"][data-turn-to="run"] [data-region="app"] { animation: pid-from-above calc(4.2 * var(--turn-ms)) cubic-bezier(.45, 0, .15, 1) both; }
`;
if (typeof document !== "undefined" && document.getElementById("pid-turns") === null) document.head.append(Object.assign(document.createElement("style"), { id: "pid-turns", textContent: UP }));

/** Does it once what was drawn last is on the glass: a frame draws it, and what is asked for in that frame comes after. */
export function onceSeen(go: () => void): void {
  if (typeof requestAnimationFrame === "undefined" || document.visibilityState === "hidden") return go();
  requestAnimationFrame(() => setTimeout(go));
}

/** The owner, 12-24: the tutorial does not open by itself. The shell still lays it over a browser's first fight unless it was left once: whoever starts a run without it has left it. */
function leavesLesson(store: Store<GameShape>): void {
  try {
    if (!lessonLeft(store)) store.deviceStore()?.setItem(lessonKey(store.game.ns), "passed");
  } catch {
    // A browser that keeps nothing.
  }
}

/**
 * The owner, 12-24: "every game should have a "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click on". One press
 * starts; there is no page with a second START behind it. Only where a run is saved do REGULAR and HARD ask for a second press, in their own
 * place, and the board says what it gives up. TUTORIAL is the lit key for whoever has never played.
 */
export function TitlePage({ box: { size } }: Props) {
  const store = useStore();
  const { shell } = useSnap();
  const [asks, ask] = useState<Difficulty | null>(null), [goesBy, goBy] = useState<string | null>(null);
  const { words } = store.game, phone = useForm() === "phone";
  const going = goingOn(shell.save), goes = going?.first === true, wide = phone ? 1 : 2, fresh = !hasPlayed(store) && !lessonLeft(store);
  /** What starts is written larger than what is beside it. */
  const large = (says: ReactNode): ReactNode => <span style={phone ? undefined : { fontSize: 25 }}>{says}</span>;
  /**
   * The page after this one is worked out and drawn before anything of it is seen, for a tenth of a second on a quick machine and a whole one on a
   * phone, and this one stands still meanwhile: the browser holds it. So the key that was pressed stays down with its lamp lit, and only when that is
   * on the glass does the run begin.
   */
  const leaves = (by: string, go: () => void): void => {
    if (goesBy !== null) return;
    goBy(by);
    onceSeen(() => (go(), setTimeout(() => goBy(null), 1500)));
  };
  const onward: readonly Item[] = going === null ? [] : [press({ control: "continue", span: goes ? (phone ? 2 : 3) : wide, tip: going.words, says: large(<>{going.label}<GoesOn going={going} style={{ display: "block", fontSize: "0.72em", textTransform: "none" }} /></>), go: () => leaves("continue", () => store.send({ kind: "continue" })), down: goesBy === "continue", first: goes && asks === null, moveOn: "continue" })];
  const start = (v: Difficulty): Item => press({
    control: `new-${v}`, span: wide, tip: { title: DIFFICULTY_NAME[v], line: `Start a new run. ${difficultyLine(words, v)}` }, says: large(asks === v ? "Press again" : DIFFICULTY_NAME[v]),
    first: asks === null ? !goes && !fresh && v === store.lastDifficulty : asks === v, down: goesBy === `new-${v}`, moveOn: "start",
    go(e) {
      if (asks !== v && store.givesUp() !== null) return ask(v);
      // The second half of a double click is no answer.
      if (asks === v && e.detail > 1) return;
      leaves(`new-${v}`, () => {
        leavesLesson(store);
        store.send({ kind: "newRun", difficulty: v, variant: shell.variant });
      });
    },
  });
  const items: readonly Item[] = [
    ...(goes ? onward : []),
    ...DIFFICULTIES.map(start),
    press({ control: "lesson", span: wide, tip: { title: "Tutorial", line: "How it is played, one thing at a time, with your own hands. Stop whenever you like." }, says: large("Tutorial"), go: () => leaves("lesson", () => playLesson(store)), down: goesBy === "lesson", first: !goes && fresh }),
    ...(goes ? [] : onward),
    press({ control: "settings", tip: SETTINGS_TIP, says: "Settings", go: () => store.send({ kind: "drawer", open: SETTINGS_DRAWER }) }),
    press({ control: "rules", tip: RULES_TIP, says: "Rules", go: () => openWiki() }),
  ];
  return (
    <div data-region="title" style={{ position: "absolute", inset: 0, overflow: "clip", background: INK.lacquer }}>
      <Front size={size} picture="bg/title" title={words.title} says={asks === null ? <>{words.hook}<RecordNotice style={{ margin: phone ? "8px auto 0" : "4px auto 0", maxWidth: "none", fontSize: phone ? 13 : 16, color: INK.bone }} /></> : <GivesUp />} items={items} beside />
      <div data-region="past" style={{ position: "absolute", ...(phone ? { right: 10, top: 8 } : { left: 24, top: 20 }), color: INK.ivory }}>{store.past.last.length > 0 && <><StreakLine /><LastRuns /></>}{shell.save.kind === "stale" && <SaveRefused save={shell.save} />}</div>
    </div>
  );
}
