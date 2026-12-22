// The page over the water: what is said in numbers, and what can be taken hold of (the owner, 2026-12-21: "if we have a
// detailed combat overlay, there should be a toggle for it or you have to hover over to see what exactly will happen").
// Always in sight: each creature's power and toughness, Maren's life and the hunter's as they are and as this turn leaves
// them, the food the same way, and what the hunt eats. With MATH on, or for the one thing under the pointer: what each
// creature that lives takes, what each strike lands, what each of hers strikes for and the parts of it, and the order the
// guards are met in. Every number is the engine's (board.ts); each rides on its animal (live.ts).
//
// A fish is put where it is to act, three ways with one result: dragged there; tapped or clicked, and then the place; or
// taken by a key (its number) and the place named by another (fight.tsx `fightKeys`).

import type { CSSProperties, PointerEvent as ReactPointer, ReactNode } from "react";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import type { Statuses } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Rect, Send, StatusChip } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { swallowReleaseClick } from "../../../../packages/shell/src/ui/click.ts";
import { Glyph, useGlyphTitle } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { IntentChipView } from "../../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { TipProps } from "../../../../packages/shell/src/ui/Tip.tsx";
import { tips, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { fallLine, foeLine, followerLine, heroLine, reachLine, withLine } from "../after.tsx";
import { bodyLine, kinLine } from "../body.tsx";
import type { GlyphName, Model, OrderChoice, Shape, TurnView } from "../shape.tsx";
import { CONTROL, DROP, FIG, KEY, THING, VALUE, ZONE } from "../shape.tsx";
import { TERM, besideLanes, statusChips, statusLine, termShort } from "../table.tsx";
import { game } from "../../content/index.ts";
import { BLOCK_WHY } from "../../mechanics/fall/observe.ts";
import type { Board, Fish, Kin, Lane } from "./board.ts";
import { sameOrder } from "./hold.ts";
import { live, placed } from "./live.ts";
import type { Measure, Pt } from "./measure.ts";
import { along, letter, lifeBox, lifeLeft } from "./measure.ts";
import { DOOM, LOSS, PLATE } from "./skin-paint.ts";
import type { Pin } from "./pins.ts";
import { plateH, restPins } from "./pins.ts";
import type { LaneWay, Rest } from "./stand.ts";
import { fishSize, guardSpot, hunterSize, hunterTag, kinSize, lies, restOf } from "./stand.ts";

const order = (word: string, term: string) => ({ word, term, line: () => termShort(term) });
/** Each thing a fish may be put to do: the place's word, and its term's own sentence (LN2087). */
export const ORDER: Readonly<Record<OrderChoice["kind"], ReturnType<typeof order>>> = {
  s: order("Attack", TERM.strike),
  g: order("Guard", TERM.guard),
  e: order("Eat", TERM.eat),
  t: order("Tend", TERM.tendOrder),
  w: order("Wait", TERM.wait),
};

/** The fish held now, as the live store says it: whose, and the order it would take. */
export function useHeld(): { readonly follower: number; readonly order: OrderChoice } | null {
  const said = useSyncExternalStore(live.subscribe, live.held, () => "");
  if (said === "") return null;
  const [id, kind, guards] = said.split("|") as [string, OrderChoice["kind"], string];
  return { follower: Number(id), order: kind === "g" ? { kind, guards: guards === "h" ? "h" : Number(guards) } : { kind } };
}
export const useMath = (): boolean => useSyncExternalStore(live.subscribe, live.mathOn, live.mathOn);

type Props = {
  readonly m: Model;
  readonly send: Send<Shape>;
  readonly board: Board;
  readonly stage: Rect;
  readonly measure: Measure;
  readonly turn: TurnView | null;
  /** The held card's plays: which foes it can go to, and, picked up by a press, the key that plays it there. */
  readonly aimed: ReadonlySet<number>;
  /** The drop the held card is over. */
  readonly over: string | null;
  readonly aim: { readonly name: string; readonly keys: ReadonlyMap<number, ActionKey> } | null;
};

/** An element that rides on the animals: at its place at rest until the stage moves it. */
function Pinned(props: { readonly name: string; readonly at: Pin | undefined; readonly k: number; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string | undefined>>; readonly children?: ReactNode }) {
  if (props.at === undefined) return null;
  return (
    <div ref={live.pin(props.name)} {...props.attrs} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", ...props.style, transform: placed(props.at, props.k) }}>
      {props.children}
    </div>
  );
}

const PILL: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", fontWeight: 800, lineHeight: 1, fontVariantNumeric: "tabular-nums", boxSizing: "border-box" };

/** The sign on a number a hidden strike may change: a question, with which way it may go where that is known ("−?"). */
const Doubt = (props: { readonly size: number; readonly way?: "−" | "+" }) => (
  <span data-doubt={props.way ?? ""} style={{ display: "inline-flex", alignItems: "center" }}>
    {props.way}
    <Glyph name="hidden" size={Math.round(props.size)} />
  </span>
);

/** A creature's power and toughness, as a Magic card says them. Bright where it is more than printed, in the colour of loss where less. */
function Plate(props: { readonly fig: string; readonly p: { readonly power: number; readonly toughness: number; readonly powerIs: string; readonly toughnessIs: string }; readonly hers: boolean; readonly size: number; readonly fields: { readonly power: string; readonly toughness: string }; readonly doomed: boolean; readonly children?: ReactNode }) {
  const { p, size } = props;
  const tone = (is: string): string => (is === "more" ? "var(--game-glow)" : is === "less" ? LOSS : "var(--paper)");
  return (
    <span data-plate-of={props.fig} data-body={`${p.power}/${p.toughness}`} data-dies={props.doomed ? "" : undefined} className="display" style={{ ...PILL, position: "relative", height: Math.round(size * 1.46), padding: `0 ${Math.round(size * 0.46)}px`, gap: 1, borderRadius: size, fontSize: size, background: props.doomed ? DOOM : "var(--ink)", color: "var(--paper)", border: `2px solid ${props.doomed ? LOSS : props.hers ? "var(--line)" : "var(--game-hunt)"}` }}>
      <span data-value-of={props.fields.power} style={{ color: tone(p.powerIs) }}>{p.power}</span>
      <span aria-hidden="true">/</span>
      <span data-value-of={props.fields.toughness} style={{ color: tone(p.toughnessIs) }}>{p.toughness}</span>
      {props.children}
    </span>
  );
}

/** A number on the water: what is lost in the colour of loss, what the hunter loses in its own. */
function Tag(props: { readonly size: number; readonly tone: "loss" | "hunt" | "strike" | "plain"; readonly field?: string; readonly children: ReactNode; readonly attrs?: Readonly<Record<string, string>> }) {
  const look: CSSProperties = props.tone === "loss" ? { background: LOSS, color: "var(--ink)", borderColor: "var(--ink)" } : props.tone === "hunt" ? { background: "var(--game-hunt)", color: "var(--ink)", borderColor: "var(--ink)" } : props.tone === "strike" ? PLATE.strike : { background: "var(--ink)", color: "var(--paper)", borderColor: "var(--line)" };
  return (
    <span {...props.attrs} data-value-of={props.field} className="display" style={{ ...PILL, height: Math.round(props.size * 1.42), minWidth: Math.round(props.size * 1.42), gap: 3, padding: `0 ${Math.round(props.size * 0.4)}px`, borderRadius: props.size, border: "2px solid", fontSize: props.size, ...look }}>
      {props.children}
    </span>
  );
}

/**
 * A life: the heart, what it is, and what this turn leaves of it ("62 → 54"), the piece about to go already loose in the
 * bar. `after` equal to `now` says the one number. What a dark strike will take is not known and says so: "90 −?", or
 * "90 → 88 −?" with what is known before it, never an arrow to the same number (Pelagic's screen, 2026-12-22: "90 → 90"
 * stood there, and the strike took 14).
 */
function Life(props: { readonly fig: string; readonly at: Pt; readonly u: Measure; readonly now: number; readonly after: number; readonly most: number; readonly hers: boolean; readonly doubt: boolean; /** How many statuses stand on it. */ readonly marks: number; readonly tip: Record<string, unknown>; readonly children?: ReactNode }) {
  const { u, now, after, most } = props;
  const size = letter(u, 27, 15);
  const box = lifeBox(u, { moves: after !== now, doubt: props.doubt, marks: props.marks });
  const { w, h } = box;
  const left = lifeLeft(u, props.at.x, box, props.hers);
  const col = props.hers ? "var(--game-hers)" : "var(--game-hunt)";
  const keep = Math.max(0, Math.min(now, after));
  const pct = (n: number): string => `${(100 * Math.max(0, Math.min(1, n / Math.max(1, most)))).toFixed(1)}%`;
  return (
    <div {...props.tip} data-plate-of={props.fig} data-after-of={props.fig} style={{ position: "absolute", left, top: props.at.y * u.k - h / 2, width: w, minHeight: h, display: "flex", alignItems: "center", gap: Math.round(size * 0.3), padding: `0 ${Math.round(size * 0.42)}px`, boxSizing: "border-box", background: "var(--ink)", color: "var(--paper)", border: `2px solid ${props.hers ? "var(--line)" : "var(--game-hunt)"}`, borderRadius: Math.round(h * 0.32), pointerEvents: "auto" }}>
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.24), fontSize: size, fontWeight: 800, lineHeight: 1, fontVariantNumeric: "tabular-nums", flex: "none", whiteSpace: "nowrap" }}>
        <span style={{ color: col, display: "inline-flex" }}><Glyph name="health" size={Math.round(size * 0.82)} /></span>
        <span data-value-of={valueField.hp(props.fig)}>{now}</span>
        {after !== now && (
          <span data-after="after" style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.2), color: after < now ? LOSS : "var(--paper)" }}>
            <span aria-hidden="true" style={{ fontWeight: 600 }}>→</span>
            <span data-value-of={props.hers ? VALUE.hpAfter : VALUE.foeAfter(Number(props.fig.slice(1)))}>{after}</span>
          </span>
        )}
        {props.doubt && <span style={{ color: LOSS }}><Doubt size={size * 0.8} way="−" /></span>}
      </span>
      <span aria-hidden="true" style={{ position: "relative", flex: "1 1 20px", minWidth: 20, height: Math.round(h * 0.42), borderRadius: 99, background: PLATE.bar, overflow: "hidden", border: `1.4px solid ${col}` }}>
        <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pct(now), background: PLATE.going(col), opacity: 0.9, transition: "width .25s" }} />
        <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pct(keep), background: col, transition: "width .25s", boxShadow: PLATE.shine }} />
        {/* How much of it the dark will take cannot be seen. */}
        {props.doubt && <span data-dark="" style={{ position: "absolute", left: `calc(${pct(keep)} * 0.45)`, top: 0, bottom: 0, width: `calc(${pct(keep)} * 0.55)`, background: PLATE.dark }} />}
      </span>
      {props.children}
    </div>
  );
}

/** A player's statuses, on its life: each its mark and its count, with its own words on a desk (a phone's are the life's). */
function Held(props: { readonly fig: string; readonly statuses: Partial<Statuses>; readonly size: number }) {
  return (
    <>
      {statusChips(props.statuses as Statuses).map((c) => (
        <HeldChip key={c.glyph} fig={props.fig} chip={c} size={props.size} />
      ))}
    </>
  );
}

function HeldChip(props: { readonly fig: string; readonly chip: StatusChip; readonly size: number }) {
  const { chip: c, size } = props;
  const phone = useForm() === "phone";
  const tip = useTip({ title: useGlyphTitle(c.glyph), line: c.tip });
  return (
    <span {...(phone ? {} : tip)} data-status-of={props.fig} data-status={c.glyph} data-status-count={c.shown} className="display" style={{ display: "inline-flex", alignItems: "center", flex: "none", fontSize: size, fontWeight: 700, lineHeight: 1 }}>
      <Glyph name={c.glyph} size={Math.round(size * 1.15)} />
      {c.shown === "none" ? null : <span>{c.shown === "adds" ? `+${c.n}` : c.n}</span>}
    </span>
  );
}

/** Small marks beside a creature's numbers: what holds it now. */
const marksOf = (k: Kin): readonly GlyphName[] => [...(k.dazzled ? (["dazzled"] as const) : []), ...(k.grabbed ? (["grabbed"] as const) : [])];

// ---- the hand on a fish ----------------------------------------------------------------------------------------------------

/** The pointer's place on the water, in the stage's units. */
function onWater(el: Element | null, e: { readonly clientX: number; readonly clientY: number }, m: Measure): Pt {
  const r = el?.getBoundingClientRect() ?? { left: 0, top: 0, width: m.W, height: m.H };
  return { x: ((e.clientX - r.left) / (r.width || 1)) * m.W, y: ((e.clientY - r.top) / (r.height || 1)) * m.H };
}

/** How far a press moves before the fish goes with it, in CSS px; how high it rides over a finger, in units. */
const MOVED = 7;
const OVER_FINGER = 56;
const overFinger = (m: Measure): number => OVER_FINGER / Math.max(0.4, m.k * 2);
/** How long a finger rests on a fish before it is reading it and not picking it up, in ms. */
const READS = 420;

export function Water(props: Props) {
  const { m, board: b, stage, measure: u, turn: t } = props;
  const phone = useForm() === "phone";
  const water = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const math = useMath();
  const pick = b.planning ? m.local.pick : null;
  const may = (fish: number, order: OrderChoice): boolean => (t?.choices[fish] ?? []).some((c) => c.key !== null && sameOrder(c.order, order));

  // The scene takes what the page draws, before the browser paints either.
  useLayoutEffect(() => {
    live.show(b, u, (fish, order) => (latest.current.turn?.choices[fish] ?? []).some((c) => c.key !== null && sameOrder(c.order, order)), m.shell.settings.speed === "instant");
  });
  useLayoutEffect(() => () => live.leave(), []);
  // A fish picked up by a tap or a key is in the hand until it is put down.
  useLayoutEffect(() => {
    const hand = live.scene?.hand ?? null;
    if (pick !== null && hand?.id !== pick) live.take(pick, null, { touch: phone, stuck: true });
    else if (pick === null && hand?.stuck === true) live.drop(true);
  }, [pick]);

  /** Gives a fish its order, by the key the engine offers now. */
  const give = (fish: number, order: OrderChoice): void => {
    const { m: now, send } = latest.current;
    const key = KEY.order(fish, order);
    // Put down first, so an UNDO of the order finds an empty hand (the store gives back what the page held before a step).
    if (now.local.pick !== null) send({ kind: "local", msg: { t: "pick", follower: null } });
    if (now.legal.some((l) => l.key === key)) send({ kind: "act", key });
  };

  const grab = (f: Fish) => (e: ReactPointer<HTMLElement>): void => {
    if (e.button !== 0 || !e.isPrimary || !latest.current.board.planning || latest.current.m.shell.replayKind === "other") return;
    const touch = e.pointerType !== "mouse";
    const from = onWater(water.current, e, u);
    const a = live.scene?.actor(f.fig);
    if (a === undefined) return;
    const off = { x: a.x - from.x, y: a.y - from.y };
    const start = { x: e.clientX, y: e.clientY, at: performance.now() };
    let moved = false;
    if (!touch) tips.lifted(e.pointerId);
    live.take(f.id, { x: a.x, y: a.y }, { touch, stuck: false });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // A pointer the browser no longer knows (a script's event): its moves still come to the window.
    }
    const carry = (ev: { readonly clientX: number; readonly clientY: number }): void => {
      const p = onWater(water.current, ev, latest.current.measure);
      // It hangs from the pointer where it was taken, and comes to it; under a finger it rides above, so it can be seen.
      const t0 = Math.min(1, (performance.now() - start.at) / 220);
      live.carry({ x: p.x + off.x * (1 - 0.6 * t0), y: p.y + off.y * (1 - 0.6 * t0) - (touch ? t0 * overFinger(u) : 0) });
    };
    const move = (ev: PointerEvent): void => {
      if (ev.pointerId !== e.pointerId) return;
      if (!moved && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < MOVED) return;
      if (!moved) tips.lifted(e.pointerId);
      moved = true;
      carry(ev);
    };
    const stop = (): void => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", lost, true);
      window.removeEventListener("blur", lost);
      window.removeEventListener("keydown", escape, true);
    };
    const up = (ev: PointerEvent): void => {
      if (ev.pointerId !== e.pointerId) return;
      stop();
      swallowReleaseClick();
      if (!moved) {
        // A tap or a click takes it up, and the next puts it down; a finger that rested on it was reading it.
        live.drop(true);
        if (touch && performance.now() - start.at > READS) return;
        latest.current.send({ kind: "local", msg: { t: "pick", follower: latest.current.m.local.pick === f.id ? null : f.id } });
        return;
      }
      carry(ev);
      const let_go = live.drop();
      if (let_go !== null) give(let_go.fish, let_go.order);
    };
    const lost = (): void => {
      stop();
      live.drop(true);
    };
    const escape = (ev: KeyboardEvent): void => {
      if (ev.key !== "Escape") return;
      ev.stopPropagation();
      lost();
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", lost, true);
    window.addEventListener("blur", lost);
    window.addEventListener("keydown", escape, true);
  };

  /** With a fish picked up: the next press on the water puts it there, or takes up the fish it lands on. */
  const placeIt = (e: ReactPointer<HTMLElement>): void => {
    if (pick === null || e.button !== 0) return;
    e.preventDefault();
    const p = onWater(water.current, e, u);
    live.carry(p);
    // The seabed and a lane are small and soon full: a press there puts the fish there, whoever stands in it already.
    const small = live.scene?.hand?.order.kind ?? "w";
    const crowdedPlace = small === "e" || small === "t" || small === "g";
    const other = crowdedPlace ? undefined : latest.current.board.fish.find((f) => {
      const a = live.scene?.actor(f.fig);
      const pad = e.pointerType === "mouse" ? 4 : 14;
      return f.id !== pick && a !== undefined && Math.abs(p.x - a.x) < a.w * 0.45 + pad && Math.abs(p.y - a.y) < a.h * 0.5 + pad;
    });
    if (other !== undefined) {
      live.drop(true);
      latest.current.send({ kind: "local", msg: { t: "pick", follower: other.id } });
      return;
    }
    const d = live.drop();
    if (d !== null) give(d.fish, d.order);
  };

  const rest: Rest = restOf(b, u, live.spots, live.scene?.hand?.id ?? null);
  const pinsAt = restPins(b, u, rest);
  const pin = (key: string): Pin | undefined => pinsAt.get(key);
  const k = u.k;
  const size = letter(u, 20, 13);
  const small = letter(u, 16, 11.5);
  const ways = [...rest.ways.values()];
  const names = new Map(b.fish.map((f) => [f.id, f.name]));
  const foeName = (uid: number): string => b.kin.find((x) => x.uid === uid)?.name ?? b.hunter?.name ?? "the hunter";
  const after = b.outcome?.after ?? null;
  const heldId = live.scene?.hand?.id ?? null;
  const picked = pick === null ? undefined : b.fish.find((f) => f.id === pick);

  return (
    <div
      ref={water}
      data-region="water"
      data-verdict={b.verdict ?? undefined}
      onPointerMove={(e) => {
        if (pick !== null && e.pointerType === "mouse") live.carry(onWater(water.current, e, u));
      }}
      style={{ ...at(stage), overflow: "hidden", pointerEvents: "none", touchAction: "none" }}
    >
      {/* Where a held fish may be let go, each as its own box: read by a drag's test, and by a screen reader through its button. */}
      {b.fish.length > 0 && placesOf(b, u, ways, rest).map((q) => {
        // On a phone, where the finger that carries it there goes: the fish rides above it.
        const y = phone ? Math.min(u.H - 20 - q.rect.h / 2, q.rect.y + overFinger(u)) : q.rect.y;
        return <div key={q.drop} data-drop={q.drop} aria-hidden="true" style={{ ...at(scaled({ ...q.rect, y }, k)), pointerEvents: "none" }} />;
      })}

      {/* No card of words stands over Maren, or over what is about to land on her (Tip.tsx `placeTip`). */}
      <div data-tip-clear="" aria-hidden="true" style={{ ...at(scaled({ x: u.maren.x - 130, y: u.maren.y - 120, w: u.marenBar.x - u.maren.x + 480, h: 230 }, k)), pointerEvents: "none" }} />

      {/* The foes: what a card is dropped or pressed on, and what is read of them. */}
      {b.hunter !== null && <HunterAnchor {...props} pin={pin(`fig:${b.hunter.fig}`)} />}
      {b.kin.map((x) => (
        <KinAnchor key={x.uid} {...props} kin={x} pin={pin(`fig:${x.fig}`)} name={(id) => names.get(id) ?? "a follower"} />
      ))}

      {/* Her fish. */}
      {b.fish.map((f, i) => (
        <FishAnchor key={f.id} f={f} pin={pin(`fig:${f.fig}`)} k={k} phone={phone} planning={b.planning} line={[heldLine(b, f), after === null ? null : followerLine(after, f.id, foeName)].filter((x) => x !== null).join(" ")} n={i + 1} picked={pick === f.id} onDown={grab(f)} onPick={() => props.send({ kind: "local", msg: { t: "pick", follower: pick === f.id ? null : f.id } })} />
      ))}

      {/* The next press puts the fish picked up where it lands. */}
      {pick !== null && <div data-region="places" onPointerDown={placeIt} style={{ position: "absolute", inset: 0, pointerEvents: "auto", cursor: "grabbing", zIndex: 6 }} />}
      {picked !== undefined &&
        placesOf(b, u, ways, rest)
          .filter((q) => may(picked.id, q.order) && !sameOrder(q.order, t?.draft.orders.find((o) => o.follower === picked.id) ?? { kind: "w" }))
          .map((q) => <PlaceButton key={q.drop} fish={picked} order={q.order} rect={scaled(q.rect, k)} onPlaced={() => props.send({ kind: "local", msg: { t: "pick", follower: null } })} foe={q.order.kind === "g" ? foeName(b.lanes.find((l) => l.ref === q.order.guards)?.foe ?? 0) : null} />)}

      {/* What each strike is, at the foe that throws it; what it lands on her, at its end. */}
      {ways.map((w) => (
        <LaneNumbers key={String(w.lane.ref)} way={w} u={u} k={k} size={size} small={small} math={math} board={b} name={(id) => names.get(id) ?? "A follower"} />
      ))}

      {/* The food: what lies there, and what this turn leaves. */}
      <Heap board={b} m={u} size={size} />

      {/* Every creature's numbers. */}
      {b.kin.map((x) => (
        <Pinned key={x.uid} name={`plate:${x.fig}`} at={pin(`plate:${x.fig}`)} k={k} style={{ zIndex: 3 }}>
          <Plate fig={x.fig} p={x.plate} hers={false} size={size} doomed={x.dies !== null} fields={{ power: VALUE.kinPower(x.uid), toughness: valueField.hp(x.fig) }}>
            {x.ate > 0 && (
              <span data-after="eats" style={{ display: "inline-flex", alignItems: "center", gap: 1, marginLeft: 4, color: "var(--game-glow)", fontSize: Math.round(size * 0.86) }}>
                <Glyph name="eat" size={Math.round(size * 0.86)} />+<span data-value-of={VALUE.foeEats(x.uid)}>{x.ate}</span>
              </span>
            )}
            {math && !b.playing && x.dies === null && x.takes > 0 && <Note side="right"><Tag size={small} tone="hunt" field={VALUE.foeLoses(x.uid)}>−{x.takes}</Tag></Note>}
            {marksOf(x).map((g) => <span key={g} data-status-of={x.fig} data-status={g} data-status-count="none" style={{ marginLeft: 3, display: "inline-flex" }}><Glyph name={g} size={Math.round(size * 0.9)} /></span>)}
          </Plate>
        </Pinned>
      ))}
      {b.fish.map((f) => (
        <Pinned key={f.id} name={`plate:${f.fig}`} at={pin(`plate:${f.fig}`)} k={k} style={{ zIndex: 3 }}>
          <Plate fig={f.fig} p={f.plate} hers size={size} doomed={f.dies !== null} fields={{ power: f.ate > 0 ? VALUE.powerThen(f.id) : VALUE.power(f.id), toughness: f.ate > 0 ? VALUE.toughnessThen(f.id) : VALUE.toughness(f.id) }}>
            {!b.playing && (math || heldId === f.id) && <FishNote f={f} board={b} size={small} />}
            {f.doubt && <span style={{ marginLeft: 3, display: "inline-flex" }}><Doubt size={size * 0.8} /></span>}
          </Plate>
        </Pinned>
      ))}

      {/* The working: MATH on, or the one fish in the hand. */}
      {!b.playing && b.fish.map((f) => (math || heldId === f.id) && <FishMath key={f.id} f={f} at={pin} k={k} size={small} />)}
      <MarenLife m={m} board={b} u={u} />
      {b.hunter !== null && <HunterLife board={b} u={u} />}
    </div>
  );
}

const scaled = (r: Rect, k: number): Rect => ({ x: r.x * k, y: r.y * k, w: r.w * k, h: r.h * k });

/** Every place a fish can be put now, in units: the attack zone, behind Maren, the seabed's two halves (or all of it for the one way there), a spot in each lane. */
function placesOf(b: Board, m: Measure, ways: readonly LaneWay[], rest: Rest): { readonly drop: string; readonly order: OrderChoice; readonly rect: Rect }[] {
  const box = (cx: number, cy: number, w: number, h: number): Rect => ({ x: cx - w / 2, y: cy - h / 2, w, h });
  const out: { drop: string; order: OrderChoice; rect: Rect }[] = [];
  const add = (order: OrderChoice, rect: Rect): void => void out.push({ drop: DROP.place(order), order, rect });
  add({ kind: "s" }, { x: m.zone.l, y: m.zone.t, w: m.zone.r - m.zone.l, h: m.zone.b - m.zone.t });
  add({ kind: "w" }, box(m.wait.x - 10, m.wait.y, m.wait.rx * 1.5, m.wait.ry * 1.7));
  add({ kind: "e" }, box(m.food.x - 116, m.food.y - 14, 200, 92));
  add({ kind: "t" }, box(m.food.x + 116, m.food.y - 14, 200, 92));
  for (const w of ways) if (!w.lane.hidden) {
    const n = b.fish.filter((f) => (f.pulled ?? (f.order.kind === "g" ? f.order.guards : null)) === w.lane.ref && rest.figures.has(f.fig)).length;
    const q = guardSpot(w, n, n + 1, m);
    add({ kind: "g", guards: w.lane.ref }, box(q.x, q.y, 130, w.rows > 4 ? 40 : 64));
  }
  return out;
}

/** A place named, for the keys and for one who hears the page: Enter puts the fish there; coming to it shows what would happen. */
function PlaceButton(props: { readonly fish: Fish; readonly order: OrderChoice; readonly rect: Rect; readonly foe: string | null; readonly onPlaced: () => void }) {
  const { order } = props;
  const o = ORDER[order.kind];
  const tip = useTip({ title: props.foe === null ? o.word : `${o.word} ${props.foe}`, line: o.line() }, { page: THING.term(o.term) });
  return (
    <span onFocus={() => live.over(order)} style={{ display: "contents" }}>
      <ActionButton keyboardOnly onPressed={props.onPlaced} actionKey={KEY.order(props.fish.id, order)} control={CONTROL.place(order)} tip={tip} style={{ ...at(props.rect), minWidth: 0, minHeight: 0, padding: 0, background: "transparent", border: "none", borderRadius: 40, pointerEvents: "none", zIndex: 7 }}>
        {null}
      </ActionButton>
    </span>
  );
}

/** A tooltip's handlers with the page's own beside them. */
function besides(tip: TipProps, more: Partial<Pick<TipProps, "onPointerEnter" | "onPointerLeave" | "onPointerDown" | "onFocus" | "onBlur">>): TipProps {
  const out: Record<string, unknown> = { ...tip };
  for (const [name, fn] of Object.entries(more) as [string, (e: unknown) => void][]) {
    const was = (tip as unknown as Record<string, ((e: unknown) => void) | undefined>)[name];
    out[name] = (e: unknown) => {
      was?.(e);
      fn(e);
    };
  }
  return out as unknown as TipProps;
}

/** Who meets a fish and why, in words: the kin that will hold it, by the block's own reason, or a Beckon that drags it. */
function heldLine(b: Board, f: Fish): string | null {
  const by = b.kin.find((k) => k.holds?.fish === f.id);
  if (by !== undefined) return `${by.name} blocks it: ${BLOCK_WHY[by.holds!.why]}.`;
  return f.pulled === null ? null : "A Beckon strike pulls it in front of Maren.";
}

/** A follower's page: its card's, or the follower's term for one that is no card of the pack (a kit piece). */
const followerPage = (kind: string): string => ((game.content.cards as Readonly<Record<string, unknown>>)[kind] === undefined ? THING.term(TERM.follower) : THING.card(kind));

const bare: CSSProperties = { display: "block", minWidth: 0, minHeight: 0, padding: 0, margin: 0, background: "transparent", border: "none", borderRadius: 24, pointerEvents: "auto" };

function FishAnchor(props: { readonly f: Fish; readonly pin: Pin | undefined; readonly k: number; readonly phone: boolean; readonly planning: boolean; readonly line: string; readonly n: number; readonly picked: boolean; readonly onDown: (e: ReactPointer<HTMLElement>) => void; readonly onPick: () => void }) {
  const { f, k } = props;
  // A little more than a tap on a phone: a fish set to guard is small, and is picked up again (2026-12-22).
  const tap = props.phone ? PHONE.tap + 8 : 34;
  const line = [bodyLine(f.view), f.fresh ? "It joined this turn, so it may only guard or wait." : "", props.line].filter((x) => x !== "").join(" ");
  const tip = besides(useTip({ title: f.name, line }, { page: followerPage(f.view.kind) }), {
    onPointerDown: props.onDown,
    onPointerEnter: (e) => e.pointerType === "mouse" && live.hover(f.id),
    onPointerLeave: (e) => e.pointerType === "mouse" && live.hover(null),
    onFocus: () => live.hover(f.id),
    onBlur: () => live.hover(null),
  });
  const size = fishSize(f);
  const card: Record<string, string> = f.view.card === null ? {} : { "data-card-uid": String(f.view.card), "data-card-zone": ZONE.floor };
  return (
    <Pinned name={`fig:${f.fig}`} at={props.pin} k={k} style={{ zIndex: 2 }}>
      <button
        type="button"
        {...tip}
        {...card}
        data-control={CONTROL.follower(f.id)}
        data-figure-of={f.fig}
        data-order={f.order.kind}
        data-selected={props.picked ? "true" : undefined}
        aria-pressed={props.picked}
        aria-label={`${f.name}, ${f.plate.power}/${f.plate.toughness}, ${ORDER[f.order.kind].word.toLowerCase()}${f.dies === null ? "" : ", dies"}. Key ${props.n}.`}
        onClick={(e) => e.detail === 0 && props.planning && props.onPick()}
        style={{ ...bare, width: Math.max(tap, size.w * k), height: Math.max(tap, size.h * k), cursor: props.planning ? "grab" : "default", touchAction: "none", outline: "none" }}
      />
    </Pinned>
  );
}

/** A foe as something to read, to drop a card on, or, with a card picked up, to press. */
function FoeAnchor(props: { readonly fig: string; readonly uid: number; readonly name: string; readonly page: string; readonly line: string; readonly w: number; readonly h: number; readonly pin: Pin | undefined; readonly k: number; readonly aimed: boolean; /** The held card is over it. */ readonly on: boolean; readonly aim: { readonly name: string; readonly key: ActionKey } | null; readonly pinned?: boolean }) {
  const { aim } = props;
  const tip = useTip({ title: props.name, line: props.line }, { page: props.page });
  const at_ = useTip({ title: props.name, line: aim === null ? "" : `Press to play ${aim.name} on ${props.name}.` });
  const size = { width: props.w, height: props.h };
  // A card held over the water lights whoever it can go to.
  const glow: CSSProperties = props.aimed ? { ...PLATE.aimed, ...(props.on ? PLATE.landing : {}), borderRadius: "46%" } : {};
  return (
    <Pinned name={`fig:${props.fig}`} at={props.pin} k={props.k} style={{ zIndex: 1 }} attrs={{ "data-drop": DROP.foe(props.uid), "data-aimed": props.aimed ? "" : undefined }}>
      {aim !== null ? (
        <ActionButton actionKey={aim.key} tip={at_} control="aim-at" attrs={{ tabIndex: "-1", "data-figure-of": props.fig }} style={{ ...bare, ...size, ...glow, cursor: "pointer" }}>
          {null}
        </ActionButton>
      ) : (
        <div {...tip} role="img" aria-label={props.name} data-figure-of={props.fig} style={{ ...bare, ...size, ...glow, boxSizing: "border-box" }} />
      )}
    </Pinned>
  );
}

type AnchorProps = Props & { readonly pin: Pin | undefined };
const aimOn = (p: Props, uid: number): { readonly name: string; readonly key: ActionKey } | null => {
  const key = p.aim?.keys.get(uid);
  return key === undefined || p.aim === null ? null : { name: p.aim.name, key };
};

function KinAnchor(props: AnchorProps & { readonly kin: Kin; readonly name: (id: number) => string }) {
  const { kin: x, board: b, measure: u } = props;
  const after = b.outcome?.after ?? null;
  const said = (id: string): string => ` ${statusLine(id)}`;
  const next = x.does === "hidden" ? " Its next move is hidden." : x.foe.intent === null ? "" : ` Next: ${x.foe.intent.text}.`;
  const line = withLine(
    `A kin, ${bodyLine(x.view)} ${x.view.stings ? `It stings: ${termShort(TERM.stings).toLowerCase()} ` : ""}${kinLine({ ...x.view, blocks: x.holds === null ? null : { striker: x.holds.fish, why: x.holds.why } }, props.name)}${x.dazzled ? said("dazzled") : ""}${x.grabbed ? said("grabbed") : ""}${next}`,
    after === null ? null : [reachLine(after, x.uid, (id) => props.name(id)), foeLine(after, x.uid, false)].filter((q) => q !== null).join(" ") || null,
  );
  // One that lies turned is as wide as it was high: what lights it round a held card, and takes the press, stands as it
  // does (Pelagic's screen, 2026-12-22: the rings lay flat across upright squid, over one another).
  const body = kinSize(x);
  const size = lies(x) ? { w: body.h, h: body.w } : body;
  const tap = u.phone ? PHONE.tap : 34;
  return <FoeAnchor fig={x.fig} uid={x.uid} name={x.name} page={THING.foe(x.foe.enemy as string)} line={line} w={Math.max(tap, size.w * u.k)} h={Math.max(tap, size.h * u.k)} pin={props.pin} k={u.k} aimed={props.aimed.has(x.uid)} on={props.over === DROP.foe(x.uid)} aim={aimOn(props, x.uid)} />;
}

function HunterAnchor(props: AnchorProps) {
  const { board: b, measure: u } = props;
  const h = b.hunter!;
  const after = b.outcome?.after ?? null;
  const next = h.does === "hidden" ? " Its next move is hidden." : h.foe.intent === null ? "" : ` Next: ${h.foe.intent.text}.`;
  const names = new Map(b.fish.map((f) => [f.id, f.name]));
  const line = withLine(`${termShort(TERM.hunter)} Health ${h.hp} of ${h.max}.${next}`, after === null ? null : [reachLine(after, h.uid, (id) => names.get(id) ?? "A follower"), foeLine(after, h.uid, true)].filter((q) => q !== null).join(" ") || null);
  const size = hunterSize(b);
  return <FoeAnchor fig={h.fig} uid={h.uid} name={h.name} page={THING.foe(h.foe.enemy as string)} line={line} w={size.w * 0.9 * u.k} h={size.h * 0.9 * u.k} pin={props.pin} k={u.k} aimed={props.aimed.has(h.uid)} on={props.over === DROP.foe(h.uid)} aim={aimOn(props, h.uid)} />;
}

const FLAG: Readonly<Record<string, GlyphName>> = { through: "through", beckon: "beckon", gape: "gape", atGlow: "at-glow" };

/**
 * A lane's numbers: at the foe that throws it, what the strike is (always for the hunter's; for a kin only where it is not
 * the power on its plate), with its words as marks; at Maren's end what of it lands on her, with MATH on. Under her ink
 * the strike says what it was and what is left of it.
 */
function LaneNumbers(props: { readonly way: LaneWay; readonly u: Measure; readonly k: number; readonly size: number; readonly small: number; readonly math: boolean; readonly board: Board; readonly name: (id: number) => string }) {
  const { way: w, k, board: b } = props;
  const { lane } = w;
  const after = b.outcome?.after ?? null;
  const kin = b.kin.find((x) => x.uid === lane.foe);
  const line = lane.hidden ? "Its strike is dark: how hard it comes, and what it does, cannot be read." : withLine(termShort(TERM.strikeIntent), after === null ? null : reachLine(after, lane.foe, props.name));
  const tip = useTip({ title: lane.hidden ? "A dark strike" : "Strike", line }, { page: THING.term(lane.hidden ? TERM.dark : TERM.strikeIntent) });
  const from = along(w.way, lane.ref === "h" ? hunterTag(b, props.u) : 34);
  const end = along(w.way, w.way.len - 46);
  const total = lane.amount * lane.times;
  const flags = lane.flags.flatMap((f) => FLAG[f.split(":")[0]!] ?? []);
  const cut = b.ink !== null && !lane.hidden && lane.lands !== total;
  const says = lane.ref === "h" || lane.hidden || lane.times > 1 || flags.length > 0 || cut || (kin !== undefined && kin.view.now.power !== lane.amount);
  const stop: CSSProperties = { position: "absolute", left: 0, top: 0, pointerEvents: "auto", zIndex: 4 };
  const big = lane.ref === "h" ? props.size * 1.16 : props.small;
  return (
    <div data-lane={String(lane.ref)} data-comes={lane.comes ? "" : undefined} style={{ display: "contents" }}>
      {says && (lane.comes || lane.hidden || cut) && b.verdict !== "wins" && (
        <span {...tip} style={{ ...stop, transform: placed(from, k) }}>
          <Tag size={big} tone="strike">
            {lane.hidden ? <Glyph name="hidden" size={Math.round(big * 1.1)} /> : (
              <>
                <span data-strike-of={String(lane.ref)} style={cut ? { textDecoration: "line-through", opacity: 0.75 } : {}}>{lane.times > 1 ? `${lane.times}×${lane.amount}` : lane.amount}</span>
                {cut && <span style={{ marginLeft: 3 }}>{lane.lands}</span>}
                {flags.map((g) => <Glyph key={g} name={g} size={Math.round(big * 0.86)} />)}
              </>
            )}
          </Tag>
        </span>
      )}
      {props.math && !lane.hidden && !b.playing && lane.comes && (
        <span style={{ ...stop, pointerEvents: "none", transform: placed(end, k) }}>
          <Tag size={props.small} tone={lane.reaches > 0 ? "loss" : "plain"} field={VALUE.reaches(lane.foe)}>{lane.reaches > 0 ? `−${lane.reaches}` : "0"}</Tag>
        </span>
      )}
    </div>
  );
}

/** What is said beside a creature's numbers with MATH on, past the end of them. */
function Note(props: { readonly side: "left" | "right"; readonly children: ReactNode }) {
  return <span style={{ position: "absolute", top: "50%", transform: "translateY(-50%)", display: "inline-flex", gap: 3, ...(props.side === "right" ? { left: "calc(100% + 3px)" } : { right: "calc(100% + 3px)" }) }}>{props.children}</span>;
}

/** What a fish that lives takes, and which guard of several it is. */
function FishNote(props: { readonly f: Fish; readonly board: Board; readonly size: number }) {
  const { f, size } = props;
  const lane = props.board.lanes.find((l) => l.guards.some((g) => g.follower === f.id));
  const nth = lane === undefined || lane.guards.length < 2 ? null : lane.guards.findIndex((g) => g.follower === f.id) + 1;
  const takes = f.dies === null ? f.takes : 0;
  if (nth === null && takes === 0) return null;
  return (
    <Note side="right">
      {nth !== null && <Tag size={size} tone="plain" attrs={{ "data-guard-nth": String(nth) }}>{nth}.</Tag>}
      {takes > 0 && <Tag size={size} tone="loss" field={VALUE.takes(f.id)}>−{takes}</Tag>}
    </Note>
  );
}

/** A fish's strike and the parts of it, on its way. */
function FishMath(props: { readonly f: Fish; readonly at: (key: string) => Pin | undefined; readonly k: number; readonly size: number }) {
  const { f, k, size } = props;
  const run = props.at(`run:${f.id}`);
  if (f.strike === null || run === undefined) return null;
  const parts = partsOf(f);
  return (
    <Pinned name={`run:${f.id}`} at={run} k={k} style={{ zIndex: 5 }}>
      <Tag size={size} tone={f.strike.at === "h" ? "hunt" : "plain"}>
        <Glyph name="strike" size={Math.round(size * 0.9)} />
        <span data-value-of={VALUE.strikes(f.id)}>{f.strike.n}</span>
        {parts.length > 1 && <span data-parts="" style={{ fontWeight: 650, fontSize: Math.round(size * 0.82), opacity: 0.92 }}>= {parts.map((x) => `${x.n}${x.word === "" ? "" : ` ${x.word}`}`).join(" + ")}</span>}
      </Tag>
    </Pinned>
  );
}

/** A strike's parts as they are read: the power on its plate, what it eats first, then each of the engine's own (Shoal, a keepsake). */
export function partsOf(f: Pick<Fish, "parts" | "view">): readonly { readonly n: number; readonly word: string }[] {
  const power = f.parts.find((x) => x.by === "power")?.n ?? 0;
  const now = f.view.plate.power;
  const WORD = { shoal: "Shoal", shark: "Lantern Shark", keepsake: "keepsake" } as const;
  return [
    { n: Math.min(now, power), word: "" },
    ...(power > now ? [{ n: power - now, word: "eaten" }] : []),
    ...f.parts.flatMap((x) => (x.by === "power" || x.n === 0 ? [] : [{ n: x.n, word: WORD[x.by] }])),
  ];
}

/** The food on the seabed: what lies there and what this turn leaves, "4 → 11". */
function Heap(props: { readonly board: Board; readonly m: Measure; readonly size: number }) {
  const { board: b, m: u, size } = props;
  const { now, after } = b.food;
  const a = b.outcome?.after ?? null;
  const tip = useTip({ title: "The fall", line: withLine(`${now} food on the seabed. A follower put here eats from it.`, a === null ? null : fallLine(a, now)) }, { page: THING.term(TERM.fall) });
  return (
    <div {...tip} data-zone={ZONE.fall} role="img" aria-label={`The fall: ${now} food`} style={{ position: "absolute", left: 0, top: 0, transform: placed({ x: u.food.x, y: u.food.y + 19 }, u.k), pointerEvents: "auto", zIndex: 3 }}>
      <Tag size={size} tone="plain">
        <span data-value-of={VALUE.fall}>{now}</span>
        {after !== now && (
          <>
            <span aria-hidden="true" style={{ fontWeight: 600, opacity: 0.8 }}>→</span>
            <span data-value-of={VALUE.fallAfter}>{after}</span>
          </>
        )}
        {/* What a dark strike kills falls here too. */}
        {b.doubt && !b.playing && <Doubt size={size * 0.8} way="+" />}
      </Tag>
    </div>
  );
}

function MarenLife(props: { readonly m: Model; readonly board: Board; readonly u: Measure }) {
  const { board: b, u } = props;
  const a = b.outcome?.after ?? null;
  const { hp, max, after, bill } = b.maren;
  const statuses = props.m.view?.encounter?.statuses ?? {};
  // On a desk each status says its own words (`Held`); a phone's marks are too small to tap, so its plate says them.
  const said = u.phone ? statusChips(statuses as Statuses).map((c) => ` ${c.tip}`).join("") : "";
  const tip = useTip({ title: "Maren", line: `${withLine(`Health ${hp} of ${max}.`, a === null || b.verdict === "wins" ? null : heroLine(a, hp, bill))}${said}` });
  const size = letter(u, 27, 15);
  // A dark strike that has landed took what nobody could say: from there on her life is what it is, with no promise beside it.
  const struck = b.playing && b.doubt && hp < after;
  return <Life fig={FIG.hero} at={u.marenBar} u={u} now={hp} after={struck ? hp : after} most={max} hers doubt={b.doubt && !struck} marks={statusChips(statuses as Statuses).length} tip={tip as unknown as Record<string, unknown>}><Held fig={FIG.hero} statuses={statuses} size={Math.round(size * 0.7)} /></Life>;
}

function HunterLife(props: { readonly board: Board; readonly u: Measure }) {
  const { board: b, u } = props;
  const h = b.hunter!;
  const size = letter(u, 27, 15);
  const a = b.outcome?.after ?? null;
  const said = u.phone ? statusChips(h.foe.statuses).map((c) => ` ${c.tip}`).join("") : "";
  const tip = useTip({ title: h.name, line: withLine(`Health ${h.hp} of ${h.max}.${said}`, a === null ? null : foeLine(a, h.uid, true)) }, { page: THING.foe(h.foe.enemy as string) });
  const chips = besideLanes(h.foe);
  // Under his life on a desk; before it on a phone, where his kin stand right under it.
  const kx = u.hunterBar.x * u.k;
  return (
    <>
      <Life fig={h.fig} at={u.hunterBar} u={u} now={h.hp} after={h.after} most={h.max} hers={false} doubt={false} marks={statusChips(h.foe.statuses).length} tip={tip as unknown as Record<string, unknown>}><Held fig={h.fig} statuses={h.foe.statuses} size={Math.round(size * 0.7)} /></Life>
      {chips.length > 0 && (
        <div role="group" data-intent-of={h.fig} aria-label="Intent" style={{ position: "absolute", ...(u.phone ? { left: kx - lifeBox(u, { moves: true, doubt: false, marks: 0 }).w / 2 - 6, top: u.hunterBar.y * u.k, transform: "translate(-100%, -50%)" } : { left: kx, top: u.hunterBar.y * u.k + size * 0.95, transform: "translateX(-50%)" }), display: "flex", gap: 6, pointerEvents: "auto", zIndex: 3 }}>
          {chips.map((c, i) => <IntentChipView key={i} chip={c} u={u.phone ? 0.72 : 0.86} />)}
        </div>
      )}
    </>
  );
}
