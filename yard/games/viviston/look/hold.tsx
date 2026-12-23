// The page after a fight in the new look is the fight gone quiet (asked for so, 2026-12-23). She stands where she stood, and what she caught is in her
// hands: each part that can be had of one wreck, and the wreck itself; the other wrecks wait in hands along her back. A part is pulled to her ribs and is built in, anything of a wreck to
// her mouth is eaten, to her racks is stripped. A press does the same without pulling, and so does a key.

import type { CSSProperties, PointerEvent as Pointed, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { tips } from "../../../packages/shell/src/ui/Tip.tsx";
import type { CardOffer } from "../rules/types.ts";
import { painted, partPicture } from "../client/art.ts";
import { Does, Grip } from "../client/card.tsx";
import { nameOf } from "../client/engine.ts";
import { faceOf } from "../client/face.ts";
import type { Cuff, Reach, Spot } from "../client/fight/arms-types.ts";
import { known, learnt } from "../client/fight/teach.ts";
import { Wreck } from "../client/fight/wreck.tsx";
import { lettersIn } from "../client/fit.ts";
import type { Stand } from "../client/her-layer.tsx";
import { bear, calm, her, placeOf, under } from "../client/her-layer.tsx";
import type { Painted, Pose } from "../client/hold-hand.ts";
import { laidOn, onPage, otherHand, takenBy, turned } from "../client/hold-hand.ts";
import { Box, Mark } from "../client/marks.tsx";
import { pace } from "../client/move/pace.ts";
import type { AskOf, Props } from "../client/parts.tsx";
import { Choice, Exchange, Page, isPhone } from "../client/parts.tsx";
import type { Will } from "../client/point.ts";
import { point, usePoint } from "../client/point.ts";
import type { Mark as Place } from "../client/ship.ts";
import { body } from "../client/ship.ts";
import { shut } from "../client/steps/open.ts";
import { WRECKS } from "../client/words.ts";
import { between, elbowOf, growsAt, hangs, pointsTo, sideOf } from "./crane.ts";
import { STRIP, wristIn } from "./cuff.ts";
import type { HandSpot, Sized } from "./hold-lay.ts";
import { layOf, rootAt } from "./hold-lay.ts";
import { HOLD, holds as handPicture } from "./holds.ts";
import { partIn } from "./parts.ts";
import { lies } from "./stand.ts";

/** Where a thing can be pulled to, and what comes of it there. */
type Goal = "ribs" | "mouth" | "racks";
const DOES = { ribs: "graft", mouth: "eat", racks: "strip" } as const satisfies Record<Goal, string>;

/** The way from her stern to her bow, and what lies along it: her mouth ahead of the first rib, her racks by the last ones. */
function goalsOf(bow: Spot, stern: Spot): Readonly<Record<Goal, Sized>> {
  const [x, y] = [bow.x - stern.x, bow.y - stern.y], long = Math.hypot(x, y);
  const at = (along: number, up: number, w: number, h: number): Sized => ({ x: stern.x + x * along, y: stern.y + y * along - up * long, w: w * long, h: h * long });
  return { ribs: at(0.79, 0.1, 0.42, 0.27), racks: at(0.27, 0.1, 0.42, 0.27), mouth: at(1.41, 0.06, 0.34, 0.24) };
}
const meets = (g: Sized, p: Spot): boolean => Math.abs(p.x - g.x) < g.w * 0.56 && Math.abs(p.y - g.y) < g.h * 0.72;

/** What is pulled now, and what it would come to where it is. */
type Lifted = { readonly id: string; readonly goal: Goal | null };

export function HeldPage(props: Props) {
  const { box, model, send } = props, { obs } = model;
  const page = obs?.page !== undefined && "ask" in obs.page && obs.page.ask === "wrecks" ? (obs.page as AskOf<"wrecks">) : null;
  const [lifted, lift] = useState<Lifted | null>(null);
  // The one the player has brought up; else the first that is still to be dealt with.
  const [chosen, choose] = useState<number | null>(null);
  const says = useFirst(page !== null), [looked, looks] = useState<HandSpot | null>(null);
  const root = useRef<HTMLDivElement>(null), took = useRef<Took | null>(null), at = useRef<Spot>({ x: 0, y: 0 });
  if (page === null || obs === null) return null;
  const phone = isPhone(box), { h } = box.size;
  const open = page.wrecks.flatMap((w, i) => (w.fate === null ? [i] : [])), shown = chosen !== null && open.includes(chosen) ? chosen : (open[0] ?? -1);
  const laid = layOf(box, page.wrecks, shown, open.filter((i) => i !== shown), obs.arms.length), { waiting } = laid;
  // What is painted in her hand is tall and narrow, and its grip stands beside it.
  const up = laid.up.map((t) => (wholeOf(t) === null ? t : { ...t, thing: { ...t.thing, w: Math.min(t.thing.w, t.thing.h * 0.8) } }));
  const wills: Readonly<Record<Goal, Will>> = {
    ribs: page.graft.overboard ? {} : { rack: "take" },
    mouth: { blood: obs.blood + page.eat, ...(page.feasts ? { containers: obs.containers + page.strip.n } : {}) },
    racks: { containers: obs.containers + page.strip.n },
  };
  const can = (goal: Goal, t: HandSpot): boolean => (goal === "ribs" ? t.card !== null && page.graft.open : goal === "racks" ? page.strip.open && !page.feasts : true);
  const now = up.find((t) => t.id === lifted?.id) ?? null;

  const buttonOf = (t: HandSpot, goal: Goal): HTMLButtonElement | null => root.current?.querySelector<HTMLButtonElement>(`[data-control="${DOES[goal]}-${t.wreck}"]${goal === "ribs" ? `[data-action-key="graft:${t.wreck}:${t.card?.id}"]` : ""}`) ?? null;
  /** What its button does, done. It is not clicked: the click after a finger that lay still before it pulled is swallowed (Tip.tsx `released`). */
  const drop = (t: HandSpot, goal: Goal): void => {
    const key = buttonOf(t, goal)?.dataset["actionKey"];
    if (key === undefined) return;
    took.current = { key };
    send({ kind: "act", key: key as ActionKey });
  };
  const over = (t: HandSpot, p: Spot): Goal | null => {
    const ship = her(), bow = ship?.place("rib:0"), stern = ship?.place("rib:4");
    if (bow == null || stern == null) return null;
    const goals = goalsOf(bow, stern);
    return (["mouth", "ribs", "racks"] as const).find((g) => can(g, t) && meets(goals[g], p)) ?? null;
  };
  const pull = (t: HandSpot) => (e: Pointed<HTMLElement>): void => {
    if (e.button !== 0 || model.shell.busy) return;
    const el = e.currentTarget, id = e.pointerId, from = { x: e.clientX, y: e.clientY };
    let goal: Goal | null = null, up = false;
    const move = (m: PointerEvent): void => {
      if (m.pointerId !== id) return;
      at.current = { x: m.clientX, y: m.clientY };
      if (!up && Math.hypot(m.clientX - from.x, m.clientY - from.y) < 9) return;
      const next = over(t, at.current);
      if (up && next === goal) return;
      // What a finger that lay still has opened closes, and nothing opens over what is pulled.
      if (!up) { el.setPointerCapture(id); tips.lifted(id); shut(); }
      up = true; goal = next;
      lift({ id: t.id, goal });
      point.at({ ...(t.card !== null && goal !== "mouth" && goal !== "racks" ? { maybe: { is: "card", card: t.card } } : {}), will: goal === null ? null : wills[goal] });
    };
    const end = (m: PointerEvent): void => {
      if (m.pointerId !== id) return;
      for (const [name, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]] as const) removeEventListener(name, f);
      if (!up) return;
      // The press that ends a pull is none of its own.
      addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => removeEventListener("click", stop, true));
      if (goal !== null && m.type === "pointerup") drop(t, goal);
      point.leave();
      lift(null);
    };
    for (const [name, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]] as const) addEventListener(name, f);
  };
  const place = (t: Sized): CSSProperties => ({ left: t.x - t.w / 2, top: t.y - t.h / 2, width: t.w, height: t.h });
  const off = (t: HandSpot): object => (now !== null && now.id !== t.id ? { "data-off": "" } : {});
  return (
    <Page {...props} at="wrecks" stand={standsOf(box)} rest={h * 0.42} {...(lifted === null ? {} : { without: "touch" as const })}>
      <Hands things={[...up, ...waiting]} arms={obs.arms} box={box} root={root} lifted={now?.id ?? null} at={at} took={took} />
      <div ref={root} className="hf-hold" {...(now === null ? {} : { "data-lifted": "" })} onClickCapture={(e) => { /* The second press of a double one would fall on the next wreck. */ if (e.detail > 1) { e.preventDefault(); e.stopPropagation(); return; } const key = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-action-key]")?.dataset["actionKey"] : undefined; if (key !== undefined) took.current = { key }; }}>
        <section className="hf-wreck">
          {up.map((t) => (
            <span key={t.id} className="hf-thing-at" data-solid="" data-thing={t.id} {...off(t)} style={place(t.all)} onPointerDown={pull(t)} onDragStart={(e) => e.preventDefault()}>
              {t.card !== null
                ? <Choice k={`graft:${t.wreck}:${t.card.id}`} className="hf-part" control={`graft-${t.wreck}`} can={page.graft} quiet maybe={{ is: "card", card: t.card }} will={wills.ribs} card={t.card} send={send} style={{ height: "100%" }}><Told card={t.card} t={t} phone={phone} /><span className="hf-hold-grip" style={{ left: t.all.w / 2 - t.thing.w * 0.5, top: t.all.h - t.thing.h * 0.98 }}><Grip face={faceOf(t.card)} size={phone ? 24 : 44} /></span><Find t={t} held={now?.id === t.id} /></Choice>
                : <>
                  {/* A press on it takes nothing, for it can go two ways: she shows them. */}
                  <span onPointerEnter={() => looks(t)} onPointerLeave={() => looks(null)}><Find t={t} held={now === null || now.id === t.id} /></span>
                  <span className="hf-hold-told" style={{ fontSize: phone ? 12 : 18 }}><b>{nameOf(t.foe)}</b>
                    <span className="hf-ends">
                      <Choice k={`eat:${t.wreck}`} className="hf-plain" control={`eat-${t.wreck}`} will={wills.mouth}><b>{WRECKS.eat}</b><span className="hf-good">{WRECKS.gives.eat(page.eat)}{page.feasts && page.strip.n > 0 ? `, ${WRECKS.gives.strip(page.strip.n)}` : ""}</span></Choice>
                      {!page.feasts && <Choice k={`strip:${t.wreck}`} className="hf-plain" control={`strip-${t.wreck}`} can={page.strip} quiet will={wills.racks}><b>{WRECKS.strip}</b><span className="hf-good">{page.strip.open ? WRECKS.gives.strip(page.strip.n) : "no free rack"}</span></Choice>}
                    </span>
                  </span>
                </>}
            </span>
          ))}
        </section>
        {waiting.map((t) => <button key={t.id} type="button" className="hf-waits" data-end={t.end} data-control={`wreck-${t.wreck}`} {...off(t)} {...(now === null ? {} : { "data-off": "" })} style={place(t.all)} onClick={() => { point.leave(); choose(t.wreck); }}><Find t={t} held={false} /><b>{nameOf(t.foe)}</b></button>)}
        <Goals now={now} looked={looked} goal={lifted?.goal ?? null} can={can} box={box} obs={obs} says={{
          ribs: page.graft.overboard ? <Exchange obs={obs} room={page.graft} /> : <>{obs.racks.free} → <u>{obs.racks.free - 1}</u> {obs.racks.free === 2 ? "free rack" : "free racks"}</>,
          mouth: <><Mark name="blood" size={phone ? 13 : 19} />{obs.blood} → <u>{obs.blood + page.eat}</u>{page.feasts && page.strip.n > 0 && <><Box i={obs.containers} racks={obs.racks.all} size={phone ? 9 : 14} />{obs.containers} → <u>{obs.containers + page.strip.n}</u></>}</>,
          racks: <><Box i={obs.containers} racks={obs.racks.all} size={phone ? 9 : 14} />{obs.containers} → <u>{obs.containers + page.strip.n}</u></>,
        }} />
        {/* These words, and only the first two times (asked for so, 2026-12-23). */}
        {says && page.strip.open && !page.feasts && <p className="hf-pull" {...(waiting.length > 0 ? { "data-aside": "" } : {})}>Take one: pull it to her ribs to keep it, to her mouth for blood, to her racks for a container.</p>}
      </div>
    </Page>
  );
}
/** Where she fought, a little lower: there her hands have room over her. */
function standsOf(box: Props["box"]): Stand {
  const at = lies(box), { w, h } = box.size;
  return { ...at, y: h * 0.605, w: w * (isPhone(box) ? 0.7 : 0.74) };
}
/** Whether this is one of the first two times that the page is there. */
function useFirst(there: boolean): boolean {
  const [first] = useState(() => (["pull", "pull2"] as const).find((x) => !known(x)));
  useEffect(() => { if (there && first !== undefined) learnt(first); }, [there]);
  return first !== undefined;
}
/** What the player has done last on this page, by its key. */
type Took = { readonly key: string };

/** What a part is called, how strong it holds and what it does, over the hand that has it. */
function Told({ card, t, phone }: { readonly card: CardOffer; readonly t: HandSpot; readonly phone: boolean }) {
  const face = faceOf(card), size = lettersIn(face, t.all.w - 6, t.words, phone ? 8.5 : 13, phone ? 12 : 18, true, 1.4) || (phone ? 8.5 : 13);
  return <span className="hf-hold-told" style={{ fontSize: size }}><b>{face.name}</b>{face.way !== null && <i>{face.way}</i>}<span><Does face={face} /></span></span>;
}
/** The thing itself, as the page knows it: what is seen is drawn in her hand (`Hands`), and goes with it. */
function Find({ t, held }: { readonly t: HandSpot; readonly held: boolean }) {
  const { x, y, w, h } = t.thing;
  return <span className={held ? "hf-hold-find hf-held" : "hf-hold-find"} data-find={t.id} {...(t.card === null ? {} : { "data-card": t.card.id })} style={{ left: x - w / 2 - (t.all.x - t.all.w / 2), top: y - h / 2 - (t.all.y - t.all.h / 2), width: w, height: h }}><Picture t={t} /></span>;
}
function Picture({ t }: { readonly t: HandSpot }): ReactNode {
  if (t.card === null) return <Wreck id={t.foe} n={t.wreck + 1} w={t.thing.w} />;
  // As it came off the ship, without the flesh that will grow round it in her (asked for so, 2026-12-23).
  const url = painted(`find/${t.card.id}`) ?? partPicture(t.card)?.url;
  return url === undefined ? null : <img className="hf-pic" src={url} alt="" draggable={false} />;
}
/** Where the next free rack is: the racks go on from the last containers as those lie. */
function rackAt(n: number, all: number): Place | null {
  const at = (i: number): Place | null => { const m = i < 0 || i >= all ? null : placeOf(`box:${i}`); return m === null || m.r === 0 ? null : m; }, [a, b] = [at(n - 2), at(n - 4)];
  return a === null || b === null ? null : { x: 2 * a.x - b.x, y: 2 * a.y - b.y, r: a.r };
}
/**
 * She says herself where a thing can go: a rib is lit, a rack opens, her mouth opens (asked for so, 2026-12-23), and what it comes to stands there. While
 * something is pulled all of them do; while it is only pointed at, the one a press would send it to.
 */
function Goals({ now, looked, goal, can, box, obs, says }: { readonly now: HandSpot | null; /** The pointer rests on it. */ readonly looked: HandSpot | null; readonly goal: Goal | null; readonly can: (g: Goal, t: HandSpot) => boolean; readonly box: Props["box"]; readonly obs: { readonly containers: number; readonly racks: { readonly all: number } }; readonly says: Readonly<Record<Goal, ReactNode>> }) {
  const els = useRef<Partial<Record<Goal, HTMLElement | null>>>({});
  const { will, maybe } = usePoint();
  const hint: Goal | null = now !== null ? null : maybe?.is === "card" ? "ribs" : will?.blood !== undefined ? "mouth" : will?.containers !== undefined ? "racks" : null;
  // All three alike, and the one that it is over more than the others.
  const shown = now ?? looked, on = (g: Goal): number => ((shown !== null && can(g, shown)) || hint === g ? (goal === g ? 1 : 0.55) : 0), [ribs, mouth, racks] = [on("ribs"), on("mouth"), on("racks")];
  useEffect(() => {
    const ship = her(), bow = ship?.place("rib:0"), stern = ship?.place("rib:4");
    if (ship == null || bow == null || stern == null) return;
    const goals = goalsOf(bow, stern), next = rackAt(obs.containers, obs.racks.all)?.x ?? goals.racks.x, far = goals.racks.w * 0.42;
    // Each lamp is in the bay where what it is for is let go.
    void ship.tell({ gapes: mouth, lamps: [{ x: goals.ribs.x, on: ribs }, { x: Math.max(goals.racks.x - far, Math.min(goals.racks.x + far, next)), on: racks }] });
  }, [ribs, mouth, racks]);
  useEffect(() => () => { void her()?.tell({ gapes: 0, lamps: [] }); }, []);
  useEffect(() => {
    let frame = 0;
    const draw = (): void => {
      frame = requestAnimationFrame(draw);
      const bow = her()?.place("rib:0"), stern = her()?.place("rib:4");
      if (bow == null || stern == null) return;
      const goals = goalsOf(bow, stern), k = box.scale;
      for (const g of ["ribs", "mouth", "racks"] as const) {
        const el = els.current[g], { x, y, h } = goals[g];
        if (el != null) el.style.transform = `translate(${((x - box.offset.x) / k).toFixed(1)}px, ${((y + h * 0.62 - box.offset.y) / k).toFixed(1)}px)`;
      }
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [box]);
  return <>{(["ribs", "mouth", "racks"] as const).map((g) => <div key={g} ref={(el) => { els.current[g] = el; }} className="hf-goes" data-of={g} aria-hidden="true" {...(on(g) > 0 ? { "data-shows": "" } : {})} {...(goal === g ? { "data-hot": "" } : {})}><b>{WRECKS[DOES[g]]}<span>{says[g]}</span></b></div>)}</>;
}

/** What leaves her hands goes on by itself: to her mouth, or away over her back. */
function goesOff(el: HTMLElement, at: Seat, to: Spot | null, w: number, h: number, nth: number): void {
  const k = pace();
  if (k === 0 || document.hidden) return;
  const { front } = under(), by = (p: Spot, s: number, turn: number): string => `translate(${p.x - w / 2}px, ${p.y - h / 2}px) scale(${s}) rotate(${turn}deg)`, away = nth % 2 === 0 ? 1 : -1;
  front.append(el);
  const end = to ?? { x: at.x + away * innerWidth * 0.05, y: at.y - innerHeight * 0.2 };
  el.animate([{ transform: by(at, at.s, 0), opacity: 1 }, { opacity: to === null ? 0.7 : 1, offset: 0.55 }, { transform: by(end, to === null ? 0.72 * at.s : 0.16, away * (to === null ? 26 : 12)), opacity: 0 }], { duration: (to === null ? 900 : 480) * k, easing: to === null ? "cubic-bezier(.3,.1,.6,1)" : "ease-in", fill: "forwards" }).finished.then(() => el.remove(), () => el.remove());
}
/** Where a thing is, and how large beside its size on the page. */
type Seat = Spot & { readonly s: number };
/** The picture of her hand with this very thing in it, where there is one. */
const wholeOf = (t: HandSpot | undefined): ReturnType<typeof partIn> => (t !== undefined && t.card !== null ? partIn(t.card.id) : null);
/** A hand that keeps what it has goes down behind her with it. */
function sinks(el: HTMLElement, by: number): void {
  const k = pace(), at = el.style.transform;
  if (k === 0 || document.hidden) return;
  under().hold.append(el);
  el.style.cssText += ";position:absolute;left:0;top:0;transform-origin:0 0;max-width:none";
  el.animate([{ transform: at, opacity: 1 }, { opacity: 1, offset: 0.6 }, { transform: `translate(0, ${by}px) ${at}`, opacity: 0 }], { duration: 520 * k, easing: "ease-in", fill: "forwards" }).finished.then(() => el.remove(), () => el.remove());
}
/** What one of her arms has; an arm of -1 is one she has not. */
type Hold = { readonly arm: number; readonly has: readonly [HandSpot, ...HandSpot[]] };
const holdsOf = (things: readonly HandSpot[], arms: number): readonly Hold[] => [
  // A hand with nothing in it stays out of sight here (asked for so, 2026-12-23).
  ...Array.from({ length: arms }, (_, arm) => arm).flatMap((arm): Hold[] => { const [first, ...more] = things.filter((t) => t.arm === arm); return first === undefined ? [] : [{ arm, has: [first, ...more] }]; }),
  ...things.filter((t) => t.arm === null).map((t): Hold => ({ arm: -1, has: [t] })),
];
/** How large the picture of a hand is for how high the thing in it is. */
const sizeOf = (t: HandSpot, hand: Painted): number => (wholeOf(t) !== null ? (t.thing.h * 1.5) / hand.h : t.thing.h * (t.waits ? 0.0025 : 0.0019));
/** How an arm stood in the last picture. */
type Stood = { readonly turn: number; readonly grows: number; readonly side: 1 | -1; readonly dim: number };

/**
 * Her hands and what is in them: sixty times a second, and none of it through the page. The hands are painted ones, laid behind and before the thing, and the arms go over into them (`cuff.ts`).
 * They come up behind her, so that her ribs, her racks and her mouth stay free; of the one that is pulled the forearm, the hand and the thing are before her (asked for so, 2026-12-23).
 */
function Hands({ things, arms: kinds, box, root, lifted, at, took }: { readonly things: readonly HandSpot[]; readonly arms: readonly string[]; readonly box: Props["box"]; readonly root: { readonly current: HTMLElement | null }; readonly lifted: string | null; readonly at: { readonly current: Spot }; readonly took: { readonly current: Took | null } }): ReactNode {
  const [hosts, put] = useState<readonly [HTMLElement, HTMLElement] | null>(null);
  // What was let go stays before her until it is back.
  const [near, bring] = useState<string | null>(null);
  if (lifted !== null && near !== lifted) bring(lifted);
  const holds = holdsOf(things, kinds.length), told = useRef({ holds, box, lifted, near });
  told.current = { holds, box, lifted, near };
  useEffect(() => {
    const layer = (): HTMLDivElement => Object.assign(document.createElement("div"), { className: "hf-hold-layer" }), [back, behindHer, lone, fore, beforeHer] = [layer(), layer(), layer(), layer(), layer()];
    // The arm of what is pulled comes up behind her, but before the other hands.
    under().hold.append(back, behindHer, lone);
    under().front.append(fore, beforeHer);
    put([behindHer, beforeHer]);
    const behind = body.arms(back), alone = body.arms(lone), before = body.arms(fore), still = calm(), seats = new Map<string, Seat>(), stood = new Map<number, Stood>(), pictures = new Map<string, HTMLElement>(), sizes = new Map<string, HandSpot>();
    let size = "", frame = 0, last = 0, folded = false, empty = true;
    /** What is not in her hands any more goes its way: a part that she builds in has one of its own (`move/arrive.tsx`). */
    const lets = (now: ReadonlySet<string>): void => {
      const [verb, wreck, card] = took.current?.key.split(":") ?? [];
      let nth = 0;
      for (const [id, img] of pictures) {
        if (now.has(id)) continue;
        const spot = sizes.get(id), seat = seats.get(id), mine = spot !== undefined && String(spot.wreck) === wreck;
        pictures.delete(id); seats.delete(id); sizes.delete(id);
        if (spot === undefined || seat === undefined || !mine || (verb === "graft" && spot.card?.id === card)) continue;
        const bow = her()?.place("rib:0"), stern = her()?.place("rib:4"), k = told.current.box.scale;
        if (wholeOf(spot) !== null) { sinks(img, spot.thing.h * 1.6 * k); continue; }
        goesOff(img, seat, verb === "eat" && bow != null && stern != null ? goalsOf(bow, stern).mouth : null, spot.thing.w * k, spot.thing.h * k, nth++);
      }
    };
    const draw = (t: number): void => {
      frame = requestAnimationFrame(draw);
      const ship = her(), bow = ship?.place("rib:0"), stern = ship?.place("rib:4");
      if (ship == null || bow == null || stern == null) return;
      if (!folded) { bear({ hang: false }); folded = true; }
      const [w, h] = [innerWidth, innerHeight], { holds, box, lifted, near } = told.current, k = box.scale, dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      if (size !== `${w}x${h}`) { size = `${w}x${h}`; for (const a of [behind, alone, before]) a.size(w, h, Math.min(2, devicePixelRatio)); }
      const share = (quick: number): number => (still ? 1 : 1 - Math.exp(-dt * quick)), backAt = (x: number): Spot => ship.under(x) ?? stern;
      lets(new Set(holds.flatMap((x) => x.has.map((q) => q.id))));
      const drawn = holds.flatMap(({ arm, has }, i): (Reach & { readonly cuff: Cuff; readonly before: boolean })[] => {
        const [mine] = has, whole = wholeOf(mine), hand = whole?.hand ?? HOLD, up = mine.id === lifted, fronted = mine.id === near, host = fronted ? beforeHer : behindHer, other = whole === null && otherHand(mine.card?.id ?? null, mine.thing.x < box.size.w * 0.545);
        const size = sizeOf(mine, hand) * k, long = Math.hypot(hand.wrist.x - hand.pinch.x, hand.wrist.y - hand.pinch.y) * size, was = stood.get(arm), own = stern.x + (bow.x - stern.x) * rootAt(Math.max(0, arm), kinds.length), imgs = [...host.querySelectorAll<HTMLImageElement>(`[data-hand="${arm}"] > img`)];
        let g: Spot = { x: 0, y: 0 }, over = 0;
        has.forEach((q, j) => {
          const home = { x: q.thing.x * k + box.offset.x, y: q.thing.y * k + box.offset.y + (still ? 0 : Math.sin(t / 1150 + i * 1.7) * 3.2 * k) }, had = seats.get(q.id);
          // It comes up from behind her in the hand that has it.
          const from: Seat = still ? { ...home, s: 1 } : had ?? { x: home.x, y: home.y + 190 * k, s: 0.8 }, to = up ? at.current : home, a = share(up ? 26 : 9);
          const p: Seat = { x: from.x + (to.x - from.x) * a, y: from.y + (to.y - from.y) * a, s: from.s + (1 - from.s) * share(9) };
          seats.set(q.id, p); sizes.set(q.id, q);
          if (fronted && !up && Math.hypot(p.x - home.x, p.y - home.y) < 24 * k) bring(null);
          if (j === 0 && fronted) over = hangs(p, backAt(p.x).y, long);
          const img = host.querySelector<HTMLElement>(`[data-find="${q.id}"]`), page = root.current?.querySelector<HTMLElement>(`[data-find="${q.id}"]`), pic = img?.querySelector("img") ?? null;
          if (page != null) page.style.transform = `translate(${((p.x - q.thing.x * k - box.offset.x) / k).toFixed(1)}px, ${((p.y - q.thing.y * k - box.offset.y) / k).toFixed(1)}px)`;
          if (whole !== null) { if (imgs[0] !== undefined) pictures.set(q.id, imgs[0]); g = p; return; }
          // Where it is taken: at its side by a hand that stands up, at its upper edge by one that hangs, and what lies along her back at its end.
          const stands = q.waits ? [other ? 0.84 : 0.16, 0.56] as const : takenBy(q.card?.id ?? null, pic, other), taken = between({ x: stands[0], y: stands[1] }, { x: 0.5 + (0.5 - stands[0]) * 0.4, y: 0.45 }, over), [bw, bh] = [q.thing.w * k, q.thing.h * k], fits = pic === null || pic.naturalWidth === 0 ? 0 : Math.min(bw / pic.naturalWidth, bh / pic.naturalHeight), fit = fits === 0 || pic === null ? { w: bw, h: bh } : { w: pic.naturalWidth * fits, h: pic.naturalHeight * fits }, more = q.card === null ? 1.24 : 1;
          const lean = (still ? 0 : Math.sin(t / 1700 + i * 2.3) * 0.028) + (was === undefined || !fronted ? 0 : 0.2 * Math.sin(was.turn)), [c, s] = [Math.cos(lean), Math.sin(lean)], [ox, oy] = [(taken.x - 0.5) * fit.w * more * p.s, (taken.y - 0.5) * fit.h * more * p.s];
          if (img != null) { pictures.set(q.id, img); img.style.transform = `translate(${(p.x - bw / 2).toFixed(1)}px, ${(p.y - bh / 2).toFixed(1)}px) scale(${p.s.toFixed(3)}) rotate(${lean.toFixed(4)}rad)`; }
          if (j === 0) g = { x: p.x + ox * c - oy * s, y: p.y + ox * s + oy * c };
        });
        if (arm < 0) return [];
        const side = sideOf(g.x, own, was?.side, k), wants = fronted ? growsAt(own, g.x, side, over, k) : own, grows = was === undefined || still ? wants : was.grows + (wants - was.grows) * share(9), spot = backAt(grows), sway = still ? 0 : 0.045 * Math.sin(t / 1900 + i * 2.1);
        // It leans the way its arm comes; one that waits lies along her back.
        const stands = sway + (mine.waits ? (other ? -1.36 : 1.36) : 0.6 * Math.max(-0.9, Math.min(0.9, Math.atan2(g.x - spot.x, 1.5 * Math.max(1, spot.y + 130 * k - g.y))))), to = pointsTo(stands, g.x, spot.x, side, over, k), turn = was === undefined || still ? to : turned(was.turn, to, share(fronted ? 13 : 7)), dims = lifted !== null && !up ? 1 : 0, dim = was === undefined || still ? dims : was.dim + (dims - was.dim) * share(14);
        stood.set(arm, { turn, grows, side, dim });
        const pose: Pose = { hand, at: g, turn, size, other };
        for (const el of imgs) el.style.transform = laidOn(pose);
        const cuff = imgs[0] === undefined ? null : wristIn(imgs[0]);
        if (cuff === null) return [];
        const begins = onPage(pose, cuff.begins), ends = onPage(pose, cuff.whole), half = [cuff.begins.half * size, cuff.whole.half * size] as const, far = Math.max(1, Math.hypot(ends.x - begins.x, ends.y - begins.y)), [x, y] = [(ends.x - begins.x) / far, (ends.y - begins.y) / far];
        // Deep behind her back: where it begins is never seen.
        const base = { x: spot.x, y: spot.y + (mine.waits ? 24 : 60) * k }, wrist = { x: begins.x - x * 1.8 * half[0], y: begins.y - y * 1.8 * half[0] };
        return [{ id: `h${arm}`, looks: "plain", metal: false, root: base, palm: begins, on: null, size: half[0] * 1.7, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0, before: fronted, cuff: { begins, whole: ends, half, elbow: elbowOf({ root: base, wrist, x, y, back: backAt(wrist.x).y, over, k }), shade: { of: cuff.strip, x: STRIP / 2, mid: cuff.whole.x, half: cuff.whole.half * (other ? -1 : 1) }, past: false, dim } }];
      });
      behind.draw(drawn.filter((a) => !a.before), t / 1000, still);
      const over = drawn.filter((a) => a.before);
      if (over.length > 0 || !empty) { alone.draw(over, t / 1000, still); before.draw(over.map((a) => ({ ...a, cuff: { ...a.cuff, past: true } })), t / 1000, still); }
      empty = over.length === 0;
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); lets(new Set()); for (const a of [behind, alone, before]) a.dispose(); for (const x of [back, behindHer, lone, fore, beforeHer]) x.remove(); bear({ hang: true }); };
  }, [kinds.join()]);
  if (hosts === null) return null;
  const isNear = ({ has }: Hold): boolean => has.some((t) => t.id === near);
  return hosts.map((host, i) => createPortal(holds.filter((x) => isNear(x) === (i === 1)).map(({ arm, has }) => {
    const whole = wholeOf(has[0]), lit = has.some((t) => t.id === lifted);
    return (
      <span key={arm < 0 ? has[0].id : arm} data-hand={arm} className="hf-hold-hand" {...(whole === null ? {} : { "data-whole": "" })} {...(lit ? { "data-lit": "" } : lifted !== null ? { "data-off": "" } : {})}>
        {arm >= 0 && <img src={whole?.src ?? handPicture(false)} alt="" decoding="sync" />}
        {has.map((t) => <span key={t.id} data-find={t.id} className="hf-hold-seen" {...(lifted === t.id ? { "data-lit": "" } : {})} style={{ width: t.thing.w * box.scale, height: t.thing.h * box.scale }}>{whole === null && <Picture t={t} />}</span>)}
        {arm >= 0 && whole === null && <img src={handPicture(true)} alt="" decoding="sync" />}
      </span>
    );
  }), host, String(i)));
}
