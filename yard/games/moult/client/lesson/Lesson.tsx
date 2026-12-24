// The lesson on the fight's own page: a slip of vellum with the step's words, and the ring on what is to be done. It comes
// by itself once, on a browser's first run, between the opening and the road; after that it is under the "?".

import type { ComponentType, CSSProperties, ReactNode } from "react";
import { Suspense, startTransition, use, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { Engine, ViewProps, Views } from "../../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { wiki } from "../../../../packages/shell/src/wiki/store.ts";
import type { Model, Shape } from "../engine.tsx";
import type { Lesson } from "./engine.ts";
import { PHONE_EDGE, underSlip } from "../pages/frame.ts";
import { MOULT_ON } from "../pages/tabkeys.ts";
import { whenRead } from "../pages/whenread.ts";
import { LOOK, comingAs, lessonOf, readies, startOf } from "./engine.ts";
import type { Deed } from "./steps.ts";
import { OVER, SHUT, STEPS, cardOf, isEnd } from "./steps.ts";
import { begin, comes, isDue, isKept, isNext, leave } from "./way.ts";

type Props = ViewProps<Shape>;

// ---- there and back ---------------------------------------------------------------------------------------------------

const never = new Promise<never>(() => {});
/** What a page never has to the end: React works out all that stands before it, puts none of it in the document, and runs no effect of it. */
const Never = (): never => use(never);

/** Under the opening, for one who goes to the lesson from it: the lesson is made ready, and its page worked out once and thrown away. The first time a page is worked out takes twice as long as the next, and the press that closes the opening waited for that (2026-12-23). */
function Ahead(props: { readonly page: Props; readonly Fight: ComponentType<Props> }): ReactNode {
  const { game } = useStore(), engine = game.engine as unknown as Engine<Shape>, { page, Fight } = props;
  // Made once: made again it would be worked out again, with the press that shows the story's next picture.
  const [unseen, set] = useState<ReactNode>(null);
  useEffect(() => whenRead(...readies(engine, startOf(1)), () => {
    const coming = comingAs(engine, startOf(1)), { model } = page;
    if (coming !== null) startTransition(() => set(<Suspense fallback={null}><Fight {...page} model={{ ...model, ...coming, shell: { ...model.shell, intro: false } }} box={underSlip(page.box)} /><Never /></Suspense>));
  }), [engine]);
  return unseen;
}

const onRoad = (Road: ComponentType<Props>, Fight: ComponentType<Props>) => (props: Props): ReactNode => {
  const store = useStore(), due = isDue(store), next = isNext(store);
  // Under the opening the road is already here, but for one who goes to the lesson from it. As the opening closes the lesson comes in the same breath, before a page is
  // drawn, so that the page turns from the King's picture straight to it. A road that opens with no opening over it: at once.
  useEffect(() => store.subscribe(() => { if (isDue(store)) comes(store); }), [store]);
  useLayoutEffect(() => { if (due) comes(store); }, [due, store]);
  return next ? <Ahead page={props} Fight={Fight} /> : <Road {...props} />;
};

/** The way to the lesson from the "?", at the foot of its first page. The shell's panel has no place for a game's own control, so it is put there. */
function SixSteps(): ReactNode {
  const store = useStore(), snap = useSnap(), open = useSyncExternalStore(wiki.subscribe, wiki.get, wiki.get);
  const [foot, setFoot] = useState<Element | null>(null);
  const first = open !== null && open.stack.at(-1) === null;
  useLayoutEffect(() => setFoot(first ? document.querySelector('[data-region="wiki"] > [role="dialog"]') : null), [first]);
  if (foot === null || !isKept(store) || lessonOf(snap.obs as Model["obs"]) !== null) return null;
  return createPortal(
    <button type="button" data-control="six-steps" onClick={() => { wiki.close(); begin(store); }} style={{ flex: "none", minHeight: 44, margin: "0 0 max(8px, env(safe-area-inset-bottom))" }}>Six steps</button>,
    foot,
  );
}

// ---- the slip ---------------------------------------------------------------------------------------------------------

const MOULT_AT = '[data-control="moult"]', END_AT = '[data-control="end-turn"]';
/** How long the moult is pointed at, or held by a finger, before it counts as read, in ms. */
const READ_MS = 700;
/** How long "Not in this step." stands, in ms. */
const SHUT_MS = 1600;

function ringed(m: Model, does: readonly Deed[]): string {
  const hand = m.obs?.screen.view === "encounter" ? m.obs.screen.hand : [];
  return does.flatMap((d) => (d === "end" ? [END_AT] : d === "moult" || d === "look" ? [MOULT_AT] : hand.filter((c) => cardOf(c) === d).map((c) => `[data-hand-card="${c.uid as unknown as number}"]`)))
    .map((at) => `[data-region="fight"] ${at}`).join(", ");
}

/** The moult pointed at, held or gone to by the keys for as long as it takes to read. */
function useLook(on: boolean, read: () => void): void {
  const then = useRef(read);
  then.current = read;
  useEffect(() => {
    const at = on ? document.querySelector(MOULT_AT)?.parentElement : null;
    if (at == null) return;
    let timer = 0;
    const off = (): void => window.clearTimeout(timer), start = (): void => { off(); timer = window.setTimeout(() => then.current(), READ_MS); };
    const starts = ["pointerenter", "focusin"], stops = ["pointerleave", "pointercancel", "focusout"];
    for (const e of starts) at.addEventListener(e, start);
    for (const e of stops) at.addEventListener(e, off);
    if (at.matches(":hover")) start();
    return () => {
      off();
      for (const e of starts) at.removeEventListener(e, start);
      for (const e of stops) at.removeEventListener(e, off);
    };
  }, [on]);
}

/** Whether something that is not open was just pressed: the moult or End turn, by hand or by its key. A card says it itself. */
function useShut(on: boolean): boolean {
  const [shut, setShut] = useState(0);
  useEffect(() => {
    if (!on) return;
    const closed = (at: string): boolean => document.querySelector<HTMLButtonElement>(at)?.disabled === true;
    const press = (e: PointerEvent): void => {
      // A disabled button is no press's target.
      const under = document.elementsFromPoint(e.clientX, e.clientY);
      if ([MOULT_AT, END_AT].some((at) => closed(at) && under.some((el) => el.matches(at)))) setShut((n) => n + 1);
    };
    const key = (e: KeyboardEvent): void => {
      const at = { e: END_AT, [MOULT_ON.toLowerCase()]: MOULT_AT }[e.key.toLowerCase()];
      if (at !== undefined && !e.repeat && !e.ctrlKey && !e.metaKey && closed(at)) setShut((n) => n + 1);
    };
    window.addEventListener("pointerdown", press, true);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointerdown", press, true);
      window.removeEventListener("keydown", key);
      setShut(0);
    };
  }, [on]);
  useEffect(() => {
    if (shut === 0) return;
    const timer = window.setTimeout(() => setShut(0), SHUT_MS);
    return () => window.clearTimeout(timer);
  }, [shut]);
  return shut > 0;
}

/** In this step she stands up again before what she climbed out of, further in and to the picture's top: its words are on her other side. */
const BESIDE = 3;
const RING = "outline: 5px solid var(--focus) !important; outline-offset: 3px;";

function Slip(props: Props & { readonly lesson: Lesson }): ReactNode {
  const { model: m, box } = props, store = useStore(), phone = box.form === "phone";
  // While the foe's turn plays, the words are those it was played on.
  const plays = m.shell.busy && m.shell.replayKind !== "own", still = useRef(props.lesson);
  if (!plays) still.current = props.lesson;
  const { n, name, now } = still.current, ends = isEnd(now) ? now : null, last = n === STEPS.length;
  const does = isEnd(now) ? [] : now.does, rings = plays ? "" : ringed(m, does);
  useLook(!plays && does.includes("look"), () => store.send({ kind: "act", key: LOOK }));
  const shut = useShut(!plays && ends === null);
  const go = useRef<HTMLButtonElement>(null), ended = ends !== null;
  useEffect(() => { if (ended) go.current?.focus({ preventScroll: true }); }, [ended]);
  const start = (k: number) => () => void store.send({ kind: "start", name: startOf(k) });
  const right = ends?.ends === "right", button: CSSProperties = { minHeight: phone ? 44 : 36, minWidth: phone ? 58 : 84, padding: phone ? "0 8px" : "0 14px", fontSize: phone ? 16 : 19 };
  // Over nothing that is read or pressed: on a desk between her head and what the foe means to do, on a phone over the page, which is lower for them.
  // On a narrow desk that is little room, and what the foe means to do, large while the moult is pointed at, lies over the slip.
  const room = Math.round(Math.max(380, Math.min(500, box.size.w * 0.405 - 165)));
  const at: CSSProperties = phone ? { left: 6, right: PHONE_EDGE + 14, top: 1, minHeight: 46, padding: "0 1px 0 9px", alignItems: "center", gap: 8 } : { left: Math.round(box.size.w * (n === BESIDE ? 0.39 : 0.3)), top: 68, width: room, padding: "10px 14px 13px 18px", alignItems: "center", gap: 16 };
  return (
    <>
      {rings !== "" && <style>{`${rings} { ${RING} }`}</style>}
      <div data-region="guide" data-step={n} className="tip" style={{ position: "absolute", ...at, boxSizing: "border-box", display: "flex", zIndex: "calc(var(--z-live) - 1)" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {!phone && <div style={{ fontSize: 18 }}><span className="display">{name}</span> <span style={{ opacity: 0.7 }}>{n} of {STEPS.length}</span></div>}
          <p role="status" style={{ margin: 0, fontSize: phone ? 16.5 : room < 450 ? 20 : 23, lineHeight: phone ? 1.12 : 1.2 }}>
            {shut ? SHUT : !isEnd(now) && phone && now.held !== undefined ? now.held : now.says}
            {last && right && <> {OVER}</>}
          </p>
        </div>
        {phone && <span aria-label={`Step ${n} of ${STEPS.length}`} style={{ fontSize: 15, opacity: 0.7, whiteSpace: "nowrap" }}>{n} of {STEPS.length}</span>}
        <nav style={{ display: "flex", flexDirection: phone ? "row" : "column", gap: phone ? 4 : 8 }}>
          {!(last && right) && <button type="button" data-control="lesson-skip" onClick={() => leave(store)} style={button}>Skip</button>}
          {ends !== null && (
            <button type="button" ref={go} data-control={right ? "lesson-next" : "lesson-again"} onClick={right && last ? () => leave(store) : start(right ? n + 1 : n)} style={{ ...button, background: "var(--game-sky)", color: "var(--on-tip)" }}>
              {!right ? "Again" : last ? "Go on" : "Next"}
            </button>
          )}
        </nav>
      </div>
    </>
  );
}

const onFight = (Fight: ComponentType<Props>) => (props: Props): ReactNode => {
  const lesson = lessonOf(props.model.obs);
  return <><Fight {...props} box={lesson === null ? props.box : underSlip(props.box)} />{lesson !== null && <Slip key={props.model.shell.session} {...props} lesson={lesson} />}</>;
};

const asks = (View: ComponentType<Props>) => (props: Props): ReactNode => <><View {...props} /><SixSteps /></>;

/** The game's pages with the lesson in them. A run that is over has no lesson to go to and come back from. */
export const withLesson = (v: Views<Shape>): Views<Shape> => ({
  ...v,
  stage: (m, box, on) => v.stage(m, lessonOf(m.obs) === null ? box : underSlip(box), on),
  ...(v.title === undefined ? {} : { title: asks(v.title) }),
  run: asks(onRoad(v.run, v.fight)),
  fight: asks(onFight(v.fight)),
  reward: asks(v.reward),
  rest: v.rest === null ? null : asks(v.rest),
  services: Object.fromEntries(Object.entries(v.services).map(([k, view]) => [k, asks(view)])),
});
