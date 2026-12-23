// The page after a fight in the new look is the fight gone quiet (asked for so, 2026-12-23). She stands where she stood, and what she caught is in her
// hands: each part that can be had of one wreck, and the wreck itself; the other wrecks wait in hands along her back. A part is pulled to her ribs and is built in, anything of a wreck to
// her mouth is eaten, to her racks is stripped; or a press lifts it, and a press on the place puts it there (`carry.tsx`).

import type { CSSProperties, FocusEvent, PointerEvent as Pointed, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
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
import { Exchange, Page, isPhone } from "../client/parts.tsx";
import type { Will } from "../client/point.ts";
import { point } from "../client/point.ts";
import type { Mark as Place } from "../client/ship.ts";
import { useCarry } from "./carry.tsx";
import type { InHand } from "./hands.tsx";
import { Hands } from "./hands.tsx";
import type { HandSpot } from "./hold-lay.ts";
import { layOf } from "./hold-lay.ts";
import type { Sized } from "./row.ts";
import { partIn } from "./parts.ts";
import { lies } from "./stand.ts";

/** Where a thing can be pulled to, and what comes of it there. */
type Goal = "ribs" | "mouth" | "racks";
const GOALS = ["racks", "ribs", "mouth"] as const satisfies readonly Goal[];
const DOES = { ribs: "graft", mouth: "eat", racks: "strip" } as const satisfies Record<Goal, string>;

/** The way from her stern to her bow, and what lies along it: her mouth ahead of the first rib, her racks by the last ones. */
function goalsOf(bow: Spot, stern: Spot): Readonly<Record<Goal, Sized>> {
  const [x, y] = [bow.x - stern.x, bow.y - stern.y], long = Math.hypot(x, y);
  const at = (along: number, up: number, w: number, h: number): Sized => ({ x: stern.x + x * along, y: stern.y + y * along - up * long, w: w * long, h: h * long });
  return { ribs: at(0.79, 0.1, 0.42, 0.27), racks: at(0.27, 0.1, 0.42, 0.27), mouth: at(1.41, 0.06, 0.34, 0.24) };
}
const meets = (g: Sized, p: Spot): boolean => Math.abs(p.x - g.x) < g.w * 0.56 && Math.abs(p.y - g.y) < g.h * 0.72;

export function HeldPage(props: Props) {
  const { obs } = props.model, page = obs?.page !== undefined && "ask" in obs.page && obs.page.ask === "wrecks" ? (obs.page as AskOf<"wrecks">) : null;
  return page === null || obs === null ? null : <Held {...props} page={page} obs={obs} />;
}
function Held(props: Props & { readonly page: AskOf<"wrecks">; readonly obs: NonNullable<Props["model"]["obs"]> }) {
  const { box, model, send, page, obs } = props, phone = isPhone(box), k = box.scale;
  // The one the player has brought up; else the first that is still to be dealt with.
  const [chosen, choose] = useState<number | null>(null), says = useFirst(), [near, nears] = useState<string | null>(null), took = useRef<Took | null>(null);
  const open = page.wrecks.flatMap((w, i) => (w.fate === null ? [i] : [])), shown = chosen !== null && open.includes(chosen) ? chosen : (open[0] ?? -1);
  const laid = layOf(box, page.wrecks, shown, open.filter((i) => i !== shown), obs.arms.length), { waiting } = laid;
  // What is painted in her hand is tall and narrow, and its grip stands beside it.
  const up = laid.up.map((t) => (wholeOf(t) === null ? t : { ...t, thing: { ...t.thing, w: Math.min(t.thing.w, t.thing.h * 0.8) } }));
  const can = (goal: Goal, t: HandSpot): boolean => (goal === "ribs" ? t.card !== null && page.graft.open : goal === "racks" ? page.strip.open && !page.feasts : true);
  const buttonOf = (t: HandSpot, goal: Goal): HTMLButtonElement | null => root.current?.querySelector<HTMLButtonElement>(`.hf-put[data-action-key="${keyOf(t, goal)}"]`) ?? null;
  const { carried, at, root, thing, place, page: pressed, back } = useCarry<Goal>({
    busy: model.shell.busy,
    over: (id, p) => { const t = up.find((q) => q.id === id), goals = goalsNow(); return t === undefined || goals === null ? null : ((["mouth", "ribs", "racks"] as const).find((g) => can(g, t) && meets(goals[g], p)) ?? null); },
    lifts: (id) => { const { x, y } = (up.find((q) => q.id === id) ?? up[0] as HandSpot).thing; return { x: x * k + box.offset.x, y: (y + (phone ? 6 : 16)) * k + box.offset.y }; },
    held: (goal) => goalsNow()?.[goal] ?? null,
    put: (id, goal) => {
      const t = up.find((q) => q.id === id), key = t === undefined ? undefined : buttonOf(t, goal)?.dataset["actionKey"];
      if (key === undefined) return;
      took.current = { key };
      send({ kind: "act", key: key as ActionKey });
    },
  });
  const now = up.find((t) => t.id === carried?.id) ?? null, looked = now ?? up.find((t) => t.id === near) ?? null, goal = now === null ? null : (carried?.goal ?? null);
  const wills: Readonly<Record<Goal, Will>> = {
    ribs: page.graft.overboard ? {} : { rack: "take" },
    mouth: { blood: obs.blood + page.eat, ...(page.feasts ? { containers: obs.containers + page.strip.n } : {}) },
    racks: { containers: obs.containers + page.strip.n },
  };
  // The bar says beforehand what comes of it, and below her stands what a part can grow into.
  useEffect(() => {
    if (looked === null) return;
    const card = goal === "mouth" || goal === "racks" ? null : looked.card;
    point.at({ maybe: card === null ? null : { is: "card", card }, card: now === null ? card : null, will: goal !== null ? wills[goal] : card !== null && page.graft.open ? wills.ribs : null });
    return () => point.leave();
  }, [looked?.id, now === null, goal]);
  /** What she eats goes to her mouth, what is left of a wreck away; a part that she builds in has a way of its own (`move/arrive.tsx`). */
  const leaves = (id: string): { readonly to: Spot | null } | null => {
    const [verb, wreck, card] = took.current?.key.split(":") ?? [], [mine, find] = id.split(":");
    if (mine !== wreck || (verb === "graft" && find === card)) return null;
    return { to: verb === "eat" ? (goalsNow()?.mouth ?? null) : null };
  };
  const placed = (t: Sized): CSSProperties => ({ left: t.x - t.w / 2, top: t.y - t.h / 2, width: t.w, height: t.h });
  const off = (t: HandSpot): object => (now !== null && now.id !== t.id ? { "data-off": "" } : {});
  const seen = (t: HandSpot): object => ({ onPointerEnter: (e: Pointed) => { if (e.pointerType !== "touch") nears(t.id); }, onPointerLeave: () => nears(null), onFocus: (e: FocusEvent) => { if (e.target.matches(":focus-visible")) nears(t.id); }, onBlur: () => nears(null) });
  return (
    <Page {...props} at="wrecks" stand={standsOf(box)} rest={box.size.h * 0.42} without="touch">
      <Hands things={[...up, ...waiting].map(inHand)} arms={obs.arms.length} box={box} root={root} near={/* what is dealt with is pointed at no more */ looked?.id ?? null} lifted={now?.id ?? null} at={at} leaves={leaves} />
      <div ref={root} className="hf-hold" {...(now === null ? {} : { "data-lifted": "" })} {...(now !== null && carried?.by === "pull" ? { "data-pulled": "" } : {})} {...pressed} onClickCapture={(e) => { pressed.onClickCapture(e); const key = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-action-key]")?.dataset["actionKey"] : undefined; if (key !== undefined) took.current = { key }; }}>
        <section className="hf-wreck">
          {up.map((t) => (
            <span key={t.id} className="hf-thing-at" data-solid="" data-thing={t.id} {...off(t)} {...(now?.id === t.id ? { "data-up": "" } : {})} style={placed(t.all)} {...seen(t)} onDragStart={(e) => e.preventDefault()}>
              {/* A press on it takes nothing: it is up then, and she shows where it can go (asked for so, 2026-12-23). */}
              <button type="button" className="hf-part" data-control={`lift-${t.id.replace(":", "-")}`} {...thing(t.id)} onContextMenu={(e) => { if (t.card !== null) { e.preventDefault(); e.stopPropagation(); send({ kind: "local", msg: { m: "pair", pair: t.card } }); } }}>
                {t.card !== null
                  ? <><Told card={t.card} t={t} phone={phone} /><span className="hf-hold-grip" style={{ left: t.all.w / 2 - t.thing.w * 0.5, top: t.all.h - t.thing.h * 0.98 }}><Grip face={faceOf(t.card)} size={phone ? 24 : 44} /></span></>
                  : <span className="hf-hold-told" style={{ fontSize: phone ? 12 : 18 }}><b>{nameOf(t.foe)}</b></span>}
                <Find t={t} held={t.card === null && (now === null || now.id === t.id) || now?.id === t.id} />
              </button>
            </span>
          ))}
        </section>
        {waiting.map((t) => <button key={t.id} type="button" className="hf-waits" data-end={t.end} data-control={`wreck-${t.wreck}`} {...(now === null ? {} : { "data-off": "" })} style={placed(t.all)} onClick={(e) => { e.stopPropagation(); if (now !== null) back(); choose(t.wreck); }}><Find t={t} held={false} /><b>{nameOf(t.foe)}</b></button>)}
        <Goals looked={looked} lifted={now !== null} goal={goal} can={can} box={box} obs={obs} says={{
          ribs: <>{looked?.card != null && faceOf(looked.card).name}{page.graft.overboard && <small><Exchange obs={obs} room={page.graft} /></small>}</>,
          mouth: <><Mark name="blood" size={phone ? 13 : 19} />{obs.blood} → <u>{obs.blood + page.eat}</u>{page.feasts && page.strip.n > 0 && <><Box i={obs.containers} racks={obs.racks.all} size={phone ? 9 : 14} />{obs.containers} → <u>{obs.containers + page.strip.n}</u></>}</>,
          racks: page.strip.open ? <><Box i={obs.containers} racks={obs.racks.all} size={phone ? 9 : 14} />{obs.containers} → <u>{obs.containers + page.strip.n}</u></> : <>No free rack</>,
        }} full={!page.strip.open && !page.feasts}>
          {(g) => <span {...place(g)}>{(g === "ribs" ? up.filter((t) => t.card !== null) : up.slice(0, 1)).map((t) => <ActionButton key={t.id} actionKey={keyOf(t, g)} className="hf-put" control={`${DOES[g]}-${t.wreck}`} tip={null} attrs={now !== null && can(g, now) && (g !== "ribs" || t.id === now.id) ? { "data-on": "" } : {}}>{null}</ActionButton>)}</span>}
        </Goals>
        {/* These words, and only the first two times (asked for so, 2026-12-23). */}
        {says && page.strip.open && !page.feasts && <p className="hf-pull" {...(waiting.length > 0 ? { "data-aside": "" } : {})}>Take one: pull it to her ribs to keep it, to her mouth for blood, to her racks for a container.</p>}
      </div>
    </Page>
  );
}
const keyOf = (t: HandSpot, goal: Goal): string => `${DOES[goal]}:${t.wreck}${goal === "ribs" ? `:${t.card?.id}` : ""}`;
/** Where the places are now; null: she is not there yet. */
function goalsNow(): ReturnType<typeof goalsOf> | null {
  const ship = her(), bow = ship?.place("rib:0"), stern = ship?.place("rib:4");
  return bow == null || stern == null ? null : goalsOf(bow, stern);
}
/** Where she fought, a little lower: there her hands have room over her. */
function standsOf(box: Props["box"]): Stand {
  const at = lies(box), { w, h } = box.size;
  return { ...at, y: h * 0.605, w: w * (isPhone(box) ? 0.7 : 0.74) };
}
/** Whether this is one of the first two times that the page is there. */
function useFirst(): boolean {
  const [first] = useState(() => (["pull", "pull2"] as const).find((x) => !known(x)));
  useEffect(() => { if (first !== undefined) learnt(first); }, []);
  return first !== undefined;
}
/** What the player has done last on this page, by its key. */
type Took = { readonly key: string };

/** The picture of her hand with this very thing in it, where there is one. */
const wholeOf = (t: HandSpot): InHand["whole"] => (t.card === null ? null : partIn(t.card.id));
const inHand = (t: HandSpot): InHand => ({ id: t.id, thing: t.thing, arm: t.arm, waits: t.waits, whole: wholeOf(t), find: t.card?.id ?? null, looks: <Picture t={t} />, ...(t.card === null ? { more: 1.24 } : {}) });

/** What a part is called, how strong it holds and what it does, over the hand that has it. */
function Told({ card, t, phone }: { readonly card: CardOffer; readonly t: HandSpot; readonly phone: boolean }) {
  const face = faceOf(card), size = lettersIn(face, t.all.w - 6, t.words, phone ? 8.5 : 16, phone ? 12 : 18, true, 1.4) || (phone ? 8.5 : 16);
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
 * She says herself where a thing can go: a rib is lit, a rack opens, her mouth opens, and what it comes to stands there: no button does (asked for so, 2026-12-23).
 * They do while something is pointed at, and while it is up they are what is pressed for it.
 */
function Goals({ looked, lifted, goal, can, box, obs, says, full, children }: { readonly looked: HandSpot | null; readonly lifted: boolean; readonly goal: Goal | null; readonly can: (g: Goal, t: HandSpot) => boolean; readonly box: Props["box"]; readonly obs: { readonly containers: number; readonly racks: { readonly all: number } }; readonly says: Readonly<Record<Goal, ReactNode>>; /** Her racks take nothing: they say so, and are not lit. */ readonly full: boolean; readonly children: (g: Goal) => ReactNode }) {
  const els = useRef<Partial<Record<Goal, HTMLElement | null>>>({});
  // All of them alike, and the one that it is over more than the others.
  const on = (g: Goal): number => (looked !== null && can(g, looked) ? (goal === g ? 1 : 0.55) : 0), [ribs, mouth, racks] = [on("ribs"), on("mouth"), on("racks")];
  useEffect(() => {
    const ship = her(), goals = goalsNow();
    if (ship === null || goals === null) return;
    const next = rackAt(obs.containers, obs.racks.all)?.x ?? goals.racks.x, far = goals.racks.w * 0.42;
    // Each lamp is in the bay where what it is for is let go.
    void ship.tell({ gapes: mouth, lamps: [{ x: goals.ribs.x, on: ribs }, { x: Math.max(goals.racks.x - far, Math.min(goals.racks.x + far, next)), on: racks }] });
  }, [ribs, mouth, racks]);
  useEffect(() => () => { void her()?.tell({ gapes: 0, lamps: [] }); }, []);
  useEffect(() => {
    let frame = 0;
    const draw = (): void => {
      frame = requestAnimationFrame(draw);
      const goals = goalsNow(), k = box.scale;
      if (goals !== null) for (const g of GOALS) {
        const { x, y, w, h } = goals[g];
        els.current[g]?.style.setProperty("transform", `translate(${((x - box.offset.x) / k).toFixed(1)}px, ${((y - box.offset.y) / k).toFixed(1)}px)`);
        els.current[g]?.style.setProperty("--w", `${((w * 1.12) / k).toFixed(0)}px`);
        els.current[g]?.style.setProperty("--h", `${((h * 1.44) / k).toFixed(0)}px`);
      }
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [box]);
  return <>{GOALS.map((g) => {
    const none = g === "racks" && full && looked !== null;
    return <div key={g} ref={(el) => { els.current[g] = el; }} className="hf-goes" data-of={g} {...(on(g) > 0 || none ? { "data-shows": "" } : {})} {...(none ? { "data-none": "" } : {})} {...(lifted ? { "data-lifted": "" } : {})} {...(goal === g ? { "data-hot": "" } : {})}>{children(g)}<b aria-hidden="true">{says[g]}</b></div>;
  })}</>;
}
