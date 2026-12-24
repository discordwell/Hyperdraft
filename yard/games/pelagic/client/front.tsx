// What stands on the title beside Maren (title.tsx): the name, its sentence, the run to go on with, and the three starts.
//
// The owner, 2026-12-24, for every game: "general rule instead of the hard/easy start where you have to click new game and
// then difficulty every game should have a "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click
// on". So one press on REGULAR or HARD and the run begins, with no page between. Over a run that waits CONTINUE stands first
// and largest, and the first press on either asks for a second in its own place and says what is given up. TUTORIAL has that
// name, is always there, never opens by itself, and is the one lit for somebody who has never played.
//
// The page is drawn in Node too, before the script (packages/shell/node/early.ts), so nothing here reads the window as it
// renders. A press made there is kept, and is made again once the script stands.

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import type { Difficulty, GameShape } from "../../../packages/shell/src/game.ts";
import { GoesOn } from "../../../packages/shell/src/app/GoesOn.tsx";
import { RecordNotice, difficultyLine } from "../../../packages/shell/src/app/NewRun.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { goingOn } from "../../../packages/shell/src/app/going-on.ts";
import type { Store } from "../../../packages/shell/src/app/store.ts";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { askLesson, hasPlayed, lessonKey, lessonLeft } from "../../../packages/shell/src/lesson/play.ts";
import { givesUpLine } from "../../../packages/shell/src/session/past.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { StreakLine } from "../../../packages/shell/src/ui/Past.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { NAME_BOX } from "../skin/name.ts";
import { p } from "../skin/palette.ts";
import { WAYS } from "./ways.made.ts";

type WayId = keyof typeof WAYS;
export const CONTROL = { regular: "new-regular", hard: "new-hard", tutorial: "lesson" } as const satisfies Readonly<Record<WayId, string>>;
const ORDER = ["regular", "hard", "tutorial"] as const;

/** How soon after the first press on a start a second is no answer to what it asks: a double click gave up a run nobody meant to give up. */
const SOON_MS = 350;

/** The start that was pressed over a run that waits, and when. */
export type Asked = { readonly on: Difficulty; readonly at: number } | null;
/** What a press on a start comes to: the run, or the question before it while a run waits. */
export const answered = (asked: Asked, on: Difficulty, at: number, waits: boolean): Asked | "begins" =>
  !waits ? "begins" : asked?.on !== on ? { on, at } : at - asked.at < SOON_MS ? asked : "begins";

/** The shell lays the lesson over the first hunt of a browser that has not had it, and he pressed a run and no tutorial. */
export function startRun(store: Store<GameShape>, difficulty: Difficulty): void {
  if (!lessonLeft(store)) store.deviceStore()?.setItem(lessonKey(store.game.ns), "skipped");
  store.send({ kind: "newRun", difficulty, variant: store.getSnapshot().shell.variant });
}

const SHADE = `text-shadow: 0 1px 6px ${p.ink};`;
export const DRESS = `
[data-region="title"] { position: absolute; inset: 0; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 16px; text-align: center; }
[data-front="desk"] { padding-top: 112px; }
[data-front="desk"]:has([data-region="gives-up"]) { padding-top: 72px; }
[data-front="phone"] { padding: 8px 10px 0 0; gap: 7px; justify-content: center; }
[data-region="title"] > * { flex: none; }
[data-region="title"] h1 { flex: none; margin: 0; max-width: 100%; aspect-ratio: ${NAME_BOX.w} / ${NAME_BOX.h}; color: transparent; background: var(--name) center / contain no-repeat; }
[data-region="title"] p { margin: 0; text-wrap: balance; ${SHADE} }
[data-front="desk"] [data-words="story"] { max-width: 520px; font-size: var(--fs-lg); }
[data-front="phone"] [data-words="story"] { font-size: 16px; line-height: 1.15; }
[data-region="title"] [data-control="continue"] { min-width: 340px; font-size: 30px; padding-block: 10px; }
[data-front="phone"] [data-control="continue"] { min-width: 300px; min-height: 48px; font-size: 20px; padding-block: 3px; }
[data-region="ways"] { display: grid; grid-template-columns: repeat(3, var(--way)); gap: 0 14px; }
[data-way] { position: relative; display: flex; flex-direction: column; align-items: center; min-width: 0; padding: 0; border: none; background: none; box-shadow: none; color: var(--paper); font-size: 22px; line-height: 1; cursor: pointer; }
[data-front="phone"] [data-way] { font-size: 17px; }
[data-way] > span { position: relative; width: 100%; aspect-ratio: 4 / 3; transform-origin: 50% 70%; transition: scale 170ms cubic-bezier(.3, 1.6, .5, 1); }
[data-way]:is(:hover, :focus-visible, [data-asks]) > span { scale: 1.1; }
[data-way]:not(:focus-visible) { outline: none !important; }
[data-way]:active > span { scale: 1.02; transition-duration: 60ms; }
[data-way] > span > i { position: absolute; inset: 0; background: center / 100% 100% no-repeat; }
[data-way] > b { box-sizing: border-box; margin-top: 2px; padding: 6px 12px 5px; border: 2.5px solid transparent; border-radius: 999px; font-weight: inherit; white-space: nowrap; ${SHADE} }
[data-way]:is(:hover, :focus-visible) > b { border-color: currentColor; }
[data-way]:is([data-lit], [data-asks], [data-kept-press]) > span::before { content: ""; position: absolute; inset: -14%; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--hot) 82%, transparent) 30%, color-mix(in srgb, var(--hot) 34%, transparent) 66%, transparent); }
[data-way]:is([data-lit], [data-asks], [data-kept-press]) > b, [data-region="title"] [data-control="continue"] { background: var(--hot); color: var(--on-hot); border-color: var(--hot); text-shadow: none; }
/* A press made before the script is the one that is lit, and breathes until its run comes. */
[data-region="ways"]:has([data-kept-press]) [data-lit]:not([data-kept-press]) > b { background: none; color: inherit; border-color: transparent; ${SHADE} }
[data-region="ways"]:has([data-kept-press]) [data-lit]:not([data-kept-press]) > span::before { content: none; }
[data-front][data-moves] [data-kept-press] > span::before { animation: pg-way-waits 700ms ease-in-out infinite alternate; }
@keyframes pg-way-waits { to { opacity: .35; scale: .9; } }
[data-region="gives-up"] { flex: none; display: grid; place-items: center; max-width: 520px; height: 2.5em; line-height: 1.25; font-size: 18px; }
[data-front="phone"] [data-region="gives-up"] { max-width: 100%; height: auto; min-height: 1.25em; font-size: 15px; }
[data-region="beside"] { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
[data-region="beside"] button { background: color-mix(in srgb, var(--ink) 86%, transparent); }
[data-front="phone"] [data-region="beside"] { flex-wrap: nowrap; gap: 8px; }
[data-front="phone"] [data-region="beside"] button { min-height: 44px; padding-inline: 8px; font-size: 15px; white-space: nowrap; }
[data-front="phone"] header { align-self: stretch; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
[data-region="runs-told"] { margin: 0; display: grid; grid-template-columns: auto auto; gap: 2px 12px; font-size: 18px; line-height: 1.3; text-align: left; ${SHADE} }
[data-region="runs-told"] dt { grid-column: 1 / -1; text-align: center; font-size: 16px; opacity: .85; }
[data-region="runs-told"] dd { margin: 0; display: contents; }
[data-region="runs-told"] b { text-align: right; font-variant-numeric: tabular-nums; }
[data-front="phone"] [data-region="runs-told"] { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 7px; font-size: 15px; line-height: 1.2; white-space: nowrap; }
[data-front="phone"] [data-region="runs-told"] dt { font-size: 15px; }
[data-region="record-notice"] { max-width: 460px; }
/* Before the script a press on any of them is kept and made as it comes: none of them is dim. */
[data-early] [data-front] button { opacity: 1; cursor: pointer; }
/* It is in RULES, where one who looks for it finds it. On the title nobody knew what it was (a stranger, 2026-12-23). */
[data-region="page-rules"] :is([data-control="plan"], [data-control="story"]) { display: none; }
@keyframes pg-way-blinks { 0%, 95.8% { opacity: 0; } 96.4%, 98.8% { opacity: 1; } 99.4%, 100% { opacity: 0; } }
@keyframes pg-way-hangs { from { translate: -2% 1%; } to { translate: 2% -2%; } }
@keyframes pg-way-swims { 0% { translate: 0; opacity: 1; } 38% { translate: 42% -5%; opacity: 1; } 48% { translate: 56% -4%; opacity: 0; } 49% { translate: -56% 5%; opacity: 0; } 60% { translate: -42% 4%; opacity: 1; } 100% { translate: 0; opacity: 1; } }
[data-way] > span > [data-layer="lids"] { opacity: 0; }
[data-front][data-moves] [data-layer="lids"] { animation: pg-way-blinks 5200ms linear infinite; }
[data-front][data-moves] [data-way="hard"] [data-layer="lids"] { animation-duration: 6700ms; animation-delay: -2100ms; }
[data-front][data-moves] [data-layer="pupils"] { transition: transform 130ms ease-out; }
[data-front][data-moves] [data-layer="swims"] { animation: pg-way-hangs 1500ms ease-in-out infinite alternate; }
[data-front][data-moves] [data-way]:is(:hover, :focus-visible) [data-layer="swims"] { animation: pg-way-swims 1500ms ease-in-out infinite; }
`;

/** The eyes of the two holes go after the pointer: moved, never painted. */
function useEyes(on: boolean) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!on) return;
    let frame = 0;
    const moved = (e: globalThis.PointerEvent): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        for (const eyes of box.current?.querySelectorAll<HTMLElement>('[data-layer="pupils"]') ?? []) {
          const r = eyes.parentElement!.getBoundingClientRect(), dx = e.clientX - (r.x + r.width / 2), dy = e.clientY - (r.y + r.height * 0.45), d = Math.hypot(dx, dy) || 1, far = Math.min(1, d / r.width) * 3.2;
          eyes.style.transform = `translate(${((dx / d) * far).toFixed(1)}%,${((dy / d) * far).toFixed(1)}%)`;
        }
      });
    };
    window.addEventListener("pointermove", moved, { passive: true });
    return () => (cancelAnimationFrame(frame), window.removeEventListener("pointermove", moved));
  }, [on]);
  return box;
}

const LAYERS = ["back", "pupils", "lids", "swims", "front"] as const;
/** A drawing in the element's own style, where the page before the script keeps each once however many titles show it. */
const Picture = ({ id }: { readonly id: WayId }) => (
  <span aria-hidden="true">
    {LAYERS.flatMap((l) => {
      const src = WAYS[id][l];
      return src === undefined ? [] : [<i key={l} data-layer={l} style={{ backgroundImage: `url("${src}")` }} />];
    })}
  </span>
);

const NAMES: Readonly<Record<WayId, { readonly label: string; readonly title: string }>> = {
  regular: { label: "REGULAR", title: "Regular" }, hard: { label: "HARD", title: "Hard" }, tutorial: { label: "TUTORIAL", title: "Tutorial" },
};

/** How wide the name and one start's picture are: on a phone what the words' part of it leaves beside the small buttons, and under the name and over a finger's line of words. */
function wide(phone: boolean, size: { readonly w: number; readonly h: number }, waits: boolean): { readonly name: number; readonly way: number } {
  if (!phone) return { name: 520, way: Math.round(Math.min(184, size.w * 0.108)) };
  const across = size.w * 0.59 - 10, high = ((size.h - (waits ? 236 : 184)) * 4) / 3;
  return { name: Math.round(Math.max(120, Math.min(204, across - 286))), way: Math.round(Math.max(72, Math.min(152, high, (across - 28) / 3))) };
}

export function Front(props: { readonly phone: boolean; readonly size: { readonly w: number; readonly h: number }; readonly browser: boolean }) {
  const { phone, browser } = props;
  const store = useStore();
  const { shell } = useSnap();
  const { words } = store.game;
  const going = goingOn(shell.save);
  const waits = going?.first === true;
  const { name: nameWide, way } = wide(phone, props.size, waits);
  const box = useEyes(levelOf(shell.settings.motion) !== "off");

  /** Till it is pressed again or left. */
  const [asks, setAsks] = useState<Asked>(null);
  useEffect(() => {
    if (asks === null) return;
    const keeps = (e: KeyboardEvent): void => void (e.key === "Escape" && (e.preventDefault(), setAsks(null)));
    window.addEventListener("keydown", keeps);
    return () => window.removeEventListener("keydown", keeps);
  }, [asks]);
  const givesUp = store.givesUp();

  const press = (difficulty: Difficulty, at: number): void => {
    const now = answered(asks, difficulty, at, givesUp !== null);
    if (now === "begins") startRun(store, difficulty);
    else setAsks(now);
  };

  /** The one he most likely wants. How hard he plays the page before the script cannot tell, but where it stands for a run already asked for (`newRun`; packages/shell/src/app/newest.ts). */
  const likely: WayId | null = !browser && shell.screen === "newRun" ? store.lastDifficulty : !hasPlayed(store) && !lessonLeft(store) ? "tutorial" : browser ? store.lastDifficulty : null;
  const lit = waits || asks !== null ? null : likely;
  const says = (id: WayId): string => (id === "tutorial" ? "Shows how to play, one move at a time. Leave it whenever you like." : difficultyLine(words, id));

  const beside = (
    <div data-region="beside">
      {going?.first === false && (
        <TipButton words={going.words} data-control="continue" data-move-on="continue" onClick={() => store.send({ kind: "continue" })}>
          {going.label}
        </TipButton>
      )}
      {store.story && !(phone && going?.first === false) && (
        <TipButton words={{ title: "The story", line: "Shows how it begins." }} data-control="story" onClick={() => (store.send({ kind: "newRunPage" }), store.openIntro())}>
          THE STORY
        </TipButton>
      )}
      <TipButton words={SETTINGS_TIP} data-control="settings" onClick={() => store.send({ kind: "drawer", open: SETTINGS_DRAWER })}>
        SETTINGS
      </TipButton>
      <TipButton words={RULES_TIP} data-control="rules" onClick={() => openWiki()}>
        RULES
      </TipButton>
    </div>
  );
  const name = <h1 style={{ width: nameWide }}>{words.title}</h1>;
  return (
    <div ref={box} data-region="title" data-front={phone ? "phone" : "desk"} {...(levelOf(shell.settings.motion) === "off" ? {} : { "data-moves": "" })}>
      {phone ? <header>{name}{beside}</header> : name}
      <p data-words="story">{words.hook}</p>
      {waits && (
        <TipButton words={going.words} data-control="continue" data-move-on="continue" onClick={() => store.send({ kind: "continue" })}>
          {going.label}
          <GoesOn going={going} />
        </TipButton>
      )}
      <div data-region="ways" role="group" aria-label="Start a run, or the tutorial" onPointerLeave={(e) => e.pointerType === "mouse" && setAsks(null)} style={{ "--way": `${way}px` } as CSSProperties}>
        {ORDER.map((id) => (
          <TipButton
            key={id}
            words={{ title: NAMES[id].title, line: says(id) }}
            data-way={id}
            data-control={CONTROL[id]}
            {...(lit === id ? { "data-lit": "" } : {})}
            {...(asks?.on === id ? { "data-asks": "" } : {})}
            {...(id === "tutorial" ? {} : { "data-move-on": "start" })}
            onClick={(e) => (id === "tutorial" ? askLesson(store) : press(id, e.timeStamp))}
          >
            <Picture id={id} />
            <b>{asks?.on === id ? "PRESS AGAIN" : NAMES[id].label}</b>
          </TipButton>
        ))}
      </div>
      {waits && (
        <p data-region="gives-up" role="status">
          {asks !== null && givesUp !== null && givesUpLine(givesUp)}
        </p>
      )}
      {!phone && beside}
      {!phone && <StreakLine style={{ fontSize: 18 }} />}
      {!waits && <LastRuns phone={phone} />}
      {shell.save.kind === "stale" && <SaveRefused save={shell.save} />}
      <RecordNotice style={{ fontSize: 16 }} />
    </div>
  );
}

/** How many of the last runs are told, and what the ones that nothing ended are said to have come to. */
const TOLD = { desk: 3, phone: 1 } as const;
/**
 * What the last runs came to, the newest first: how deep, and who ended it. The shell's marks for them, a lone cross under
 * the starts, said it only to one who pointed at them (the owner's Mac, 2026-12-23), and are not drawn here.
 */
function LastRuns({ phone }: { readonly phone: boolean }) {
  const runs = useStore().past.last.filter((r) => r.where !== null).slice(0, TOLD[phone ? "phone" : "desk"]);
  if (runs.length === 0) return null;
  return (
    <dl data-region="runs-told">
      <dt>{runs.length === 1 ? "Last run" : "Last runs"}</dt>
      {runs.map((r, i) => (
        <dd key={i}>
          <b>{r.where!.replace(/^(at|in) /, "")}</b> {r.won ? "won" : r.left === true ? "given up" : (r.by ?? "lost")}
        </dd>
      ))}
    </dl>
  );
}
