// The page after a fight is the fight gone quiet (asked for so, 2026-12-23). She stands where she stood, and what she caught is in her
// hands: each part that can be had of one wreck, and the wreck itself; the other wrecks wait in her lower hands. A part is pulled to her ribs and is built in, anything of a wreck to
// her mouth is eaten, to her racks is stripped. A press does the same without pulling, and so does a key.

import type { CSSProperties, PointerEvent as Pointed, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { tips } from "../../../packages/shell/src/ui/Tip.tsx";
import type { CardOffer } from "../rules/types.ts";
import { painted, partPicture } from "./art.ts";
import { Does, Grip } from "./card.tsx";
import { nameOf } from "./engine.ts";
import { faceOf } from "./face.ts";
import { Wreck } from "./fight/wreck.tsx";
import { known, learnt } from "./fight/teach.ts";
import { lettersIn } from "./fit.ts";
import type { HandOf, Pose } from "./hold-hand.ts";
import { HANDS, handPicture, laidOn, takenBy, otherHand, turned, wristOf } from "./hold-hand.ts";
import type { HandSpot, Sized } from "./hold-lay.ts";
import { layOf, rootAt } from "./hold-lay.ts";
import type { Mark as Place } from "./ship.ts";
import { bear, calm, her, placeOf, under } from "./her-layer.tsx";
import { Box, Mark } from "./marks.tsx";
import { pace } from "./move/pace.ts";
import type { AskOf, Props } from "./parts.tsx";
import type { Stand } from "./her-layer.tsx";
import { Choice, Exchange, Page, fighting, isPhone } from "./parts.tsx";
import type { Will } from "./point.ts";
import { point, usePoint } from "./point.ts";
import { body } from "./ship.ts";
import type { Reach, Spot } from "./fight/arms-types.ts";
import { shut } from "./steps/open.ts";
import { WRECKS } from "./words.ts";
import { wanted } from "../look/index.ts";
import { partIn } from "../look/parts.ts";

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

export function HandsPage(props: Props) {
  const { box, model, send } = props, { obs } = model;
  const page = obs?.page !== undefined && "ask" in obs.page && obs.page.ask === "wrecks" ? (obs.page as AskOf<"wrecks">) : null;
  const [lifted, lift] = useState<Lifted | null>(null);
  // The one the player has brought up; else the first that is still to be dealt with.
  const [chosen, choose] = useState<number | null>(null);
  const says = useFirst(page !== null);
  const root = useRef<HTMLDivElement>(null), took = useRef<Took | null>(null), at = useRef<Spot>({ x: 0, y: 0 });
  if (page === null || obs === null) return null;
  const phone = isPhone(box), { h } = box.size;
  const open = page.wrecks.flatMap((w, i) => (w.fate === null ? [i] : [])), shown = chosen !== null && open.includes(chosen) ? chosen : (open[0] ?? -1);
  const laid = layOf(box, page.wrecks, shown, open.filter((i) => i !== shown), obs.arms.length, wanted), { waiting } = laid;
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
      <div ref={root} className="hf-hold" {...(now === null ? {} : { "data-lifted": "" })} onClickCapture={(e) => { const key = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-action-key]")?.dataset["actionKey"] : undefined; if (key !== undefined) took.current = { key }; }}>
        <section className="hf-wreck">
          {up.map((t) => (
            <span key={t.id} className="hf-thing-at" data-solid="" data-thing={t.id} {...off(t)} style={place(t.all)} onPointerDown={pull(t)} onDragStart={(e) => e.preventDefault()}>
              {t.card !== null
                ? <Choice k={`graft:${t.wreck}:${t.card.id}`} className="hf-part" control={`graft-${t.wreck}`} can={page.graft} quiet maybe={{ is: "card", card: t.card }} will={wills.ribs} card={t.card} send={send} style={{ height: "100%" }}><Told card={t.card} t={t} phone={phone} /><span className="hf-hold-grip" style={{ left: t.all.w / 2 - t.thing.w * 0.5, top: t.all.h - t.thing.h * 0.98 }}><Grip face={faceOf(t.card)} size={phone ? 24 : 44} /></span><Find t={t} held={now?.id === t.id} /></Choice>
                : <>
                  <span onClick={() => buttonOf(t, "mouth")?.click()}><Find t={t} held={now === null || now.id === t.id} /></span>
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
        {waiting.map((t) => <button key={t.id} type="button" className="hf-waits" data-control={`wreck-${t.wreck}`} {...off(t)} {...(now === null ? {} : { "data-off": "" })} style={place(t.all)} onClick={() => { point.leave(); choose(t.wreck); }}><Find t={t} held={false} /><b>{nameOf(t.foe)}</b></button>)}
        <Goals now={now} goal={lifted?.goal ?? null} can={can} box={box} obs={obs} says={{
          ribs: page.graft.overboard ? <Exchange obs={obs} room={page.graft} /> : <>{obs.racks.free} → <u>{obs.racks.free - 1}</u> {obs.racks.free === 2 ? "free rack" : "free racks"}</>,
          mouth: <><Mark name="blood" size={phone ? 13 : 19} />{obs.blood} → <u>{obs.blood + page.eat}</u></>,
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
  const at = fighting(box), { w, h } = box.size;
  if (wanted) return { ...at, y: h * 0.605, w: w * (isPhone(box) ? 0.7 : 0.74) };
  return isPhone(box) ? { ...at, y: h * 0.72, w: w * 0.74 } : { ...at, y: h * 0.605 };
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
function Goals({ now, goal, can, box, obs, says }: { readonly now: HandSpot | null; readonly goal: Goal | null; readonly can: (g: Goal, t: HandSpot) => boolean; readonly box: Props["box"]; readonly obs: { readonly containers: number; readonly racks: { readonly all: number } }; readonly says: Readonly<Record<Goal, ReactNode>> }) {
  const els = useRef<Partial<Record<Goal, HTMLElement | null>>>({});
  const { will, maybe } = usePoint();
  const hint: Goal | null = now !== null ? null : maybe?.is === "card" ? "ribs" : will?.blood !== undefined ? "mouth" : will?.containers !== undefined ? "racks" : null;
  // All three alike, and the one that it is over more than the others.
  const on = (g: Goal): number => ((now !== null && can(g, now)) || hint === g ? (goal === g ? 1 : 0.55) : 0), [ribs, mouth, racks] = [on("ribs"), on("mouth"), on("racks")];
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
const wholeOf = (t: HandSpot | undefined): ReturnType<typeof partIn> => (wanted && t !== undefined && t.card !== null ? partIn(t.card.id) : null);
/** A hand that keeps what it has goes down behind her with it. */
function sinks(el: HTMLElement, by: number): void {
  const k = pace(), at = el.style.transform;
  if (k === 0 || document.hidden) return;
  under().hold.append(el);
  el.style.cssText += ";position:absolute;left:0;top:0;transform-origin:0 0;max-width:none";
  el.animate([{ transform: at, opacity: 1 }, { opacity: 1, offset: 0.6 }, { transform: `translate(0, ${by}px) ${at}`, opacity: 0 }], { duration: 520 * k, easing: "ease-in", fill: "forwards" }).finished.then(() => el.remove(), () => el.remove());
}
/** What one of her arms has now; an arm of -1 is one she has not. */
type Hold = { readonly arm: number; readonly of: HandOf; readonly has: readonly HandSpot[] };
const holdsOf = (things: readonly HandSpot[], arms: number): readonly Hold[] => [
  // A hand with nothing in it stays out of sight here (asked for so, 2026-12-23).
  ...Array.from({ length: arms }, (_, arm): Hold => { const has = things.filter((t) => t.arm === arm); return { arm, has, of: has[0]?.waits === true && !wanted ? "down" : "up" }; }).filter((x) => x.has.length > 0),
  ...things.filter((t) => t.arm === null).map((t): Hold => ({ arm: -1, of: "up", has: [t] })),
];

/**
 * Her hands and what is in them: sixty times a second, and none of it through the page. An arm is drawn as over the fight; the hand at its end is a painted one,
 * laid behind and before the thing (asked for so, 2026-12-23). They come up behind her, so that her ribs, her racks and her mouth stay free; the one that is pulled comes over her back, and is before her.
 */
function Hands({ things, arms: kinds, box, root, lifted, at, took }: { readonly things: readonly HandSpot[]; readonly arms: readonly string[]; readonly box: Props["box"]; readonly root: { readonly current: HTMLElement | null }; readonly lifted: string | null; readonly at: { readonly current: Spot }; readonly took: { readonly current: Took | null } }): ReactNode {
  const [hosts, put] = useState<readonly [HTMLElement, HTMLElement] | null>(null);
  // What was let go stays before her until it is back.
  const [near, bring] = useState<string | null>(null);
  if (lifted !== null && near !== lifted) bring(lifted);
  const holds = holdsOf(things, kinds.length), told = useRef({ holds, box, lifted, near });
  told.current = { holds, box, lifted, near };
  useEffect(() => {
    const layer = (): HTMLDivElement => Object.assign(document.createElement("div"), { className: "hf-hold-layer" }), [back, behindHer, fore, beforeHer] = [layer(), layer(), layer(), layer()];
    under().hold.append(back, behindHer);
    under().front.append(fore, beforeHer);
    put([behindHer, beforeHer]);
    const behind = body.arms(back), before = body.arms(fore), still = calm(), seats = new Map<string, Seat>(), turns = new Map<number, number>(), pictures = new Map<string, HTMLElement>(), sizes = new Map<string, HandSpot>();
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
      const [w, h] = [innerWidth, innerHeight], { holds, box, lifted, near } = told.current, k = box.scale, dt = Math.min(0.1, (t - last) / 1000), long = Math.hypot(bow.x - stern.x, bow.y - stern.y);
      last = t;
      if (size !== `${w}x${h}`) { size = `${w}x${h}`; for (const a of [behind, before]) a.size(w, h, Math.min(2, devicePixelRatio)); }
      const share = (quick: number): number => (still ? 1 : 1 - Math.exp(-dt * quick));
      lets(new Set(holds.flatMap((x) => x.has.map((q) => q.id))));
      const drawn = holds.flatMap(({ arm, of, has }, i): (Reach & { readonly before: boolean })[] => {
        const mine = has[0], whole = wholeOf(mine), hand = whole?.hand ?? HANDS[of], up = mine !== undefined && mine.id === lifted, fronted = mine !== undefined && mine.id === near, host = fronted ? beforeHer : behindHer, other = whole === null && mine !== undefined && otherHand(mine.card?.id ?? null, mine.thing.x < box.size.w * 0.545);
        const x = stern.x + (bow.x - stern.x) * rootAt(Math.max(0, arm), kinds.length), axis = stern.y + ((bow.y - stern.y) * (x - stern.x)) / (bow.x - stern.x || 1), side = ship.under(x), spine = wanted && side !== null ? { x: side.x, y: side.y } : { x, y: axis - 0.24 * long }, belly = side ?? { x, y: axis + 0.1 * long };
        const big = whole !== null && mine !== undefined ? ((mine.thing.h * 1.5) / hand.h) * k : mine === undefined ? 0.36 * k * (box.form === "phone" ? 0.45 : 1) : (mine.waits ? mine.thing.h * 0.0034 : mine.thing.h * 0.00256) * k * (wanted ? 0.74 : 1), was = turns.get(arm), sway = still ? 0 : 0.045 * Math.sin(t / 1900 + i * 2.1);
        let at_: Spot | null = null, turn = mine === undefined ? Math.PI + (other ? -0.2 : 0.2) + sway : sway;
        has.forEach((q, j) => {
          const home = { x: q.thing.x * k + box.offset.x, y: q.thing.y * k + box.offset.y + (still ? 0 : Math.sin(t / 1150 + i * 1.7) * 3.2 * k) }, had = seats.get(q.id);
          // It comes up from behind her, or down from under her, in the hand that has it.
          const from: Seat = still ? { ...home, s: 1 } : had ?? { x: home.x, y: home.y + (q.waits && !wanted ? -120 : 190) * k, s: 0.8 }, to = up ? at.current : home, a = share(up ? 26 : 9);
          const p: Seat = { x: from.x + (to.x - from.x) * a, y: from.y + (to.y - from.y) * a, s: from.s + (1 - from.s) * share(9) };
          seats.set(q.id, p); sizes.set(q.id, q);
          if (fronted && !up && Math.hypot(p.x - home.x, p.y - home.y) < 24 * k) bring(null);
          const img = host.querySelector<HTMLElement>(`[data-find="${q.id}"]`), own = root.current?.querySelector<HTMLElement>(`[data-find="${q.id}"]`), pic = img?.querySelector("img") ?? null;
          const taken = whole !== null ? [0.5, 0.4] as const : q.waits ? (wanted ? [other ? 0.84 : 0.16, 0.56] as const : [0.5, 0.3] as const) : takenBy(q.card?.id ?? null, pic, other), [bw, bh] = [q.thing.w * k, q.thing.h * k], fit = pic === null || pic.naturalWidth === 0 ? { w: bw, h: bh } : ((): { w: number; h: number } => { const f = Math.min(bw / pic.naturalWidth, bh / pic.naturalHeight); return { w: pic.naturalWidth * f, h: pic.naturalHeight * f }; })(), more = q.card === null ? 1.24 : 1;
          const lean = (still ? 0 : Math.sin(t / 1700 + i * 2.3) * 0.028) + (was === undefined || !fronted ? 0 : 0.22 * Math.atan2(Math.sin(was), Math.cos(was))), [c, s] = [Math.cos(lean), Math.sin(lean)], [ox, oy] = [(taken[0] - 0.5) * fit.w * more * p.s, (taken[1] - 0.5) * fit.h * more * p.s];
          if (whole !== null) { const one = host.querySelector<HTMLElement>(`[data-hand="${arm}"] > img`); if (one !== null) pictures.set(q.id, one); }
          else if (img != null) { pictures.set(q.id, img); img.style.transform = `translate(${(p.x - bw / 2).toFixed(1)}px, ${(p.y - bh / 2).toFixed(1)}px) scale(${p.s.toFixed(3)}) rotate(${lean.toFixed(4)}rad)`; }
          if (own != null) own.style.transform = `translate(${((p.x - q.thing.x * k - box.offset.x) / k).toFixed(1)}px, ${((p.y - q.thing.y * k - box.offset.y) / k).toFixed(1)}px)`;
          if (j === 0) at_ = { x: p.x + ox * c - oy * s, y: p.y + ox * s + oy * c };
        });
        if (arm < 0) return [];
        // One that waits lies along her back, and its hand with it.
        if (wanted && mine?.waits === true) turn += (other ? -1 : 1) * 1.36;
        // The one that is pulled points from her back to where it goes.
        const g = at_ as Spot | null;
        if (fronted && g !== null) {
          const [dx, dy] = [g.x - spine.x, g.y - spine.y], way = Math.sign(dx) || 1;
          // Where her arm goes over her in a bow, the hand goes on as its forearm comes: from the elbow, that is as far along and as high as `look/arms.ts` bends it.
          const from = wanted ? { x: 0.7 * dx + 0.35 * way * dy, y: 0.7 * dy - 0.35 * way * dx } : { x: 0, y: 0 };
          turn = Math.hypot(dx, dy) < 60 * k ? (was ?? 0) : Math.atan2(dx - from.x, from.y - dy);
        }
        // One that is held up leans the way its arm comes.
        else if (g !== null && mine?.waits === false) turn += 0.6 * Math.max(-0.9, Math.min(0.9, Math.atan2(g.x - x, 1.5 * Math.max(1, axis - g.y))));
        turn = was === undefined || still ? turn : turned(was, turn, share(fronted ? 13 : 7));
        turns.set(arm, turn);
        const pose0: Pose = { hand, at: { x: 0, y: 0 }, turn, size: big, other }, ends = wristOf(pose0), hang = { x: belly.x + (other ? -10 : 10) * k, y: belly.y + 30 * k };
        const pose: Pose = { ...pose0, at: g ?? { x: hang.x - ends.x, y: hang.y - ends.y } }, wrist = wristOf(pose);
        for (const el of host.querySelectorAll<HTMLElement>(`[data-hand="${arm}"] > img`)) el.style.transform = laidOn(pose);
        const root_ = fronted ? spine : { x: belly.x, y: mine === undefined || mine.waits ? belly.y + (wanted ? 16 : -24) * k : axis - 0.02 * long };
        return [{ id: `h${arm}`, looks: "plain", metal: false, ...(kinds[arm] === "plain" ? {} : { arm: kinds[arm] as string }), root: root_, ...(side === null ? {} : { ...(fronted ? { out: { x: 0, y: -1 } } : {}), tone: side.tone }), palm: { x: wrist.x, y: wrist.y }, wrist: wrist.way, on: null, size: hand.half * big * 1.7, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0, before: fronted }];
      });
      behind.draw(drawn.filter((a) => !a.before), t / 1000, still);
      // While one is pulled all behind her are dim, their arms like their hands.
      back.toggleAttribute("data-off", lifted !== null);
      const over = drawn.filter((a) => a.before);
      if (over.length > 0 || !empty) before.draw(over, t / 1000, still);
      empty = over.length === 0;
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); lets(new Set()); behind.dispose(); before.dispose(); for (const x of [back, behindHer, fore, beforeHer]) x.remove(); bear({ hang: true }); };
  }, [kinds.join()]);
  if (hosts === null) return null;
  const isNear = ({ has }: Hold): boolean => has.some((t) => t.id === near);
  return hosts.map((host, i) => createPortal(holds.filter((x) => isNear(x) === (i === 1)).map(({ arm, of, has }) => (
    <span key={arm < 0 ? has[0]?.id : arm} data-hand={arm} className="hf-hold-hand" {...(wholeOf(has[0]) === null ? {} : { "data-whole": "" })} {...(has.some((t) => t.id === lifted) ? { "data-lit": "" } : {})} {...(lifted !== null && !has.some((t) => t.id === lifted) ? { "data-off": "" } : {})}>
      {arm >= 0 && <img src={wholeOf(has[0])?.src ?? handPicture(of, false)} alt="" decoding="sync" />}
      {has.map((t) => <span key={t.id} data-find={t.id} className="hf-hold-seen" {...(lifted === t.id ? { "data-lit": "" } : {})} style={{ width: t.thing.w * box.scale, height: t.thing.h * box.scale }}>{wholeOf(t) === null && <Picture t={t} />}</span>)}
      {arm >= 0 && has.length > 0 && wholeOf(has[0]) === null && <img src={handPicture(of, true)} alt="" decoding="sync" />}
    </span>
  )), host, String(i)));
}
