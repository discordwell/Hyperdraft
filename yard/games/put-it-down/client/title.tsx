// The first page: one stands before the piano. Its maker's name in gold on the black board is the game's, and the keys under it are what
// can be done (front.tsx): the shell's title page (packages/shell/src/app/Title.tsx) in this game's own frame. And the page after it, how
// hard it is to be: the same piano, other keys (packages/shell/src/app/NewRun.tsx).

import { useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { GoesOn } from "../../../packages/shell/src/app/GoesOn.tsx";
import { goingOn } from "../../../packages/shell/src/app/going-on.ts";
import { RecordNotice, Tunings, difficultyLine } from "../../../packages/shell/src/app/NewRun.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import type { Difficulty } from "../../../packages/shell/src/game.ts";
import { LESSON_LABEL, LESSON_TIP, playLesson } from "../../../packages/shell/src/lesson/play.ts";
import { DealOffer, DealWall } from "../../../packages/shell/src/ui/Deals.tsx";
import { GivesUp, LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { Front, type Item, press } from "./front.tsx";
import type { Props } from "./parts.tsx";
import { INK } from "./skin.tsx";

/**
 * After START the look goes up the front of the house: the street and the piano's front sink out of the page, and the house of the map comes down
 * from above it. By the names the shell gives a page that turns (packages/shell/src/app/turn.ts), four times as long as it gives a plain one; with
 * the motion setting off there is no turn at all.
 */
const UP = `
@keyframes pid-sinks { to { transform: translateY(100%) } }
@keyframes pid-from-above { from { translate: 0 -100% } to { translate: 0 0 } }
html[data-turn-from="newRun"][data-turn-to="run"]::view-transition-old(root) { animation: pid-sinks calc(4.2 * var(--turn-ms)) cubic-bezier(.45, 0, .15, 1) both; mix-blend-mode: normal; }
html[data-turn-from="newRun"][data-turn-to="run"] [data-region="app"] { animation: pid-from-above calc(4.2 * var(--turn-ms)) cubic-bezier(.45, 0, .15, 1) both; }
`;
if (typeof document !== "undefined" && document.getElementById("pid-turns") === null) document.head.append(Object.assign(document.createElement("style"), { id: "pid-turns", textContent: UP }));

export function TitlePage({ box: { size } }: Props) {
  const store = useStore();
  const snap = useSnap();
  const { words } = store.game, phone = useForm() === "phone";
  const { save } = snap.shell;
  const going = goingOn(save);
  const onward: Item | null = going === null ? null : press({ control: "continue", tip: going.words, says: <>{going.label}<GoesOn going={going} /></>, go: () => store.send({ kind: "continue" }), first: going.first, moveOn: "continue" });
  const items: readonly Item[] = [
    ...(onward !== null && going?.first === true ? [onward] : []),
    press({ control: "new-run", tip: { title: "New run", line: "Choose how hard, then start a run from the beginning." }, says: "NEW RUN", go: () => store.send({ kind: "newRunPage" }), first: going?.first !== true, moveOn: "new-run" }),
    ...(onward !== null && going?.first === false ? [onward] : []),
    ...(store.game.lesson === undefined ? [] : [press({ control: "lesson", tip: LESSON_TIP, says: LESSON_LABEL, go: () => playLesson(store) })]),
    press({ control: "settings", tip: SETTINGS_TIP, says: "SETTINGS", go: () => store.send({ kind: "drawer", open: SETTINGS_DRAWER }) }),
    press({ control: "rules", tip: RULES_TIP, says: "RULES", go: () => openWiki() }),
  ];
  return (
    <div data-region="title" style={{ position: "absolute", inset: 0, overflow: "clip", background: INK.lacquer }}>
      <Front size={size} picture="bg/title" title={words.title} says={words.hook} items={items} sinks={phone ? 46 : 0} />
      <div data-region="past" style={{ position: "absolute", left: phone ? 10 : 24, top: phone ? 8 : 20, color: INK.ivory }}>{store.past.last.length > 0 && <><StreakLine /><LastRuns /></>}{save.kind === "stale" && <SaveRefused save={save} />}</div>
    </div>
  );
}

const HOW: readonly { readonly v: Difficulty; readonly says: string; readonly title: string }[] = [{ v: "regular", says: "REGULAR", title: "Regular" }, { v: "hard", says: "HARD", title: "Hard" }];

export function NewRunPage({ box: { size }, send }: Props) {
  const store = useStore();
  const { shell } = useSnap();
  const { words } = store.game;
  const [difficulty, setDifficulty] = useState<Difficulty>(store.lastDifficulty);
  const [variant, setVariant] = useState<string | null>(shell.variant);
  const hard = difficulty === "hard";
  const laid = hard && (store.dealsNow()?.offered.length ?? 0) > 0;
  const items: readonly Item[] = [
    press({ control: "back", tip: { title: "Back", line: "Return to the title." }, says: "BACK", go: () => store.send({ kind: "title" }) }),
    ...HOW.map(({ v, says, title }) => press({ control: v, setting: `difficulty-${v}`, tip: { title, line: difficultyLine(words, v) }, says, go: () => setDifficulty(v), picked: difficulty === v })),
    ...(laid ? [] : [press({ control: "start", tip: { title: "Start", line: `Begin the run on ${hard ? "Hard" : "Regular"}.` }, says: "START", go: () => store.send({ kind: "newRun", difficulty, variant }), first: true, moveOn: "start" })]),
  ];
  return (
    <div data-region="new-run" style={{ position: "absolute", inset: 0, overflow: "clip", background: INK.lacquer, color: INK.ivory }}>
      <Front size={size} picture="bg/start" title={words.title} says={<>{difficultyLine(words, difficulty)}<StreakLine difficulty={difficulty} /><GivesUp /><RecordNotice style={{ margin: "4px auto 0", fontSize: 16, color: INK.bone }} /></>} items={items}>
        <Tunings variant={variant} onPick={setVariant} />
        {laid && <DealOffer send={send} style={{ alignSelf: "stretch", minHeight: 280 }} />}
        <DealWall shown={hard} />
      </Front>
    </div>
  );
}
