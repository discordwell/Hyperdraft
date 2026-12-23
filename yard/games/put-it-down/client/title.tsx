// The first page: one stands before the piano. Its maker's name in gold on the black board is the game's, and the keys under it are what
// can be done (front.tsx): the shell's title page (packages/shell/src/app/Title.tsx) in this game's own frame. And the page after it, how
// hard it is to be: the same piano, other keys (packages/shell/src/app/NewRun.tsx).

import { useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { GoesOn } from "../../../packages/shell/src/app/GoesOn.tsx";
import { goingOn } from "../../../packages/shell/src/app/going-on.ts";
import { RecordNotice, Tunings, difficultyLine } from "../../../packages/shell/src/app/NewRun.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import type { Difficulty } from "../../../packages/shell/src/game.ts";
import { LESSON_LABEL, LESSON_TIP, playLesson } from "../../../packages/shell/src/lesson/play.ts";
import { DealOffer, DealWall } from "../../../packages/shell/src/ui/Deals.tsx";
import { GivesUp, LastRuns, StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { Front, type Item } from "./front.tsx";
import type { Props } from "./parts.tsx";
import { INK } from "./skin.tsx";

export function TitlePage({ box: { size } }: Props) {
  const store = useStore();
  const snap = useSnap();
  const { words } = store.game;
  const { save } = snap.shell;
  const going = goingOn(save);
  const onward: Item | null = going === null ? null : { control: "continue", tip: going.words, says: <>{going.label}<GoesOn going={going} /></>, go: () => store.send({ kind: "continue" }), first: going.first, moveOn: "continue" };
  const items: readonly Item[] = [
    ...(onward?.first === true ? [onward] : []),
    { control: "new-run", tip: { title: "New run", line: "Choose how hard, then start a run from the beginning." }, says: "NEW RUN", go: () => store.send({ kind: "newRunPage" }), first: onward?.first !== true, moveOn: "new-run" },
    ...(onward?.first === false ? [onward] : []),
    ...(store.game.lesson === undefined ? [] : [{ control: "lesson", tip: LESSON_TIP, says: LESSON_LABEL, go: () => playLesson(store) }]),
    { control: "settings", tip: SETTINGS_TIP, says: "SETTINGS", go: () => store.send({ kind: "drawer", open: SETTINGS_DRAWER }) },
    { control: "rules", tip: RULES_TIP, says: "RULES", go: () => openWiki() },
  ];
  return (
    <div data-region="title" style={{ position: "absolute", inset: 0, overflow: "hidden", background: INK.lacquer }}>
      <Front size={size} picture="bg/title" title={words.title} says={words.hook} items={items} />
      <div data-region="past" style={{ position: "absolute", left: 24, top: 20, color: INK.ivory }}>{store.past.last.length > 0 && <><StreakLine /><LastRuns /></>}{save.kind === "stale" && <SaveRefused save={save} />}</div>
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
    { control: "back", tip: { title: "Back", line: "Return to the title." }, says: "BACK", go: () => store.send({ kind: "title" }) },
    ...HOW.map(({ v, says, title }): Item => ({ control: v, setting: `difficulty-${v}`, tip: { title, line: difficultyLine(words, v) }, says, go: () => setDifficulty(v), picked: difficulty === v })),
    ...(laid ? [] : [{ control: "start", tip: { title: "Start", line: `Begin the run on ${hard ? "Hard" : "Regular"}.` }, says: "START", go: () => store.send({ kind: "newRun", difficulty, variant }), first: true, moveOn: "start" }]),
  ];
  return (
    <div data-region="new-run" style={{ position: "absolute", inset: 0, overflow: "hidden", background: INK.lacquer, color: INK.ivory }}>
      <Front size={size} picture="bg/title" title={words.title} says={<>{difficultyLine(words, difficulty)}<StreakLine difficulty={difficulty} /><GivesUp /><RecordNotice style={{ margin: "4px auto 0", fontSize: 16, color: INK.bone }} /></>} items={items}>
        <Tunings variant={variant} onPick={setVariant} />
        {laid && <DealOffer send={send} style={{ alignSelf: "stretch", minHeight: 280 }} />}
        <DealWall shown={hard} />
      </Front>
    </div>
  );
}
