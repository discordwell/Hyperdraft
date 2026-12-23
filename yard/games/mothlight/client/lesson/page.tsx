// The lesson on the game's own pages (waters.ts has its positions, the shell's lesson/ leads through them and has the box
// its words stand in). It comes by itself once, between the story and the lanterns, to a player who has never played on
// this device; Settings has it for everybody else. Between one water and the next it is dark but for the flame in Pip's
// lantern. A move that went wrong puts that out, and it is struck again over the same water: there is nothing to press.

import type { ComponentType, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { sayTouch } from "../../../../packages/shell/src/audio/touch.ts";
import type { GameShape, ViewProps, Views } from "../../../../packages/shell/src/game.ts";
import { lessonLeft, playLesson } from "../../../../packages/shell/src/lesson/play.ts";
import { readGuide } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import type { Shape } from "../engine.tsx";
import { paceOf } from "../pace.ts";
import { windowIn } from "../phone/edges.ts";
import { Shore, unitOf } from "../shore.tsx";
import { darkOver, lessonStyle } from "../skin/lesson.ts";
import { lampOn } from "../water.ts";

type Props = ViewProps<Shape>;

/** How long what a wrong move came to is seen before the lantern goes out over it, in ms; a press on the water does not wait for that. */
const STANDS_MS = 1200;

/**
 * Whether the lesson comes to this run by itself: its lanterns are not chosen, no run was played on this device before it,
 * and the guide that stood in the first fight until 2026-12-23 was never met. A page that is driven (`?hooks=1`) goes on.
 */
export function isDue(store: Store<GameShape>): boolean {
  const obs = store.obs() as Props["model"]["obs"];
  return store.sessionMode() === "run" && obs?.screen.view === "reward" && obs.run.map === undefined && store.past.last.length === 0
    && readGuide(store.deviceStore(), store.game.ns) === null && !lessonLeft(store) && !("__yard" in globalThis);
}

/** The page where the lanterns will be, while the story is told over it: the first water comes in their place. */
function Before(_: Props): ReactNode {
  const store = useStore(), { shell } = useSnap();
  useLayoutEffect(() => { if (!shell.intro) playLesson(store); }, [shell.intro, store]);
  return null;
}

/** What stands on a water beside the fight itself: how the words look, and the dark. */
function Led({ box, model }: Props): ReactNode {
  const store = useStore(), said = store.lesson(), pace = paceOf(model), mark = useRef<HTMLSpanElement>(null);
  const now = useRef({ box, pace });
  now.current = { box, pace };
  const leave = useRef((how: "out" | "carried", then: () => void, haste = 1): void => {
    const home = mark.current?.closest<HTMLElement>('[data-region="app"]'), { box, pace } = now.current, at = windowIn(box);
    if (home == null) return then();
    // Where the lantern is on the page the run or the lesson shows now.
    const lamp = () => { const view = (store.obs() as Props["model"]["obs"])?.screen.view, p = lampOn(box, view === undefined ? "title" : view === "encounter" ? "fight" : "reward"); return { x: p.x - at.x, y: p.y - at.y }; };
    const sounds = (id: string): void => sayTouch("back", { kind: "control", id });
    if (how === "out") sounds("lesson-out");
    darkOver(home, at, lamp(), how, { pace, haste }, () => (then(), lamp()), () => sounds("lesson-lit"));
  });
  useEffect(() => {
    const again = said?.good === false ? said.buttons.find((b) => b.word === "Again") : undefined, home = mark.current?.closest<HTMLElement>('[data-region="app"]');
    if (again === undefined) return;
    const goes = (): void => (stop(), leave.current("out", () => { if (store.lesson() === said) again.go(); }));
    const pressed = (e: Event): void => { if (!(e.target instanceof Element) || e.target.closest("button") === null) goes(); };
    const timer = window.setTimeout(goes, STANDS_MS * Math.max(0.6, now.current.pace || 1));
    const stop = (): void => (window.clearTimeout(timer), home?.removeEventListener("pointerdown", pressed));
    home?.addEventListener("pointerdown", pressed);
    return stop;
  }, [said, store]);
  // The shell's own buttons, with the dark before what they do.
  useEffect(() => {
    const home = mark.current?.closest<HTMLElement>('[data-region="app"]');
    const pressed = (e: Event): void => {
      const by = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-region="lesson"] [data-control]')?.dataset["control"] : undefined;
      const does = store.lesson()?.buttons.find((b) => `lesson-${b.word.toLowerCase()}` === by);
      if (does === undefined) return;
      e.stopPropagation();
      leave.current("carried", () => { if (store.lesson() !== null) does.go(); }, does.is === "skip" ? 0.6 : 1);
    };
    home?.addEventListener("click", pressed, true);
    return () => home?.removeEventListener("click", pressed, true);
  }, [store]);
  return (
    <span ref={mark} data-still-lesson={pace === 0 ? "" : undefined}>
      <style>{`${lessonStyle}\n[data-region="lesson"] { --u: ${unitOf(box)}px; }${said !== null && said.at + 1 < said.of ? '\n[data-region="lantern"] :is([data-on="win"], [data-on="other"]) { display: none; }' : ""}`}</style>
    </span>
  );
}

const onFight = (Fight: ComponentType<Props>) => (props: Props): ReactNode => {
  useSnap();
  return <><Fight {...props} />{useStore().lesson() !== null && <Led {...props} />}</>;
};

/** A water that is won has only the sea after it: nothing is offered there. */
const onReward = (Reward: ComponentType<Props>) => (props: Props): ReactNode => {
  useSnap();
  const store = useStore();
  const said = store.lesson();
  // What the lantern keeps for the next fight is the last water's matter.
  if (said !== null) return <><Shore box={props.box} model={props.model} region="water" open {...(said.at + 1 < said.of ? { left: null } : {})} /><Led {...props} /></>;
  return isDue(store) ? <Before {...props} /> : <Reward {...props} />;
};

/** The game's pages with the lesson in them. */
export const withLesson = (v: Views<Shape>): Views<Shape> => ({ ...v, fight: onFight(v.fight), reward: onReward(v.reward) });
