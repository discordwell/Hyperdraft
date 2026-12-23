// The page after a fight in the new look is the fight gone quiet (asked for so, 2026-12-23). She stands where she stood, and what she caught is in her
// hands: each part that can be had of one wreck, and the wreck itself; the other wrecks wait in hands along her back. A part is pulled to her ribs and is built in, anything of a wreck to
// her mouth is eaten, to her racks is stripped. A press does the same without pulling, and so does a key.

import type { CSSProperties, PointerEvent as Pointed, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { tips } from "../../../packages/shell/src/ui/Tip.tsx";
import type { CardOffer } from "../rules/types.ts";
import { painted, partPicture } from "../client/art.ts";
import { Does, Grip } from "../client/card.tsx";
import { nameOf } from "../client/engine.ts";
import { faceOf } from "../client/face.ts";
import type { Spot } from "../client/fight/arms-types.ts";
import { known, learnt } from "../client/fight/teach.ts";
import { Wreck } from "../client/fight/wreck.tsx";
import { lettersIn } from "../client/fit.ts";
import type { Stand } from "../client/her-layer.tsx";
import { her, placeOf } from "../client/her-layer.tsx";
import { Box, Mark } from "../client/marks.tsx";
import type { AskOf, Props } from "../client/parts.tsx";
import { Choice, Exchange, Page, isPhone } from "../client/parts.tsx";
import type { Will } from "../client/point.ts";
import { point, usePoint } from "../client/point.ts";
import type { Mark as Place } from "../client/ship.ts";
import { shut } from "../client/steps/open.ts";
import { WRECKS } from "../client/words.ts";
import type { InHand } from "./hands.tsx";
import { Hands } from "./hands.tsx";
import type { HandSpot } from "./hold-lay.ts";
import { layOf } from "./hold-lay.ts";
import type { Sized } from "./row.ts";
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
  const says = useFirst(page !== null), [looked, looks] = useState<HandSpot | null>(null), [near, nears] = useState<string | null>(null);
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
  /** What she eats goes to her mouth, what is left of a wreck away; a part that she builds in has a way of its own (`move/arrive.tsx`). */
  const leaves = (id: string): { readonly to: Spot | null } | null => {
    const [verb, wreck, card] = took.current?.key.split(":") ?? [], [mine, find] = id.split(":"), ship = her(), bow = ship?.place("rib:0"), stern = ship?.place("rib:4");
    if (mine !== wreck || (verb === "graft" && find === card)) return null;
    return { to: verb === "eat" && bow != null && stern != null ? goalsOf(bow, stern).mouth : null };
  };
  const place = (t: Sized): CSSProperties => ({ left: t.x - t.w / 2, top: t.y - t.h / 2, width: t.w, height: t.h });
  const off = (t: HandSpot): object => (now !== null && now.id !== t.id ? { "data-off": "" } : {});
  return (
    <Page {...props} at="wrecks" stand={standsOf(box)} rest={h * 0.42} without="touch">
      <Hands things={[...up, ...waiting].map(inHand)} arms={obs.arms.length} box={box} root={root} near={/* what is dealt with is pointed at no more */ up.some((t) => t.id === near) ? near : null} lifted={now?.id ?? null} at={at} leaves={leaves} />
      <div ref={root} className="hf-hold" {...(now === null ? {} : { "data-lifted": "" })} onClickCapture={(e) => { /* The second press of a double one would fall on the next wreck. */ if (e.detail > 1) { e.preventDefault(); e.stopPropagation(); return; } const key = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-action-key]")?.dataset["actionKey"] : undefined; if (key !== undefined) took.current = { key }; }}>
        <section className="hf-wreck">
          {up.map((t) => (
            <span key={t.id} className="hf-thing-at" data-solid="" data-thing={t.id} {...off(t)} style={place(t.all)} onPointerEnter={(e) => { if (e.pointerType !== "touch") nears(t.id); }} onPointerLeave={() => nears(null)} onFocus={(e) => { if (e.target.matches(":focus-visible")) nears(t.id); }} onBlur={() => nears(null)} onPointerDown={pull(t)} onDragStart={(e) => e.preventDefault()}>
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

/** The picture of her hand with this very thing in it, where there is one. */
const wholeOf = (t: HandSpot): InHand["whole"] => (t.card === null ? null : partIn(t.card.id));
const inHand = (t: HandSpot): InHand => ({ id: t.id, thing: t.thing, arm: t.arm, waits: t.waits, whole: wholeOf(t), find: t.card?.id ?? null, looks: <Picture t={t} />, ...(t.card === null ? { more: 1.24 } : {}) });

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
  const els = useRef<Partial<Record<Goal, HTMLElement | null>>>({}), pulls = useRef(false);
  pulls.current = now !== null;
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
        if (el != null) el.style.transform = `translate(${((x - box.offset.x) / k).toFixed(1)}px, ${((y + h * (pulls.current ? 0.62 : /* what it can grow into is told of below her */ 0.2) - box.offset.y) / k).toFixed(1)}px)`;
      }
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [box]);
  return <>{(["ribs", "mouth", "racks"] as const).map((g) => <div key={g} ref={(el) => { els.current[g] = el; }} className="hf-goes" data-of={g} aria-hidden="true" {...(on(g) > 0 ? { "data-shows": "" } : {})} {...(goal === g ? { "data-hot": "" } : {})}><b>{WRECKS[DOES[g]]}<span>{says[g]}</span></b></div>)}</>;
}
