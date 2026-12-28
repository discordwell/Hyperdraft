// The scene after the Doorman (content/act3/script.ts `AFTER_THE_DOORMAN`; 2026-12-25, the owner's own), told as the story's
// other pages are (film/pages.tsx). What happens in its pictures is heard: the front door's two leaves meet, the one lamp goes
// red and cuts the music off, and after that there is only the room's hum (audio.ts).
//
// A press goes on to the next picture; on the last it brings the two ways on, and nothing gets past those. The first press
// on a way marks it and the second goes it, half a second later at the soonest, so no run ends by a click. The two come by
// themselves too, and "Take the W" lies where CONTINUE stood: the first press there is still CONTINUE's.

import type { MouseEvent, ReactNode, RefObject } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey, DesignBox, Send } from "../../../packages/shell/src/game.ts";
import type { Asking } from "../../../packages/shell/src/app/starts.ts";
import { pressOn } from "../../../packages/shell/src/app/starts.ts";
import { ActionButton, TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useHeldKey } from "../../../packages/shell/src/ui/click.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { AFTER_THE_DOORMAN, ENTER_WITH_RUTH, TAKE_THE_W } from "../content/act3/script.ts";
import { COMES_TO } from "../mechanics/cage/room-words.ts";
import { useMoves } from "./door.tsx";
import { speakerName } from "./dress.tsx";
import type { FilmPage, Moment } from "./film/pages.tsx";
import { FilmPages } from "./film/pages.tsx";
import { RED_AT, SHUTS, STILL_MS } from "./film/shots.ts";
import type { GlyphName, Msg, Shape } from "./shape.tsx";
import { HOLDS } from "./skin.tsx";

const PAGES: readonly FilmPage[] = AFTER_THE_DOORMAN.map((p) => ({ picture: `scene/${p.picture}`, lines: [{ by: speakerName(p.line.by), text: p.line.text }], ...(p.beside === true ? { beside: true as const } : {}) }));
const LAST = PAGES.length - 1;
/** After what Ruth reads out, when the two ways come by themselves, ms. */
const CHOICE_AT = 7600;

/** What each picture makes heard, and when, ms. */
const HEARD: readonly (readonly { readonly at: number; readonly msg: Msg }[])[] = [
  [{ at: SHUTS.from, msg: { t: "heard", what: "doorsGo" } }, { at: SHUTS.meets, msg: { t: "heard", what: "doorsMeet" } }],
  [{ at: RED_AT, msg: { t: "after", part: "cut" } }, { at: RED_AT, msg: { t: "heard", what: "redLamp" } }, { at: RED_AT + STILL_MS, msg: { t: "after", part: "hum" } }],
  [{ at: 0, msg: { t: "after", part: "hum" } }],
  [],
];

const SHEET = `
@keyframes after-way { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }
[data-after-way] { transition: border-color .14s, background-color .14s, box-shadow .14s; }
[data-after-way]:hover, [data-after-way]:focus-visible { background-color: rgba(22, 36, 46, .93) !important; border-color: var(--way) !important; }
[data-after-way][data-marked] { background-color: color-mix(in srgb, var(--way) 24%, #0b1319) !important; border-color: var(--way) !important; box-shadow: 0 0 0 2px var(--way), 0 0 34px color-mix(in srgb, var(--way) 55%, transparent); }
`;

/** What each way costs and gives, as the page says it beside its name. */
export type AfterFacts = { readonly maxHp: number; readonly cards: number; /** What it takes in there (mechanics/cage/gate.ts `inThere`), said on pointing at the way in. */ readonly inThere: string; /** The two moves, by the key each is sent with; null where it cannot be made now. */ readonly enter: ActionKey | null; readonly leave: ActionKey | null };
type Says = { readonly glyph: GlyphName; readonly n?: string; readonly text: string };
export const WAYS = (f: Pick<AfterFacts, "maxHp" | "cards">): { readonly enter: readonly Says[]; readonly leave: readonly Says[] } => ({
  enter: [
    { glyph: "hit", text: "Two harder fights" },
    { glyph: "health", n: String(f.maxHp), text: "Full health" },
    { glyph: "deck", n: String(f.cards), text: "Your whole deck" },
    { glyph: "trophy", text: COMES_TO.enter.won },
    { glyph: "runEnds", text: COMES_TO.enter.lost },
  ],
  leave: [
    { glyph: "trophy", text: COMES_TO.leave.won },
    { glyph: "shut", text: COMES_TO.leave.stays },
  ],
});
/** What a way that is marked says, in the place of nothing else. */
export const ONCE_MORE = "Press again";

export function AfterTheDoorman(props: { readonly box: DesignBox; readonly n: number; readonly facts: AfterFacts; readonly send: Send<Shape> }) {
  const { box, facts, send } = props, phone = box.form === "phone", n = Math.min(LAST, Math.max(0, props.n));
  const moves = useMoves();
  const [offers, setOffers] = useState(false);
  const [asking, setAsking] = useState<Asking<"enter" | "leave"> | null>(null);
  /** On a page nobody has pressed on yet the browser plays no sound, so there it waits for a press as a video does (its own address opens so). */
  const [asks, setAsks] = useState(() => props.n === 0 && navigator.userActivation?.hasBeenActive === false);
  const choosing = n === LAST && offers;
  const go = useRef<HTMLButtonElement>(null), ways = useRef<HTMLDivElement>(null);
  /** Where CONTINUE stood as the two came by themselves, until the next press. */
  const stood = useRef<DOMRect | null>(null);
  useEffect(() => go.current?.focus({ preventScroll: true }), [n, asks]);
  // The way in has the keys as the two come: Enter marks it and does no more.
  useEffect(() => {
    if (choosing) ways.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [choosing]);
  const on = (): void => {
    if (asks) setAsks(false);
    else if (n < LAST) send({ kind: "local", msg: { t: "scene" } });
    else if (!choosing) setOffers(true);
    else {
      stood.current = null;
      setAsking(null);
    }
  };
  const moments: readonly Moment[] = n === LAST ? [{ at: moves ? CHOICE_AT : 0, do: () => (stood.current = go.current?.getBoundingClientRect() ?? null, setOffers(true)) }] : HEARD[n]!.map(({ at, msg }) => ({ at, do: () => send({ kind: "local", msg }) }));
  return (
    <FilmPages
      box={box}
      pages={PAGES}
      n={n}
      onPress={on}
      moments={moments}
      under={choosing ? <Choice phone={phone} facts={facts} moves={moves} asking={asking} ask={setAsking} box={ways} stood={stood} /> : null}
      go={
        <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: "" }} data-control="scene-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), on())} style={{ opacity: 0.82, ...(phone ? { minHeight: 40, fontSize: 16, padding: "0 12px" } : {}) }}>
          CONTINUE
        </TipButton>
      }
      holds={
        asks ? (
          <TipButton words={{ title: "Play", line: "" }} focusOpens={false} data-control="after-play" data-move-on="scene" autoFocus onClick={(e) => (e.stopPropagation(), on())} style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: phone ? 72 : 112, height: phone ? 72 : 112, borderRadius: "50%", display: "grid", placeItems: "center", padding: 0 }}>
            <Glyph name="play" size={phone ? 40 : 64} />
          </TipButton>
        ) : null
      }
    />
  );
}

const WAY = { enter: "#ffb45c", leave: "#54d6c0" } as const;

/** The two ways on, equally large. A press on one marks it, and one on it again, half a second later or more, goes it. */
function Choice(props: { readonly phone: boolean; readonly facts: AfterFacts; readonly moves: boolean; readonly asking: Asking<"enter" | "leave"> | null; readonly ask: (a: Asking<"enter" | "leave"> | null) => void; readonly box: RefObject<HTMLDivElement | null>; readonly stood: RefObject<DOMRect | null> }) {
  const { phone, facts, asking, ask } = props, held = useHeldKey(), says = WAYS(facts);
  /** The way in has the keys as the two come, so its words open for them once he has moved off it and back: they would lie over what Ruth says. */
  const [left, setLeft] = useState(false), inThere = useTip({ title: "SCP-3125", line: facts.inThere }, { focusOpens: left });
  /** Presses meant for the picture before are over by then. */
  const came = useRef(performance.now());
  const press = (on: "enter" | "leave") => (e: MouseEvent): void => {
    // Regression (a player, 2026-12-28): the two came as they went to press CONTINUE, that press marked "Take the W", and one more there would have ended the run.
    const was = props.stood.current, forContinue = was !== null && e.clientX >= was.left && e.clientX <= was.right && e.clientY >= was.top && e.clientY <= was.bottom;
    props.stood.current = null;
    const next = forContinue || performance.now() - came.current < 350 ? asking : pressOn(asking, on, e.timeStamp, true, held(e));
    if (next === "begin") return;
    // Not yet: the button under it is not to hear of it.
    e.preventDefault();
    e.stopPropagation();
    ask(next);
  };
  // The arrows go from the one to the other, wherever the keys are.
  useEffect(() => {
    const keys = (e: KeyboardEvent): void => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      props.box.current?.querySelectorAll("button")[e.key === "ArrowLeft" ? 0 : 1]?.focus({ preventScroll: true });
      e.preventDefault();
    };
    addEventListener("keydown", keys);
    return () => removeEventListener("keydown", keys);
  }, []);
  const way = (on: "enter" | "leave", name: string, key: ActionKey | null): ReactNode => {
    const marked = asking?.on === on;
    return (
      <div onClickCapture={press(on)} onClick={(e) => e.stopPropagation()} style={{ flex: "1 1 0", minWidth: 0, display: "flex", ...(props.moves ? { animation: `after-way 420ms cubic-bezier(.2,.8,.3,1) ${on === "enter" ? 0 : 90}ms both` } : {}) }}>
        <ActionButton
          actionKey={key}
          pays={marked}
          tip={on === "enter" ? inThere : null}
          label={`${name}. ${says[on].map((x) => `${x.n ?? ""} ${x.text}`.trim()).join(". ")}.${marked ? ` ${ONCE_MORE}.` : ""}`}
          control={`after-${on}`}
          moveOn={on === "enter" ? "go-in" : "end-run"}
          attrs={{ "data-after-way": on, "aria-pressed": String(marked), ...(marked ? { "data-marked": "" } : {}) }}
          style={{ ...HOLDS, ["--way" as string]: WAY[on], flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start", gap: phone ? 4 : 10, padding: phone ? "7px 10px 8px" : "14px 22px 18px", textAlign: "left", color: "#f6f1e6", background: "rgba(10, 18, 24, .86)", border: `2px solid color-mix(in srgb, ${WAY[on]} 55%, transparent)`, borderRadius: phone ? 8 : 12 }}
        >
          <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8, whiteSpace: "nowrap" }}>
            <span className="display" style={{ fontSize: phone ? 22 : 38, lineHeight: 1.1, color: WAY[on], textTransform: "none" }}>
              {name}
            </span>
            <span aria-hidden="true" className="display" style={{ fontSize: phone ? 14 : 20, visibility: marked ? "visible" : "hidden" }}>
              {ONCE_MORE}
            </span>
          </span>
          <span style={{ display: "grid", gridAutoFlow: "column", gridTemplateRows: "repeat(3, auto)", gridTemplateColumns: "auto minmax(0, 1fr)", columnGap: phone ? 14 : 30, rowGap: phone ? 2 : 6, justifyContent: "start" }}>
            {says[on].map((x) => (
              <span key={x.text} style={{ display: "flex", alignItems: "center", gap: phone ? 5 : 9, fontSize: phone ? 12.5 : 19, lineHeight: 1.2, whiteSpace: "nowrap" }}>
                <Glyph name={x.glyph} size={phone ? 16 : 26} />
                {x.n !== undefined && (
                  <b className="display" style={{ fontSize: phone ? 16 : 25 }}>
                    {x.n}
                  </b>
                )}
                {x.text}
              </span>
            ))}
          </span>
        </ActionButton>
      </div>
    );
  };
  return (
    <div ref={props.box} data-region="after-choice" role="group" aria-label="What now" onBlur={() => setLeft(true)} style={{ display: "flex", alignItems: "stretch", gap: phone ? 10 : 24, width: "100%", maxWidth: 1360, margin: "0 auto" }}>
      <style>{SHEET}</style>
      {way("enter", ENTER_WITH_RUTH, facts.enter)}
      {way("leave", TAKE_THE_W, facts.leave)}
    </div>
  );
}
