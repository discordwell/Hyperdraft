// The scene after the Doorman (content/act3/script.ts `AFTER_THE_DOORMAN`; 2026-12-25, the owner's own): told as a film and
// not as pages. Each painting fills the window and the camera goes into it (film/), the words stand under it as a film's do and come
// as they are said, and what happens in the picture is heard: the front door's two leaves meet, the one lamp goes red and
// cuts the music off, and after that there is only the room's hum (audio.ts).
//
// A press goes on to the next picture; on the last it brings the two ways on, and nothing gets past those. The first press
// on a way marks it and the second goes it, half a second later at the soonest, so no run ends by a click. With motion off
// the paintings stand still and the words are there at once.

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey, DesignBox, Send } from "../../../packages/shell/src/game.ts";
import type { Asking } from "../../../packages/shell/src/app/starts.ts";
import { pressOn } from "../../../packages/shell/src/app/starts.ts";
import { ActionButton, TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useHeldKey } from "../../../packages/shell/src/ui/click.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { AFTER_THE_DOORMAN, ENTER_WITH_RUTH, TAKE_THE_W } from "../content/act3/script.ts";
import { deepOf, paintingOf } from "./art.tsx";
import { useMoves } from "./door.tsx";
import { speakerName } from "./dress.tsx";
import { filmOn } from "./film/film.ts";
import type { Film, Still } from "./film/film.ts";
import { CHOICE_AT, PAINTED, RED_AT, SHOTS, SHUTS, STILL_MS, eyeAt, shownBy } from "./film/shots.ts";
import { SparksOn } from "./film/sparks.ts";
import type { GlyphName, Heard, Shape } from "./shape.tsx";
import { HOLDS } from "./skin.tsx";

const LAST = SHOTS.length - 1;
/** How long a picture takes to come in over the one before it, ms: the second is a cut, on the sound of the door still in the room. */
const COMES = [900, 0, 700, 600] as const;
/** How long the first waits for its painting. */
const WAITS = 4000;

/** What happens in each picture that is heard, and when, ms; at once where nothing moves. */
type Moment = { readonly at: number; readonly msg: { readonly t: "heard"; readonly what: Heard["what"] } | { readonly t: "after"; readonly part: "cut" | "hum" } };
const MOMENTS: readonly (readonly Moment[])[] = [
  [{ at: SHUTS.from, msg: { t: "heard", what: "doorsGo" } }, { at: SHUTS.meets, msg: { t: "heard", what: "doorsMeet" } }],
  [{ at: RED_AT, msg: { t: "after", part: "cut" } }, { at: RED_AT, msg: { t: "heard", what: "redLamp" } }, { at: RED_AT + STILL_MS, msg: { t: "after", part: "hum" } }],
  [{ at: 0, msg: { t: "after", part: "hum" } }, ...[700, 2300, 5900].map((at): Moment => ({ at, msg: { t: "heard", what: "sparks" } }))],
  [],
];

/** A line in the pieces it is said in: its sentences, and the breath after a "..." or a ";". */
export const piecesOf = (text: string): readonly string[] => text.split(/(?<=[.!?;])\s+/);

const SHEET = `
@keyframes after-says { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@keyframes after-beside { from { opacity: 0; transform: translateX(-46px); } to { opacity: 1; transform: none; } }
@keyframes after-way { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }
[data-after-way] { transition: border-color .14s, background-color .14s, box-shadow .14s; }
[data-after-way]:hover, [data-after-way]:focus-visible { background-color: rgba(22, 36, 46, .93) !important; border-color: var(--way) !important; }
[data-after-way][data-marked] { background-color: color-mix(in srgb, var(--way) 24%, #0b1319) !important; border-color: var(--way) !important; box-shadow: 0 0 0 2px var(--way), 0 0 34px color-mix(in srgb, var(--way) 55%, transparent); }
`;

/** What each way costs and gives, as the page says it beside its name. */
export type AfterFacts = { readonly hp: number; readonly maxHp: number; readonly cards: number; /** The two moves, by the key each is sent with; null where it cannot be made now. */ readonly enter: ActionKey | null; readonly leave: ActionKey | null };
type Says = { readonly glyph: GlyphName; readonly n?: string; readonly text: string };
export const WAYS = (f: Pick<AfterFacts, "maxHp" | "cards">): { readonly enter: readonly Says[]; readonly leave: readonly Says[] } => ({
  enter: [
    { glyph: "hit", text: "One more fight, a harder one" },
    { glyph: "health", n: String(f.maxHp), text: "Full health" },
    { glyph: "deck", n: String(f.cards), text: "Your whole deck" },
    { glyph: "trophy", text: "Win it: SCP-3125 is beaten too" },
    { glyph: "runEnds", text: "Lose it: the run is lost" },
  ],
  leave: [
    { glyph: "trophy", text: "The run is won, now" },
    { glyph: "shut", text: "SCP-3125 stays in there" },
  ],
});
/** What a way that is marked says, in the place of nothing else. */
export const ONCE_MORE = "Press again";

export function AfterTheDoorman(props: { readonly box: DesignBox; readonly n: number; readonly facts: AfterFacts; readonly send: Send<Shape> }) {
  const { box, facts, send } = props, { size } = box, phone = box.form === "phone";
  const n = Math.min(LAST, Math.max(0, props.n)), shot = SHOTS[n]!, page = AFTER_THE_DOORMAN[n]!;
  const moves = useMoves(), store = useStore();
  const [offers, setOffers] = useState(false);
  const [asking, setAsking] = useState<Asking<"enter" | "leave"> | null>(null);
  const choosing = n === LAST && offers;
  const canvas = useRef<HTMLCanvasElement>(null), over = useRef<HTMLCanvasElement>(null), film = useRef<Film | null>(null);
  const go = useRef<HTMLButtonElement>(null), first = useRef<HTMLDivElement>(null);
  /** When the picture before went and this one came, on the page's clock. */
  const began = useRef({ n: -1, at: 0, was: null as null | { readonly n: number; readonly ms: number } });
  const frame = useRef(size);
  frame.current = size;
  const chose = useRef<number | null>(null), stood = useRef(!moves);
  /** The first picture waits for its painting, and what is said and heard in it with it: for so long at the most. */
  /** On a page nobody has pressed on yet the browser plays no sound, so there it waits for a press as a video does (its own address opens so). */
  const [asks, setAsks] = useState(() => props.n === 0 && navigator.userActivation?.hasBeenActive === false);
  const waits = useRef(asks);
  waits.current = asks;
  const [stands, setStands] = useState(!moves || props.n > 0);

  // The film: every painting of it is asked for at once, this one first, and until one is here the painting itself stands there.
  useLayoutEffect(() => {
    if (!moves || canvas.current === null) return;
    const made = filmOn(canvas.current);
    film.current = made;
    if (made === null) return;
    void (async () => {
      for (const s of [...SHOTS.slice(n), ...SHOTS.slice(0, n)]) {
        const a = paintingOf(`scene/${s.key}`), b = deepOf(`scene/${s.key}`);
        if (a !== null && b !== null) await made.load(s.key, a, b).catch(() => {});
      }
    })();
    return () => {
      film.current = null;
      made.end();
    };
  }, [moves]);

  useLayoutEffect(() => {
    let now = store.clock.now();
    const was = began.current, asked = now;
    began.current = { n, at: now, was: was.n < 0 || was.n === n ? null : { n: was.n, ms: now - was.at } };
    setOffers(false);
    setAsking(null);
    chose.current = null;
    let on = true, told = 0;
    const sparks = new SparksOn(shot);
    const moments = MOMENTS[n]!;
    store.clock.loop(() => {
      if (!on) return false;
      if (n === 0 && !stood.current) {
        if (waits.current) return true;
        if (film.current !== null && !film.current.ready(shot.key) && store.clock.now() - asked < WAITS) return true;
        stood.current = true;
        now = store.clock.now();
        began.current = { ...began.current, at: now };
        setStands(true);
      }
      const ms = store.clock.now() - now;
      while (told < moments.length && ms >= (moves ? moments[told]!.at : Math.min(300, moments[told]!.at))) send({ kind: "local", msg: moments[told++]!.msg });
      if (n === LAST && ms >= (moves ? CHOICE_AT : 0) && chose.current === null) {
        chose.current = now + ms;
        setOffers(true);
      }
      const f = film.current, c = canvas.current, size = frame.current;
      if (f !== null && c !== null) {
        // As fine as the paintings are and no finer.
        const dots = Math.min(globalThis.devicePixelRatio ?? 1, Math.max(1, PAINTED.w / size.w) * 1.15, 2);
        f.size(Math.round(size.w * dots), Math.round(size.h * dots));
        if (f.ready(shot.key)) {
          const { was } = began.current, in_ = COMES[n]!, k = in_ === 0 ? 1 : Math.min(1, ms / in_);
          const under: Still[] = was !== null && k < 1 && f.ready(SHOTS[was.n]!.key) ? [{ shot: SHOTS[was.n]!, ms: was.ms + ms, ...(was.n === 1 ? { red: was.ms >= RED_AT ? 1 : 0 } : {}), dim: 1 - 0.5 * k }] : [];
          const shakes = n === 0 && ms > SHUTS.meets && ms < SHUTS.meets + 420 ? 0.0055 * (1 - (ms - SHUTS.meets) / 420) ** 2 : 0;
          const eye = eyeAt(shot, ms), to = chose.current === null ? 0 : Math.min(1, (now + ms - chose.current) / 900);
          const settled = to * to * (3 - 2 * to);
          f.draw([
            ...under,
            {
              shot,
              ms,
              // On the last the camera goes up as the two ways come, so that both their faces stand over them.
              eye: { ...eye, at: [eye.at[0] + shakes * Math.cos(ms / 11), eye.at[1] * (1 - settled) + shakes * Math.sin(ms / 9)] },
              red: n === 1 ? Math.min(1, Math.max(0, (ms - RED_AT) / 40)) : 1,
              alpha: n === 0 ? 1 : k,
              dim: n === 0 ? 0.35 + 0.65 * k : 1,
            },
          ]);
          if (over.current !== null) sparks.draw(over.current, size, ms, eyeAt(shot, ms));
        }
      }
      return moves || told < moments.length || (n === LAST && chose.current === null);
    });
    return () => {
      on = false;
    };
  }, [n, moves]);

  useEffect(() => go.current?.focus({ preventScroll: true }), [n]);
  // The way in has the keys as the two come: Enter marks it and does no more.
  useEffect(() => {
    if (choosing) first.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [choosing]);

  const on = (): void => {
    if (asks) setAsks(false);
    else if (n < LAST) send({ kind: "local", msg: { t: "scene" } });
    else if (!choosing) {
      chose.current = store.clock.now();
      setOffers(true);
    } else setAsking(null);
  };

  // With motion off, and until the film draws, the painting itself, laid as the camera would leave it.
  const eye = moves ? eyeAt(shot, 0) : (shot.still ?? shot.to), still = shownBy(n === LAST && choosing ? { ...eye, at: [eye.at[0], 0] } : eye, size), url = paintingOf(`scene/${shot.key}`);
  const px = phone ? 17 : Math.round(Math.min(34, size.w / 54));
  const said = piecesOf(page.line.text);
  return (
    // A press on the picture leaves the keys where they are: on CONTINUE, or on the way he was at.
    <div data-region="scene-over" onMouseDown={(e) => e.preventDefault()} onClick={on} style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#05080b", color: "#f6f1e6", cursor: choosing ? "default" : "pointer" }}>
      <style>{SHEET}</style>
      <div data-region="scene" style={{ position: "absolute", inset: 0 }}>
        <div data-region="scene-picture" data-picture={`scene/${shot.key}`} style={{ position: "absolute", inset: 0 }}>
          {url !== null && <img key={shot.key} src={url} alt="" draggable={false} style={{ position: "absolute", left: (-still.x / still.w) * size.w, top: (-still.y / still.h) * size.h, width: size.w / still.w, height: size.h / still.h, maxWidth: "none", visibility: stands || asks ? "visible" : "hidden", ...(asks ? { filter: "brightness(.35)" } : {}) }} />}
          {moves && <canvas ref={canvas} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />}
          {moves && <canvas ref={over} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "screen" }} />}
          <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: choosing ? "62%" : "36%", background: "linear-gradient(to top, rgba(3,6,9,.94) 0, rgba(3,6,9,.8) 34%, rgba(3,6,9,.36) 70%, rgba(3,6,9,0) 100%)", transition: moves ? "height .6s" : "none" }} />
        </div>
        <div style={{ position: "absolute", left: phone ? 14 : 40, right: phone ? 14 : 40, bottom: phone ? 10 : 30, display: "flex", flexDirection: "column", gap: phone ? 8 : 20 }}>
          {stands && <Line key={n} by={speakerName(page.line.by)} pieces={said} at={moves ? shot.says : null} px={px} beside={page.beside === true} room={phone ? 104 : 190} />}
          {asks ? null : choosing ? (
            <Choice phone={phone} facts={facts} moves={moves} asking={asking} ask={setAsking} box={first} />
          ) : (
            <div style={{ display: "flex", justifyContent: "flex-end", height: phone ? 0 : 0 }}>
              <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: "" }} data-control="scene-continue" data-move-on="scene" onClick={(e) => (e.stopPropagation(), on())} style={{ position: "absolute", right: 0, bottom: 0, opacity: 0.82, ...(phone ? { minHeight: 40, fontSize: 16, padding: "0 12px" } : {}) }}>
                CONTINUE
              </TipButton>
            </div>
          )}
        </div>
        {asks && (
          <TipButton words={{ title: "Play", line: "" }} focusOpens={false} data-control="after-play" data-move-on="scene" autoFocus onClick={(e) => (e.stopPropagation(), on())} style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: phone ? 72 : 112, height: phone ? 72 : 112, borderRadius: "50%", display: "grid", placeItems: "center", padding: 0 }}>
            <Glyph name="play" size={phone ? 40 : 64} />
          </TipButton>
        )}
      </div>
    </div>
  );
}

/** A line as a film has it under its picture: who says it over it, each piece as it is said. One said from beside the picture stands at its edge and comes in from there. */
function Line(props: { readonly by: string; readonly pieces: readonly string[]; readonly at: readonly number[] | null; readonly px: number; readonly beside: boolean; readonly room: number }) {
  const { by, pieces, at, px, beside } = props;
  const comes = (i: number, name = "after-says"): CSSProperties => (at === null ? {} : { animation: `${name} 420ms ease-out ${at[i] ?? 0}ms both` });
  return (
    <div data-scene-lines="" style={{ display: "flex", justifyContent: beside ? "flex-start" : "center", padding: beside ? `0 ${props.room}px 0 0` : `0 ${props.room}px` }}>
      <p style={{ margin: 0, maxWidth: px * 44, fontSize: px, lineHeight: 1.28, textWrap: "balance", textShadow: "0 2px 3px #000, 0 0 16px #000", background: "none", padding: 0, ...(beside ? comes(0, "after-beside") : {}) } as CSSProperties}>
        <span data-words="screen" className="display" style={{ display: "block", fontSize: px * 0.74, lineHeight: 1.2, color: "#ffc774", ...comes(0) }}>
          {by}
        </span>
        {pieces.map((x, i) => (
          <span key={i} data-words="story" style={{ display: "inline", ...comes(i) }}>
            {x}
            {i < pieces.length - 1 ? " " : ""}
          </span>
        ))}
      </p>
    </div>
  );
}

const WAY = { enter: "#ffb45c", leave: "#54d6c0" } as const;

/** The two ways on, equally large. A press on one marks it, and one on it again, half a second later or more, goes it. */
function Choice(props: { readonly phone: boolean; readonly facts: AfterFacts; readonly moves: boolean; readonly asking: Asking<"enter" | "leave"> | null; readonly ask: (a: Asking<"enter" | "leave"> | null) => void; readonly box: React.RefObject<HTMLDivElement | null> }) {
  const { phone, facts, asking, ask } = props, held = useHeldKey(), says = WAYS(facts);
  /** Presses meant for the picture before are over by then. */
  const came = useRef(performance.now());
  const press = (on: "enter" | "leave") => (e: MouseEvent): void => {
    const next = performance.now() - came.current < 350 ? asking : pressOn(asking, on, e.timeStamp, true, held(e));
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
          tip={null}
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
    <div ref={props.box} data-region="after-choice" role="group" aria-label="What now" style={{ display: "flex", alignItems: "stretch", gap: phone ? 10 : 24, width: "100%", maxWidth: 1360, margin: "0 auto" }}>
      {way("enter", ENTER_WITH_RUTH, facts.enter)}
      {way("leave", TAKE_THE_W, facts.leave)}
    </div>
  );
}
