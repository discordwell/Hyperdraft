// The page after a fight in the new look is the fight gone quiet (asked for so, 2026-12-23). She stands where she stood, and what she caught is in her
// hands: each part that can be had of one wreck, and the wreck itself; the other wrecks wait in hands along her back. A part is pulled to her ribs and is built in, anything of a wreck to
// her mouth is eaten, to her racks is stripped; or a press lifts it, and a press on the place puts it there (`carry.tsx`).

import type { CSSProperties, FocusEvent, PointerEvent as Pointed, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { CardOffer } from "../rules/types.ts";
import { Does, Grip } from "../client/card.tsx";
import { nameOf } from "../client/engine.ts";
import { faceOf } from "../client/face.ts";
import type { Spot } from "../client/fight/arms-types.ts";
import { known, learnt } from "../client/fight/teach.ts";
import { Wreck } from "../client/fight/wreck.tsx";
import { lettersIn } from "../client/fit.ts";
import { her, placeOf } from "../client/her-layer.tsx";
import { Box, Mark } from "../client/marks.tsx";
import type { AskOf, Props } from "../client/parts.tsx";
import { Exchange, Page, isPhone } from "../client/parts.tsx";
import { pace } from "../client/move/pace.ts";
import type { Will } from "../client/point.ts";
import { point } from "../client/point.ts";
import type { Mark as Place } from "../client/ship.ts";
import { sound } from "../client/sound/mouth.ts";
import { useCarry } from "./carry.tsx";
import type { InHand } from "./hands.tsx";
import { Hands } from "./hands.tsx";
import type { HandSpot } from "./hold-lay.ts";
import { WRECK, layOf } from "./hold-lay.ts";
import { Places, meets, onHer } from "./places.tsx";
import type { Sized } from "./row.ts";
import { WIDE } from "./row.ts";
import { partIn } from "./parts.ts";
import { pictureOf } from "./station.tsx";
import { standsOf } from "./stand.ts";

/** Where a thing can be pulled to, and what comes of it there. */
type Goal = "ribs" | "mouth" | "racks";
const GOALS = ["racks", "ribs", "mouth"] as const satisfies readonly Goal[];
const DOES = { ribs: "graft", mouth: "eat", racks: "strip" } as const satisfies Record<Goal, string>;

export function HeldPage(props: Props) {
  const { obs } = props.model, page = obs?.page !== undefined && "ask" in obs.page && obs.page.ask === "wrecks" ? (obs.page as AskOf<"wrecks">) : null;
  return page === null || obs === null ? null : <Held {...props} page={page} obs={obs} />;
}
function Held(props: Props & { readonly page: AskOf<"wrecks">; readonly obs: NonNullable<Props["model"]["obs"]> }) {
  const { box, model, send, page, obs } = props, phone = isPhone(box), k = box.scale;
  // The one the player has brought up; else the first that is still to be dealt with.
  const [chosen, choose] = useState<number | null>(null), says = useFirst(), [near, nears] = useState<string | null>(null), took = useRef<Took | null>(null);
  const open = page.wrecks.flatMap((w, i) => (w.fate === null ? [i] : [])), shown = chosen !== null && open.includes(chosen) ? chosen : (open[0] ?? -1);
  const { up, waiting } = layOf(box, page.wrecks, shown, open.filter((i) => i !== shown), obs.arms.length);
  const can = (goal: Goal, t: HandSpot): boolean => (goal === "ribs" ? t.card !== null && page.graft.open : /* a part joins her, and only the wreck itself goes in by the hatch or to her racks (asked for so, 2026-12-23) */ t.card !== null ? false : goal === "racks" ? page.strip.open && !page.feasts : true);
  const buttonOf = (t: HandSpot, goal: Goal): HTMLButtonElement | null => root.current?.querySelector<HTMLButtonElement>(`.hf-put[data-action-key="${keyOf(t, goal)}"]`) ?? null;
  const { carried, at, root, thing, place, page: pressed, back } = useCarry<Goal>({
    busy: model.shell.busy,
    over: (id, p) => { const t = up.find((q) => q.id === id), goals = onHer(); return t === undefined || goals === null ? null : ((["mouth", "ribs", "racks"] as const).find((g) => can(g, t) && meets(goals[g], p)) ?? null); },
    lifts: (id) => { const { x, y } = (up.find((q) => q.id === id) ?? up[0] as HandSpot).thing; return { x: x * k + box.offset.x, y: (y + (phone ? 6 : 16)) * k + box.offset.y }; },
    held: (goal) => onHer()?.[goal] ?? null,
    put: (id, goal) => {
      const t = up.find((q) => q.id === id), key = t === undefined ? undefined : buttonOf(t, goal)?.dataset["actionKey"];
      if (key === undefined) return;
      took.current = { key, at: performance.now() };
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
  useEffect(() => { if (goal === "mouth") sound.gapes(); }, [goal]);
  /** What she eats goes to her mouth, what is left of a wreck away; a part that she builds in has a way of its own (`move/arrive.tsx`). */
  const leaves = (id: string): { readonly to: Spot | null } | null => {
    const [verb, wreck, card] = took.current?.key.split(":") ?? [], [mine, find] = id.split(":");
    if (mine !== wreck || (verb === "graft" && find === card)) return null;
    return { to: verb === "eat" ? (onHer()?.mouth ?? null) : null };
  };
  // Under the name of every wreck, with the signs of the drops at her mouth and her racks (asked for so, 2026-12-23).
  const worth = <Worth blood={page.eat} containers={page.feasts || page.strip.open ? page.strip.n : 0} both={page.feasts} small={phone} />;
  const placed = (t: Sized): CSSProperties => ({ left: t.x - t.w / 2, top: t.y - t.h / 2, width: t.w, height: t.h });
  const letters = lettersOf(up, phone);
  const off = (t: HandSpot): object => (now !== null && now.id !== t.id ? { "data-off": "" } : {});
  const seen = (t: HandSpot): object => ({ onPointerEnter: (e: Pointed) => { if (e.pointerType !== "touch") nears(t.id); }, onPointerLeave: () => nears(null), onFocus: (e: FocusEvent) => { if (e.target.matches(":focus-visible")) nears(t.id); }, onBlur: () => nears(null) });
  return (
    <Page {...props} at="wrecks" stand={standsOf(box)} rest={box.size.h * 0.42} without="touch">
      <Hands things={[...up, ...waiting].map(inHand)} arms={obs.arms.length} box={box} root={root} near={/* what is dealt with is pointed at no more */ looked?.id ?? null} lifted={now?.id ?? null} before={carried?.by === "pull" || carried?.by === "mouse" || goal !== null} at={at} leaves={leaves} />
      <div ref={root} className="hf-hold" {...(now === null ? {} : { "data-lifted": "" })} {...(now !== null && carried?.by === "pull" ? { "data-pulled": "" } : {})} {...pressed} onClickCapture={(e) => { pressed.onClickCapture(e); const key = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-action-key]")?.dataset["actionKey"] : undefined; if (key !== undefined) took.current = { key, at: performance.now() }; }}>
        <section className="hf-wreck">
          {up.map((t) => (
            <span key={t.id} className="hf-thing-at" data-solid="" data-thing={t.id} {...off(t)} {...(now?.id === t.id ? { "data-up": "" } : {})} style={placed(t.all)} {...seen(t)} onDragStart={(e) => e.preventDefault()}>
              {/* A press on it takes nothing: it is up then, and she shows where it can go (asked for so, 2026-12-23). */}
              <button type="button" className="hf-part" data-control={`lift-${t.id.replace(":", "-")}`} {...thing(t.id)} onContextMenu={(e) => { if (t.card !== null) { e.preventDefault(); e.stopPropagation(); send({ kind: "local", msg: { m: "pair", pair: t.card } }); } }}>
                {t.card !== null
                  ? <><Told card={t.card} size={letters} wide={wordsOf(t, phone)} /><span className="hf-hold-grip" style={{ left: t.thing.x + t.grip.x - t.all.x + t.all.w / 2, top: t.thing.y + t.grip.y - t.all.y + t.all.h / 2 }}><Grip face={faceOf(t.card)} size={phone ? 24 : 44} /></span></>
                  : <span className="hf-hold-told" style={{ fontSize: phone ? 12 : 18 }}><b>{nameOf(t.foe)}</b>{worth}</span>}
                <Find t={t} held={t.card === null && (now === null || now.id === t.id) || now?.id === t.id} />
              </button>
            </span>
          ))}
        </section>
        {waiting.map((t) => <button key={t.id} type="button" className="hf-waits" data-end={t.end} data-control={`wreck-${t.wreck}`} {...(now === null ? {} : { "data-off": "" })} style={{ ...placed(t.all), "--wide": `${t.thing.w}px` } as CSSProperties} onClick={(e) => { e.stopPropagation(); if (now !== null) back(); choose(t.wreck); }}><Find t={t} held={false} /><b>{nameOf(t.foe)}</b>{worth}</button>)}
        <Goals looked={looked} lifted={now !== null} goal={goal} can={can} box={box} obs={obs} says={{
          ribs: <>{looked?.card != null && faceOf(looked.card).name}{page.graft.overboard && <small><Exchange obs={obs} room={page.graft} /></small>}</>,
          mouth: <><Mark name="blood" size={phone ? 13 : 19} />{obs.blood} → <u>{obs.blood + page.eat}</u>{page.feasts && page.strip.n > 0 && <><Box i={obs.containers} racks={obs.racks.all} size={phone ? 9 : 14} />{obs.containers} → <u>{obs.containers + page.strip.n}</u></>}</>,
          racks: page.strip.open ? <><Box i={obs.containers} racks={obs.racks.all} size={phone ? 9 : 14} />{obs.containers} → <u>{obs.containers + page.strip.n}</u></> : <>No free rack</>,
        }} full={!page.strip.open && !page.feasts} eats={() => took.current?.key.startsWith("eat:") === true && performance.now() - took.current.at < 300}>
          {(g) => <span {...place(g)}>{(g === "ribs" ? up.filter((t) => t.card !== null) : up.slice(0, 1)).map((t) => <ActionButton key={t.id} actionKey={keyOf(t, g)} className="hf-put" control={`${DOES[g]}-${t.wreck}`} tip={null} attrs={now !== null && can(g, now) && (g !== "ribs" || t.id === now.id) ? { "data-on": "" } : {}}>{null}</ActionButton>)}</span>}
        </Goals>
        {/* These words, only the first two times, and there until something is taken (asked for so, 2026-12-23). */}
        {says && page.strip.open && !page.feasts && page.wrecks.every((w) => w.fate === null) && <p className="hf-pull" {...(waiting.length > 0 ? { "data-aside": "" } : {})}>Take one.{phone && /* she has the body there that she had; on her open one it is seen where each goes, and no sentence says it (asked for so, 2026-12-23) */ " A part goes to her ribs. A wreck goes to her mouth for blood, or to her racks for a container."}</p>}
      </div>
    </Page>
  );
}
/** What a wreck is good for: so much blood, or, where she `both` eats and strips, and so many containers. */
function Worth({ blood, containers, both, small }: { readonly blood: number; readonly containers: number; readonly both: boolean; readonly small: boolean }) {
  return <span className="hf-worth" aria-label={[...(blood > 0 ? [`${blood} blood`] : []), ...(containers > 0 ? [`${containers} container${containers === 1 ? "" : "s"}`] : [])].join(both ? " and " : ", or ")}>{blood > 0 && <><Mark name="blood" size={small ? 11 : 17} />{blood}</>}{blood > 0 && containers > 0 && <i>{both ? "and" : "or"}</i>}{containers > 0 && <><Box i={0} size={small ? 8 : 13} />{containers}</>}</span>;
}
const keyOf = (t: HandSpot, goal: Goal): string => `${DOES[goal]}:${t.wreck}${goal === "ribs" ? `:${t.card?.id}` : ""}`;
/** Whether this is one of the first two times that the page is there. */
function useFirst(): boolean {
  const [first] = useState(() => (["pull", "pull2"] as const).find((x) => !known(x)));
  useEffect(() => { if (first !== undefined) learnt(first); }, []);
  return first !== undefined;
}
/** What the player has done last on this page, by its key. */
type Took = { readonly key: string; readonly at: number };
/** After this long her jaws begin to shut on what she eats, ms as drawn: it is inside after 480 (`goesOff`). */
const SHUTS = 360;

/** The picture of her hand with this very thing in it, where there is one. */
const wholeOf = (t: HandSpot): InHand["whole"] => (t.card === null ? null : partIn(t.card.id));
const inHand = (t: HandSpot): InHand => ({ id: t.id, thing: t.thing, arm: t.arm, waits: t.waits, dot: t.dot, leans: t.leans, whole: wholeOf(t), find: t.card?.id ?? null, looks: <Picture t={t} />, ...(t.card !== null ? {} : t.waits ? { more: WRECK } : /* the last of the row: her hand has it by its far end, and it is clear of what the others hold (asked for so, 2026-12-23) */ { more: WRECK, outer: true as const }) });

/** How wide the words over one may be: over a broad thing no broader than over the others, and they may reach into the gap beside them. */
const wordsOf = (t: HandSpot, phone: boolean): number => Math.min(t.all.w, WIDE[phone ? "phone" : "desktop"]) + (phone ? 0 : 16);
/** How large the words over all of them are: as large as the longest can be (asked for so, 2026-12-23). */
const lettersOf = (up: readonly HandSpot[], phone: boolean): number => { const [least, most] = phone ? [12, 13] : [16, 18]; return Math.min(most, ...up.flatMap((t) => (t.card === null ? [] : [lettersIn(faceOf(t.card), wordsOf(t, phone), t.words, least, most, true, 1.4) || least]))); };
/** What a part is called, how strong it holds and what it does, over the hand that has it. */
function Told({ card, size, wide }: { readonly card: CardOffer; readonly size: number; readonly wide: number }) {
  const face = faceOf(card);
  return <span className="hf-hold-told" style={{ fontSize: size, left: `calc(50% - ${wide / 2}px)`, right: `calc(50% - ${wide / 2}px)` }}><b>{face.name}</b>{face.way !== null && <i>{face.way}</i>}<span><Does face={face} /></span></span>;
}
/** The thing itself, as the page knows it: what is seen is drawn in her hand (`Hands`), and goes with it. */
function Find({ t, held }: { readonly t: HandSpot; readonly held: boolean }) {
  const { x, y, w, h } = t.thing;
  return <span className={held ? "hf-hold-find hf-held" : "hf-hold-find"} data-find={t.id} {...(t.card === null ? {} : { "data-card": t.card.id })} style={{ left: x - w / 2 - (t.all.x - t.all.w / 2), top: y - h / 2 - (t.all.y - t.all.h / 2), width: w, height: h }}><Picture t={t} /></span>;
}
function Picture({ t }: { readonly t: HandSpot }): ReactNode {
  if (t.card === null) return <Wreck id={t.foe} n={t.wreck + 1} w={t.thing.w} />;
  // As it came off the ship, without the flesh that will grow round it in her (asked for so, 2026-12-23).
  const by = pictureOf(t.card);
  return by === null ? null : <img className="hf-pic" src={by.src} alt="" draggable={false} />;
}
/** Where the next free rack is: the racks go on from the last containers as those lie. */
function rackAt(n: number, all: number): Place | null {
  const at = (i: number): Place | null => { const m = i < 0 || i >= all ? null : placeOf(`box:${i}`); return m === null || m.r === 0 ? null : m; }, [a, b] = [at(n - 2), at(n - 4)];
  return a === null || b === null ? null : { x: 2 * a.x - b.x, y: 2 * a.y - b.y, r: a.r };
}
/** How far a hatch opens beforehand. */
const AJAR = 0.4;
/** The hatch before this place; null: a body that has none, or that is not there. */
function hatchOver(id: string): string | null {
  const ship = her(), at = ship?.place(id) ?? null; if (ship === null || at === null) return null;
  return [0, 1, 2, 3, 4].flatMap((rib) => [`hatch:${rib}/0`, `hatch:${rib}/1`]).find((hatch) => { const q = ship.place(hatch); return q?.wide !== undefined && Math.abs(q.x - at.x) < q.wide / 2 && Math.abs(q.y - at.y) < (q.high ?? q.wide) / 2; }) ?? null;
}
/**
 * She says herself where a thing can go: a rib is lit, a rack opens, her mouth opens, and what it comes to stands there: no button does (asked for so, 2026-12-23).
 * They do while something is pointed at, and while it is up they are what is pressed for it.
 */
function Goals({ looked, lifted, goal, can, box, obs, says, full, eats, children }: { /** What was put last went to her mouth, just now. */ readonly eats: () => boolean; readonly looked: HandSpot | null; readonly lifted: boolean; readonly goal: Goal | null; readonly can: (g: Goal, t: HandSpot) => boolean; readonly box: Props["box"]; readonly obs: { readonly containers: number; readonly racks: { readonly all: number } }; readonly says: Readonly<Record<Goal, ReactNode>>; /** Her racks take nothing: they say so, and are not lit. */ readonly full: boolean; readonly children: (g: Goal) => ReactNode }) {
  // Her jaws are shut when what she eats is inside, and not before (asked for so, 2026-12-23).
  const shuts = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // All of them alike, and the one that it is over more than the others.
  const on = (g: Goal): number => (looked !== null && can(g, looked) ? (goal === g ? 1 : 0.55) : 0), [ribs, mouth, racks] = [on("ribs"), on("mouth"), on("racks")];
  useEffect(() => {
    const ship = her(), goals = onHer();
    if (ship === null || goals === null) return;
    const next = rackAt(obs.containers, obs.racks.all)?.x ?? goals.racks.x, far = goals.racks.w * 0.42;
    // Each lamp is in the bay where what it is for is let go.
    clearTimeout(shuts.current);
    if (mouth === 0 && eats()) shuts.current = setTimeout(() => { void her()?.tell({ gapes: 0 }); }, SHUTS * pace());
    // Her hatches are shut here. Only the one that a wreck would go in by stands ajar while that is up, and open when it is there (asked for so, 2026-12-23).
    const into = lifted && racks > 0 ? hatchOver(`rack:${obs.containers}`) : null;
    void ship.tell({ hatches: into === null ? {} : { [into]: racks === 1 ? 1 : AJAR }, ...(mouth === 0 && eats() ? {} : { gapes: mouth }), lamps: [{ x: goals.ribs.x, on: ribs }, { x: Math.max(goals.racks.x - far, Math.min(goals.racks.x + far, next)), on: racks }] });
  }, [ribs, mouth, racks, lifted]);
  useEffect(() => () => { clearTimeout(shuts.current); void her()?.tell({ lamps: [], hatches: {} }); setTimeout(() => { void her()?.tell({ gapes: 0 }); }, eats() ? SHUTS * pace() : 0); }, []);
  return <Places all={GOALS} where={onHer} box={box} lifted={lifted} goal={goal} shows={(g) => on(g) > 0} none={(g) => g === "racks" && full && looked !== null && looked.card === null} says={says}>{children}</Places>;
}
