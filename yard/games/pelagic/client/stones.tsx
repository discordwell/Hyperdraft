// Her mana stones (the contract's 3.7): in a fight of Act 2 and 3 each stone gets a colour before anything else. One of
// each colour comes up out of the sand and stands in the water before her (offered.tsx), and in the pool the places of hers
// stand empty. A stone pressed, or dragged there, goes into the next of them, and out again as that place is pressed. The
// last one is the choice: the turn begins, and what she left sinks back. After that they stand among her sources
// (`StoneToken`), and give their mana as those do.

import type { CSSProperties, PointerEvent } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { inputKind } from "../../../packages/shell/src/app/input.ts";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import type { ActionKey, Point, Rect } from "../../../packages/shell/src/game.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { swallowReleaseClick } from "../../../packages/shell/src/ui/click.ts";
import { designPoint, designRect } from "../../../packages/shell/src/ui/drag.ts";
import { untilTakenAway } from "../../../packages/shell/src/ui/taken-away.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { focusQuietly, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { KIT } from "../content/keys.ts";
import { TERM } from "../content/term-ids.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { actText } from "../mechanics/how.ts";
import { COLOURS, COLOUR_WORD, FALL } from "../mechanics/types.ts";
import type { Colour } from "../mechanics/types.ts";
import type { Board } from "./board/board.ts";
import { live } from "./board/live.ts";
import type { Measure } from "./board/measure.ts";
import { PLATE } from "./board/skin-paint.ts";
import { restOf } from "./board/stand.ts";
import { HOVER } from "./hover.ts";
import { Said, apartMs, comesMs, goesMs, landed, nudge, offerPlaces, saidRoom, saidTall, swim } from "./offered.tsx";
import { jumps } from "./jumps.ts";
import { paceOf } from "./pace.ts";
import type { FallView, Model } from "./shape.tsx";
import { THING } from "./shape.tsx";

export const stonesKey = (colours: readonly Colour[]): ActionKey => `mech:${FALL}:${actText({ act: "stones", colours })}` as ActionKey;

/** A stone cut in facets, empty or of its colour: `size` round. `hint`: the colour an empty one would have. */
export function Stone(props: { readonly colour: Colour | null; readonly size: number; readonly over?: boolean; readonly hint?: Colour | null }) {
  const { colour, size } = props;
  const hint = colour === null ? (props.hint ?? null) : null;
  // As a source's token is: dark, ringed in its colour, its mark in the middle; a stone's edge is cut, not round.
  const line = hint !== null ? `var(--game-${hint})` : props.over === true ? PLATE.marked : colour === null ? "var(--paper)" : `var(--game-${colour})`;
  return (
    <span aria-hidden="true" data-stone={colour ?? "empty"} style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", width: size, height: size, flex: "none" }}>
      <svg viewBox="0 0 24 24" width={size} height={size} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d="M2.2 14L7 4.6L17 3.6L22 12L18 20.6H6.4Z" style={{ fill: "var(--ink)", stroke: line, strokeWidth: props.over === true ? 2.2 : 1.8, strokeLinejoin: "round", ...(colour === null ? { strokeDasharray: "2.6 2" } : {}) }} />
        {colour !== null && <path d="M7 4.6L9 8M17 3.6L15.6 7.6M22 12L18 13M18 20.6L15.6 17M6.4 20.6L8.4 17M2.2 14L6.2 13" style={{ fill: "none", stroke: line, strokeWidth: 1.1, strokeLinecap: "round" }} />}
      </svg>
      {(colour ?? hint) !== null && <span style={{ position: "relative", display: "inline-flex", opacity: colour === null ? 0.6 : 1 }}><Glyph name={(colour ?? hint)!} size={Math.round(size * 0.46)} /></span>}
    </span>
  );
}

const ROUND: CSSProperties = { padding: 0, minWidth: 0, minHeight: 0, border: "none", background: "transparent", color: "inherit", display: "inline-flex", alignItems: "center", justifyContent: "center", touchAction: "none" };
/** A stone offered, and the water between two. */
const OFFERED = { desk: { full: 76, least: 56, gap: 34, lift: 16 }, phone: { full: 52, least: 44, gap: 22, lift: 6 } } as const;
/** How far from the pool a stone let go still falls into it. */
const NEAR = 48;

/** A stone on its way: into the place of the `hole`-th, back to where it was offered, or back into the sand. */
type Flight = { readonly id: number; readonly colour: Colour; readonly from: Rect; readonly to: Rect; readonly into: "hole" | "row" | "sand"; readonly hole: number };

const inRect = (p: Point, r: Rect, by: number): boolean => p.x > r.x - by && p.x < r.x + r.w + by && p.y > r.y - by && p.y < r.y + r.h + by;
const about = (p: Point, size: number): Rect => ({ x: p.x - size / 2, y: p.y - size / 2, w: size, h: size });
/** Where a stone lies in the sand under its place. */
const sandUnder = (r: Rect): Rect => ({ x: r.x + r.w * 0.36, y: r.y + r.h * 1.02, w: r.w * 0.28, h: r.h * 0.28 });

const KIT_KINDS: ReadonlySet<string> = new Set(KIT.map(idOf));
/**
 * Over those who come to the last fight by themselves, before its first turn: the middle of these words and their top. Null where nobody came.
 * Regression (three players, 2026-12-28): small ones stood on her floor against Carmine, and nobody knew who they were nor why.
 */
function cameAt(stage: Rect, b: Board, u: Measure): Point | null {
  const at = restOf(b, u, live.spots).figures;
  const tops = b.fish.flatMap((f) => { const p = KIT_KINDS.has(f.view.kind) ? at.get(f.fig) : undefined; return p === undefined ? [] : [p.y - p.h / 2]; });
  return tops.length === 0 ? null : { x: stage.x + u.wait.x * u.k, y: u.phone ? stage.y + 3 : Math.max(stage.y + 4, stage.y + Math.min(...tops) * u.k - saidTall(false)) };
}

/** The choice of her stones' colours, and the stones as they go to `holes`, their places among her sources. `pool`: where her sources and her mana stand. `asked`: another question is open (Fishing Float's cards as a fight opens), and hers waits for its answer: the two lay over each other, and a stone taken before a card was lost and never asked for again (a player's whole run, 2026-12-23). */
export function Stones(props: { readonly m: Model; readonly fall: FallView; readonly stage: Rect; readonly board: Board; readonly u: Measure; readonly holes: readonly Rect[]; readonly pool: Rect; readonly asked: boolean; readonly onDone: (key: ActionKey) => void }) {
  const { m, fall, stage, board, u, holes, pool } = props;
  const { n } = fall.stones;
  const phone = u.phone;
  // While a boss is still on its way in there is only that to see.
  const looming = useSyncExternalStore(live.subscribe, live.looming, live.looming);
  const waits = fall.stones.wait && !props.asked && !board.playing && looming !== "dark";
  const pace = paceOf(m.shell.settings);
  const { full, least, gap, lift } = OFFERED[phone ? "phone" : "desk"];
  // They stand a little over the bed, and smaller beside one of the kin that swims as low.
  const row = n > 0 ? offerPlaces(stage, board, u, { w: full, h: full + lift, least }, COLOURS.length, gap, stage.x + u.bed.r * u.k + (phone ? 8 : 16)).map((r) => ({ ...r, y: r.y + full - r.w, h: r.w })) : [];
  const size = row[0]?.w ?? full;
  const homeOf = (c: Colour): Rect => row[COLOURS.indexOf(c)]!;
  /** The colours chosen, first to last, and the stones under way. */
  const [set, setSet] = useState<readonly Colour[]>([]);
  const [flights, setFlights] = useState<readonly Flight[]>([]);
  const [carried, setCarried] = useState<{ readonly colour: Colour; readonly at: Point } | null>(null);
  const [near, setNear] = useState<Colour | null>(null);
  const ids = useRef(0);
  const [open, setOpen] = useState(waits);
  if (open !== waits) {
    setOpen(waits);
    setCarried(null);
    setNear(null);
    // Asked again (UNDO), she begins again.
    if (waits) setSet([]);
  }
  // All chosen and still waiting: the page did not take the press (one just after a step, say), so she is asked again.
  const refused = waits && set.length === n;
  useEffect(() => {
    if (!refused) return;
    const t = setTimeout(() => setSet([]), 200);
    return () => clearTimeout(t);
  }, [refused]);
  const sent = (f: Omit<Flight, "id">): void => {
    if (pace > 0) {
      const id = ids.current++;
      return setFlights((x) => [...x, { ...f, id }]);
    }
    if (f.into !== "sand") landed(f.into === "hole" ? "pool" : "shows");
  };
  const take = (colour: Colour, from: Rect): void => {
    if (!waits || set.length >= n) return;
    const next = [...set, colour];
    setSet(next);
    sent({ colour, from, to: holes[set.length]!, into: "hole", hole: set.length });
    if (next.length < n) return;
    for (const c of COLOURS) if (c !== colour) sent({ colour: c, from: homeOf(c), to: sandUnder(homeOf(c)), into: "sand", hole: -1 });
    props.onDone(stonesKey(next));
  };
  const giveBack = (): void => {
    const colour = set.at(-1);
    if (!waits || colour === undefined) return;
    setSet(set.slice(0, -1));
    setFlights((x) => x.filter((f) => f.hole !== set.length - 1));
    sent({ colour, from: holes[set.length - 1]!, to: homeOf(colour), into: "row", hole: -1 });
  };
  const down = (colour: Colour) => (e: PointerEvent<HTMLElement>): void => {
    if (e.button !== 0 || !e.isPrimary) return;
    const from = designPoint(e.clientX, e.clientY);
    let moved = false;
    let at = from;
    const stop = (): void => {
      kept();
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      setCarried(null);
      setNear(null);
    };
    const home = (): void => {
      stop();
      if (moved) sent({ colour, from: about(at, size), to: homeOf(colour), into: "row", hole: -1 });
    };
    const move = (ev: globalThis.PointerEvent): void => {
      const p = designPoint(ev.clientX, ev.clientY);
      if (!moved && Math.hypot(p.x - from.x, p.y - from.y) < 6) return;
      if (!moved) sayTouch("lift", { kind: "control", id: `stone:${colour}` });
      moved = true;
      at = p;
      setCarried({ colour, at: p });
      setNear(inRect(p, pool, NEAR) ? colour : null);
    };
    const up = (ev: globalThis.PointerEvent): void => {
      stop();
      if (!moved) return;
      swallowReleaseClick();
      const p = designPoint(ev.clientX, ev.clientY);
      if (inRect(p, pool, NEAR)) return take(colour, about(p, size));
      sent({ colour, from: about(p, size), to: homeOf(colour), into: "row", hole: -1 });
    };
    const kept = untilTakenAway({ pointerId: e.pointerId, held: () => moved, lost: home });
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
  };
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (waits && inputKind() === "keys") focusQuietly(root.current?.querySelector<HTMLElement>("button") ?? null);
  }, [waits]);
  // Until they are chosen nothing else can be done.
  useEffect(() => {
    if (!waits || pace === 0) return;
    const pressed = (e: Event): void => {
      if (!(e.target instanceof Element) || e.target.closest(`[data-card-zone="hand"]`) === null) return;
      jumps(root.current?.querySelectorAll("[data-stone-offered]") ?? [], 18);
    };
    document.addEventListener("pointerdown", pressed, true);
    return () => document.removeEventListener("pointerdown", pressed, true);
  }, [waits, pace]);
  if (!waits && flights.length === 0) return null;

  const offered = waits && set.length < n;
  const flown = (i: number): boolean => flights.some((f) => f.hole === i);
  // That one must be taken, and for how long (a player, 2026-12-27: "YOUR MANA STONE" over three of them said neither).
  // A phone has no room for how long beside the kin's numbers: its box says that.
  const title = `${n === 1 ? "Pick a mana stone" : `Pick ${n} mana stones`}${phone ? "" : " for this fight"}`;
  // On a phone a stone that rises under the finger may touch them: there is no room for it above her life and the kin's numbers.
  const top = row.length === 0 ? 0 : row[0]!.y - (phone ? 0 : lift) - saidTall(phone);
  const came = offered ? cameAt(stage, board, u) : null;
  return (
    <div ref={root} data-region="stones" style={{ display: "contents" }}>
      <style>{`${CSS}${flights.filter((f) => f.into === "hole").map((f) => `[data-stone-at="${f.hole}"]{opacity:0}`).join("")}`}</style>
      {offered && (
        <Said x={(row[0]!.x + row.at(-1)!.x + size) / 2} y={top} room={saidRoom(stage, board, u, top)} phone={phone} pace={pace} tip={{ title, line: `${n === 1 ? "It gives" : "Each gives"} one mana of its colour every turn of this fight. Choose before you play.` }}>
          {title}
        </Said>
      )}
      {came !== null && <Said x={came.x} y={came.y} room={{ from: stage.x + (phone ? 64 : 92), end: Infinity }} phone={phone} pace={pace}>They came to help you</Said>}
      {offered && COLOURS.map((c, i) => <Offered key={c} colour={c} at={homeOf(c)} nth={i} again={set.filter((x) => x === c).length} away={carried?.colour === c || flights.some((f) => f.into === "row" && f.colour === c)} pace={pace} onNear={(on) => setNear(on ? c : null)} onPress={(from) => take(c, from)} onDown={down(c)} />)}
      {/* Her places in the pool: the next one shows the colour under the pointer. */}
      {holes.map((r, i) => (waits || flown(i)) && (
        <span key={i} data-hole={i} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, zIndex: 3, pointerEvents: "none", ...(offered && i === set.length && pace > 0 ? { animation: "pg-stone-waits 1.5s ease-in-out infinite" } : {}) }}>
          <Stone colour={set[i] !== undefined && !flown(i) ? set[i] : null} hint={i === set.length ? near : null} size={r.w} over={offered && i === set.length} />
        </span>
      ))}
      {offered && set.length > 0 && <TakeBack colour={set.at(-1)!} nth={set.length} at={holes[set.length - 1]!} onPress={giveBack} />}
      {flights.map((f) => (
        <Flown key={f.id} flight={f} size={size} pace={pace} onOver={() => setFlights((x) => x.filter((y) => y.id !== f.id))} />
      ))}
      {carried !== null && (
        <div aria-hidden="true" style={{ position: "absolute", left: carried.at.x - size / 2, top: carried.at.y - size / 2, zIndex: "var(--z-flight)", pointerEvents: "none" }}>
          <Stone colour={carried.colour} size={size} />
        </div>
      )}
    </div>
  );
}

const CSS = `
@keyframes pg-stone-stands{50%{translate:0 -5px;rotate:2deg}}
@keyframes pg-stone-waits{50%{scale:1.16}}
[data-stone-offered]{transition:scale .12s ease-out,translate .12s ease-out}
[data-stone-offered]:is(${HOVER},:focus-visible){scale:1.12;translate:0 -4px}
[data-stone-offered] button{box-shadow:none!important}
`;

/** One stone offered: it takes a press where it will stand from the first moment. `again`: how many of its colour she has taken, for another comes up behind each. `away`: it is in her hand. */
function Offered(props: { readonly colour: Colour; readonly at: Rect; readonly nth: number; readonly again: number; readonly away: boolean; readonly pace: number; readonly onNear: (on: boolean) => void; readonly onPress: (from: Rect) => void; readonly onDown: (e: PointerEvent<HTMLElement>) => void }) {
  const { colour, at, nth, again, away, pace } = props;
  const word = COLOUR_WORD[colour];
  const tip = useTip({ title: `${word[0]!.toUpperCase()}${word.slice(1)}`, line: `A ${word} stone: one ${word} mana every turn of this fight.` }, { page: THING.term(TERM[colour]) });
  const mover = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (pace === 0 || mover.current === null) return;
    const comes = swim(mover.current, at, sandUnder(at), at, { ms: comesMs(pace), after: (again > 0 ? 1.5 : nth) * apartMs(pace), ease: "out", tilt: nth === 1 ? 50 : -50, over: true });
    comes.onfinish = () => {
      if (again === 0) landed("shows", nth);
      comes.cancel();
    };
    return () => comes.cancel();
  }, [again]);
  return (
    <span data-stone-offered={colour} onPointerDown={props.onDown} onPointerEnter={() => props.onNear(true)} onPointerLeave={() => props.onNear(false)} style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, zIndex: "calc(var(--z-live) + 1)", touchAction: "none", opacity: away ? 0 : 1 }}>
      <UiButton control={`stone:${colour}`} label={`${word} for the next stone`} tip={tip} onClick={() => props.onPress(designRect(mover.current))} style={{ ...ROUND, borderRadius: "50%", width: "100%", height: "100%", cursor: "grab" }}>
        <span ref={mover} style={{ display: "inline-flex" }}>
          <span style={{ display: "inline-flex", filter: `drop-shadow(0 0 9px var(--game-${colour}))`, ...(pace > 0 ? { animation: `pg-stone-stands ${3 + nth * 0.45}s ease-in-out infinite` } : {}) }}>
            <Stone colour={colour} size={at.w} />
          </span>
        </span>
      </UiButton>
    </span>
  );
}

/** Over the last place filled: a press empties it. As large as a finger, round a stone that is not. */
function TakeBack(props: { readonly colour: Colour; readonly nth: number; readonly at: Rect; readonly onPress: () => void }) {
  const { at } = props;
  const s = Math.max(44, at.w);
  return <UiButton control={`stone-${props.nth - 1}`} label={`Stone ${props.nth}, ${COLOUR_WORD[props.colour]}. Press to empty it.`} onClick={props.onPress} style={{ ...ROUND, position: "absolute", left: at.x + at.w / 2 - s / 2, top: at.y + at.h / 2 - s / 2, width: s, height: s, borderRadius: "50%", zIndex: 4, cursor: "pointer" }}>{null}</UiButton>;
}

/** A stone under way. */
function Flown(props: { readonly flight: Flight; readonly size: number; readonly pace: number; readonly onOver: () => void }) {
  const { from, to, into, hole, colour } = props.flight;
  const el = useRef<HTMLSpanElement>(null);
  const home = about({ x: from.x + from.w / 2, y: from.y + from.h / 2 }, props.size);
  useLayoutEffect(() => {
    if (el.current === null) return;
    const goes = swim(el.current, home, from, to, { ms: goesMs(props.pace) * (into === "hole" ? 1.35 : 1), ease: "in", tilt: into === "hole" ? 90 : 0, under: into === "sand" });
    goes.onfinish = () => {
      if (into === "hole") nudge(document.querySelector(`[data-hole="${hole}"]`), props.pace);
      if (into !== "sand") landed(into === "hole" ? "pool" : "shows");
      props.onOver();
    };
    return () => goes.cancel();
  }, []);
  return (
    <span ref={el} aria-hidden="true" data-stone-flies={into} style={{ position: "absolute", left: home.x, top: home.y, zIndex: "var(--z-flight)", pointerEvents: "none", display: "inline-flex" }}>
      <Stone colour={colour} size={props.size} />
    </span>
  );
}

/** A stone once it has its colour, among her sources. */
export function StoneToken(props: { readonly colour: Colour; readonly size: number; /** Which of hers it is. */ readonly nth: number; /** Part of a larger anchor of words. */ readonly quiet: boolean }) {
  const word = COLOUR_WORD[props.colour];
  const tip = useTip({ title: `${word[0]!.toUpperCase()}${word.slice(1)} stone`, line: `One ${word} mana every turn of this fight.` }, { page: THING.term(TERM.stones) });
  return (
    <span {...(props.quiet ? {} : tip)} role="img" data-stone-at={props.nth} aria-label={`${word} stone`} style={{ display: "inline-flex" }}>
      <Stone colour={props.colour} size={props.size} />
    </span>
  );
}
