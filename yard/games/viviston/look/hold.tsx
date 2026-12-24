// The page after a fight in the new look is the fight gone quiet (asked for so, 2026-12-23). She stands where she stood, and what she caught is in her
// hands: each part that can be had of one wreck, and the wreck itself; the other wrecks wait in hands along her back, or in the cubicle where she stowed them. A part is pulled to her ribs and is built in, anything of a wreck to
// her mouth is eaten, to her racks is stripped. Or it is pressed: what is picked waits for that, and its name, or what a wreck is good for, is the button (`client/picked.tsx`). A wreck that can go two ways is lifted by a press on itself, and a press on the place puts it there (`carry.tsx`).

import type { CSSProperties, FocusEvent, MouseEvent as Clicked, PointerEvent as Pointed, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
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
import { her } from "../client/her-layer.tsx";
import { Mark } from "../client/marks.tsx";
import type { AskOf, Props } from "../client/parts.tsx";
import { Exchange, Page, isPhone } from "../client/parts.tsx";
import { pace } from "../client/move/pace.ts";
import { Named, Picked } from "../client/picked.tsx";
import type { Will } from "../client/point.ts";
import { point } from "../client/point.ts";
import { Signed } from "../client/signed.tsx";
import { sound } from "../client/sound/mouth.ts";
import { shut } from "../client/steps/open.ts";
import { PICKS, WRECKS } from "../client/words.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useCarry } from "./carry.tsx";
import type { InHand } from "./hands.tsx";
import { Hands, STANDS } from "./hands.tsx";
import type { HandSpot, Laid } from "./hold-lay.ts";
import { WRECK, layOf } from "./hold-lay.ts";
import { Icon } from "./icon.tsx";
import { Places, meets, onHer } from "./places.tsx";
import type { Sized } from "./row.ts";
import { WIDE } from "./row.ts";
import { partIn } from "./parts.ts";
import { pictureOf } from "./station.tsx";
import { standsOf } from "./stand.ts";
import { Stowed, inCubicle, useStands } from "./stowed.tsx";
import type { Berths } from "./stows.ts";
import { berthsBy, cubicleOf } from "./stows.ts";
import { brings, picturesOf, useTogether } from "./there.ts";

/** Where a thing can be pulled to, and what comes of it there. */
type Goal = "ribs" | "mouth" | "racks";
const GOALS = ["racks", "ribs", "mouth"] as const satisfies readonly Goal[];
const DOES = { ribs: "graft", mouth: "eat", racks: "strip" } as const satisfies Record<Goal, string>;

export function HeldPage(props: Props) {
  const { obs } = props.model, page = obs?.page !== undefined && "ask" in obs.page && obs.page.ask === "wrecks" ? (obs.page as AskOf<"wrecks">) : null;
  return page === null || obs === null ? null : <Held {...props} page={page} obs={obs} />;
}
function Held(props: Props & { readonly page: AskOf<"wrecks">; readonly obs: NonNullable<Props["model"]["obs"]> }) {
  const { box, model, send, page, obs } = props, phone = isPhone(box), k = box.scale, arms = Math.min(obs.arms.length, STANDS);
  // The one the player has brought up; else the first that is still to be dealt with.
  const [chosen, choose] = useState<number | null>(null), says = useFirst(), [near, nears] = useState<string | null>(null), took = useRef<Took | null>(null);
  const open = page.wrecks.flatMap((w, i) => (w.fate === null ? [i] : [])), shown = chosen !== null && open.includes(chosen) ? chosen : (open[0] ?? -1);
  const hold = { all: obs.racks.all, parts: obs.racks.parts, containers: obs.containers }, was = useRef<Berths | null>(null), berths = berthsBy(hold, page.wrecks, was.current), some = page.wrecks.some((w) => w.at !== undefined);
  useEffect(() => { was.current = berths; }); useStands(some ? berths : null);
  /** The cubicle a wreck stands in as long as it is not its turn, and the one that was up before this one. */
  const inHer = page.wrecks.map((w) => cubicleOf(hold, w, berths)), last = useRef({ now: shown, before: -1 }); if (last.current.now !== shown) last.current = { now: shown, before: last.current.now };
  const stowed = open.filter((i) => i !== shown && inHer[i] !== null), waits = open.filter((i) => i !== shown && inHer[i] === null);
  const { up, waiting } = useMemo(() => roomFor((more) => layOf(box, page.wrecks, shown, waits, arms, more), phone), [box, page.wrecks, shown, waits.join(), arms]);
  /** It comes out of its cubicle, and goes back into it, as large as it stands there. */
  const outOf = (t: HandSpot): NonNullable<InHand["from"]> => () => { const at = inHer[t.wreck], p = at == null ? null : inCubicle(at); return p === null ? null : { x: p.x, y: p.y, s: p.w / (t.thing.w * k * WRECK) }; };
  const hands = [...up, ...waiting].map((t) => (t.card === null && inHer[t.wreck] != null ? { ...inHand(t), from: outOf(t) } : inHand(t))), come = useTogether(hands.flatMap(picturesOf));
  const can = (goal: Goal, t: HandSpot): boolean => (goal === "ribs" ? t.card !== null && page.graft.open : /* a part joins her, and only the wreck itself goes in by the hatch or to her racks (asked for so, 2026-12-23) */ t.card !== null ? false : goal === "racks" ? page.strip.open && !page.feasts : true);
  /** All that can come of it: where that is one thing only, a press on it does that. */
  const goalsOf = (t: HandSpot): readonly Goal[] => GOALS.filter((g) => can(g, t)), /** The one of a wreck's buttons that the mouse is on. */ [aims, aim] = useState<Goal | null>(null);
  const puts = (t: HandSpot, goal: Goal): void => { const key = buttonOf(t, goal)?.dataset["actionKey"]; if (key === undefined) return; aim(null); took.current = { key, at: performance.now() }; send({ kind: "act", key: key as ActionKey }); };
  const buttonOf = (t: HandSpot, goal: Goal): HTMLButtonElement | null => root.current?.querySelector<HTMLButtonElement>(`.hf-put[data-action-key="${keyOf(t, goal)}"]`) ?? null;
  const { carried, at, root, thing, place, page: pressed, back } = useCarry<Goal>({
    busy: model.shell.busy,
    over: (id, p) => { const t = up.find((q) => q.id === id), goals = onHer(); return t === undefined || goals === null ? null : ((["mouth", "ribs", "racks"] as const).find((g) => can(g, t) && meets(goals[g], p)) ?? null); },
    lifts: (id) => { const { x, y } = (up.find((q) => q.id === id) ?? up[0] as HandSpot).thing; return { x: x * k + box.offset.x, y: (y + (phone ? 6 : 16)) * k + box.offset.y }; },
    held: (goal) => onHer()?.[goal] ?? null,
    put: (id, goal) => { const t = up.find((q) => q.id === id); if (t !== undefined) puts(t, goal); },
  });
  const now = up.find((t) => t.id === carried?.id) ?? null, looked = now ?? up.find((t) => t.id === near) ?? null, goal = now === null ? (looked === null ? null : aims) : (carried?.goal ?? null);
  /** What the mouse or a key is on is picked; else the first press picks it. */
  const presses = (t: HandSpot) => (e: Clicked<HTMLElement>): void => {
    const to = goalsOf(t), picked = near === t.id || e.detail === 0; if (model.shell.busy || (picked && to.length > 1)) return thing(t.id).onClick(e);
    e.stopPropagation(); shut(); if (!picked) nears(t.id); else if (to[0] !== undefined) puts(t, to[0]);
  };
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
  // What the next wrecks have is in her hands at once when it is their turn.
  useEffect(() => { for (const c of page.wrecks.flatMap((w) => w.parts)) { const own = partIn(c.id); if (own !== null) void brings(own); } }, [page.wrecks]);
  /** What she eats goes to her mouth, what is left of a wreck away; a part that she builds in has a way of its own (`move/arrive.tsx`). */
  const leaves = (id: string): { readonly to: (Spot & { readonly s?: number }) | null } | null => {
    const [verb, wreck, card] = took.current?.key.split(":") ?? [], [mine, find] = id.split(":"), i = Number(mine), at = page.wrecks[i]?.at;
    // The turn of another has come, and it is put back.
    if (find === "wreck" && stowed.includes(i)) { const p = inCubicle(at!); return p === null ? null : { to: { x: p.x, y: p.y, s: 0.8 } }; }
    if (mine !== wreck || (verb === "graft" && find === card)) return null;
    return { to: verb === "eat" ? (onHer()?.mouth ?? null) : /* what is left of it is a container where it stood */ verb === "strip" && at !== undefined ? inCubicle(at) : null };
  };
  // Under the name of every wreck, with the signs of the drops at her mouth and her racks (asked for so, 2026-12-23).
  const worth = (foe: string, named = false): ReactNode => <Worth foe={foe} named={named} blood={page.eat} containers={page.strip.n} both={page.feasts} open={page.feasts || page.strip.open} small={phone} />;
  const placed = (t: Sized): CSSProperties => ({ left: t.x - t.w / 2, top: t.y - t.h / 2, width: t.w, height: t.h });
  const letters = lettersOf(up, phone);
  const off = (t: HandSpot): object => (looked !== null && looked.id !== t.id ? { "data-off": "" } : {});
  const seen = (t: HandSpot): object => ({ onPointerEnter: (e: Pointed) => { if (e.pointerType !== "touch") nears(t.id); }, onPointerMove: (e: Pointed) => { if (e.pointerType !== "touch" && e.buttons === 0) nears(t.id); }, onPointerLeave: (e: Pointed) => { if (e.pointerType !== "touch") nears(null); }, onFocus: (e: FocusEvent) => { if (e.target.matches(":focus-visible")) nears(t.id); }, onBlur: (e: FocusEvent) => { if (e.relatedTarget !== null && !e.currentTarget.contains(e.relatedTarget)) nears(null); } });
  return (
    <Page {...props} at="wrecks" stand={standsOf(box)} rest={box.size.h * 0.42} without="touch">
      <Hands things={come ? hands : []} arms={arms} box={box} root={root} near={/* what is dealt with is pointed at no more */ looked?.id ?? null} lifted={now?.id ?? null} before={carried?.by === "pull" || carried?.by === "mouse" || (now !== null && goal !== null)} at={at} leaves={leaves} />
      <div ref={root} className="hf-hold" {...(come ? {} : { "data-coming": "" })} {...(now === null ? {} : { "data-lifted": "" })} {...(now !== null && carried?.by === "pull" ? { "data-pulled": "" } : {})} {...pressed} onClick={() => { pressed.onClick(); nears(null); }} onClickCapture={(e) => { pressed.onClickCapture(e); const key = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-action-key]")?.dataset["actionKey"] : undefined; if (key !== undefined) took.current = { key, at: performance.now() }; }}>
        <section className="hf-wreck">
          {up.map((t) => (
            <span key={t.id} className="hf-thing-at" data-solid="" data-thing={t.id} {...off(t)} {...(now?.id === t.id ? { "data-up": "" } : {})} style={placed(t.all)} {...seen(t)} onDragStart={(e) => e.preventDefault()}>
              <button type="button" className="hf-part" data-control={`lift-${t.id.replace(":", "-")}`} {...thing(t.id)} onClick={presses(t)} onContextMenu={(e) => { if (t.card !== null) { e.preventDefault(); e.stopPropagation(); send({ kind: "local", msg: { m: "pair", pair: t.card } }); } }}>
                {t.card !== null
                  ? <><Picked.Provider value={now === null && looked?.id === t.id && page.graft.open}><Told card={t.card} size={letters} wide={wordsOf(t, phone)} /></Picked.Provider><span className="hf-hold-grip" data-side={t.grip.side} style={{ left: t.thing.x + t.grip.x - t.all.x + t.all.w / 2, top: t.thing.y + t.grip.y - t.all.y + t.all.h / 2 }}><span data-word="grip"><Grip face={faceOf(t.card)} size={phone ? 24 : 44} /></span></span></>
                  : <span className="hf-hold-told" style={{ fontSize: phone ? 12 : 18 }}><b>{nameOf(t.foe)}</b>{worth(t.foe)}</span>}
                <Find t={t} held={t.card === null && (now === null || now.id === t.id) || now?.id === t.id} />
              </button>
              {t.card === null && now === null && looked?.id === t.id && <span className="hf-hold-told hf-outs" style={{ fontSize: phone ? 12 : 18 }}><b aria-hidden="true">{nameOf(t.foe)}</b><span>{goalsOf(t).toReversed().map((g) => (
                <span key={g} onPointerEnter={(e) => { if (e.pointerType !== "touch") aim(g); }} onPointerLeave={() => aim(null)}><ActionButton actionKey={keyOf(t, g)} className="hf-press" control={`now-${DOES[g]}-${t.wreck}`} tip={null}>{g === "mouth" ? <>{PICKS.eat} <Mark name="blood" size={phone ? 11 : 17} />{page.eat}</> : <>{PICKS.strip} <Icon id="box" size={phone ? 13 : 20} />{page.strip.n}</>}<Mark name="go" size={phone ? 11 : 15} /></ActionButton></span>
              ))}</span></span>}
            </span>
          ))}
        </section>
        {waiting.map((t) => <button key={t.id} type="button" className="hf-waits" data-end={t.end} data-control={`wreck-${t.wreck}`} {...(looked === null ? {} : { "data-off": "" })} style={{ ...placed(t.all), "--wide": `${t.thing.w}px` } as CSSProperties} onClick={(e) => { e.stopPropagation(); if (now !== null) back(); choose(t.wreck); }}><Find t={t} held={false} />{worth(t.foe, true)}</button>)}
        {stowed.map((i) => <Stowed key={`in${i}`} at={inHer[i]!} foe={page.wrecks[i]!.foe} n={i} says={{ title: nameOf(page.wrecks[i]!.foe), line: WRECKS.worth(page.eat, page.feasts || page.strip.open ? page.strip.n : null, page.feasts) }} box={box} off={now !== null} back={last.current.before === i} onPress={() => { if (now !== null) back(); choose(i); }} />)}
        <Goals looked={looked} lifted={now !== null} goal={goal} can={can} box={box} obs={obs} into={page.wrecks[shown]?.at ?? null} says={{
          ribs: <>{looked?.card != null && <Signed>{faceOf(looked.card).name}</Signed>}{page.graft.overboard && <small><Exchange obs={obs} room={page.graft} /></small>}</>,
          mouth: <><Mark name="blood" size={phone ? 13 : 19} />{obs.blood} → <u>{obs.blood + page.eat}</u>{page.feasts && page.strip.n > 0 && <><Icon id="box" size={phone ? 14 : 21} />{obs.containers} → <u>{obs.containers + page.strip.n}</u></>}</>,
          racks: page.strip.open ? <><Icon id="box" size={phone ? 14 : 21} />{obs.containers} → <u>{obs.containers + page.strip.n}</u></> : <>No free cubicle</>,
        }} full={!page.strip.open && !page.feasts} eats={() => took.current?.key.startsWith("eat:") === true && performance.now() - took.current.at < 300}>
          {(g) => <span {...place(g)}>{(g === "ribs" ? up.filter((t) => t.card !== null) : up.slice(0, 1)).map((t) => <ActionButton key={t.id} actionKey={keyOf(t, g)} className="hf-put" control={`${DOES[g]}-${t.wreck}`} tip={null} attrs={now !== null && can(g, now) && (g !== "ribs" || t.id === now.id) ? { "data-on": "" } : {}}>{null}</ActionButton>)}</span>}
        </Goals>
        {/* These words, only the first two times, and there until something is taken (asked for so, 2026-12-23). */}
        {says && page.strip.open && !page.feasts && page.wrecks.every((w) => w.fate === null) && <p className="hf-pull" {...(phone || waiting.length > 0 ? { "data-aside": "" } : {})}>Take one.</p>}
      </div>
    </Page>
  );
}
/** What a wreck is good for: so much blood, or, where she `both` eats and strips, and so many containers. */
function Worth({ foe, named, blood, containers, both, open, small }: { readonly foe: string; /** Its name is over it and is one target with it: else a finger on the name takes the nearest number, which may be the next wreck's. */ readonly named: boolean; readonly blood: number; readonly containers: number; readonly both: boolean; /** She has a rack for them. */ readonly open: boolean; readonly small: boolean }) {
  const tip = useTip({ title: nameOf(foe), line: WRECKS.worth(blood, open ? containers : null, both) }, { focusable: false, /* a tap on it is the wreck's, and a finger that is held explains */ acts: true });
  const goods = <span className="hf-worth" {...(named ? {} : tip)} aria-label={[...(blood > 0 ? [`${blood} blood`] : []), ...(open && containers > 0 ? [`${containers} container${containers === 1 ? "" : "s"}`] : [])].join(both ? " and " : ", or ")}>{blood > 0 && <><Mark name="blood" size={small ? 11 : 17} />{blood}</>}{open && blood > 0 && containers > 0 && <i>{both ? "and" : "or"}</i>}{open && containers > 0 && <><Icon id="box" size={small ? 13 : 20} />{containers}</>}</span>;
  return named ? <span className="hf-called" {...tip}><b>{nameOf(foe)}</b>{goods}</span> : goods;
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
const wordsOf = (t: HandSpot, phone: boolean): number => Math.min(t.all.w, WIDE[phone ? "phone" : "desktop"] + (phone ? 0 : 16));
/** How large the words over all of them are: as large as the longest can be (asked for so, 2026-12-23). */
const LETTERS = { desk: [16, 18], phone: [12, 13] } as const, lettersFor = (t: HandSpot, phone: boolean): number => { const [least, most] = LETTERS[phone ? "phone" : "desk"]; return t.card === null ? most : lettersIn(faceOf(t.card), wordsOf(t, phone), t.words, least, most, true, 1.4); };
const lettersOf = (up: readonly HandSpot[], phone: boolean): number => Math.min(...up.map((t) => lettersFor(t, phone))) || LETTERS[phone ? "phone" : "desk"][0];
/** All of it stands a little lower where the longest words have no room over it: the last line of them lay on what is held out (2026-12-23). */
function roomFor(lay: (more: number) => Laid, phone: boolean): Laid { let more = 0, laid = lay(0); while (more < 48 && laid.up.some((t) => lettersFor(t, phone) === 0)) laid = lay((more += 6)); return laid; }
/** What a part is called, how strong it holds and what it does, over the hand that has it. */
function Told({ card, size, wide }: { readonly card: CardOffer; readonly size: number; readonly wide: number }) {
  const face = faceOf(card);
  return <span className="hf-hold-told" style={{ fontSize: size, left: `calc(50% - ${wide / 2}px)`, right: `calc(50% - ${wide / 2}px)` }}><b><Named {...PICKS.take(face.name)}><Signed>{face.name}</Signed></Named></b>{face.way !== null && <i>{face.way}</i>}<span><Does face={face} /></span></span>;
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
/**
 * She says herself where a thing can go: a rib is lit, a rack opens, her mouth opens, and what it comes to stands there: no button does (asked for so, 2026-12-23).
 * They do while something is pointed at, and while it is up they are what is pressed for it.
 */
function Goals({ looked, lifted, goal, can, box, obs, into, says, full, eats, children }: { /** The cubicle that its container will stand in, if it was stowed. */ readonly into: number | null; /** What was put last went to her mouth, just now. */ readonly eats: () => boolean; readonly looked: HandSpot | null; readonly lifted: boolean; readonly goal: Goal | null; readonly can: (g: Goal, t: HandSpot) => boolean; readonly box: Props["box"]; readonly obs: { readonly containers: number; readonly racks: { readonly all: number } }; readonly says: Readonly<Record<Goal, ReactNode>>; /** Her racks take nothing: they say so, and are not lit. */ readonly full: boolean; readonly children: (g: Goal) => ReactNode }) {
  // Her jaws are shut when what she eats is inside, and not before (asked for so, 2026-12-23).
  const shuts = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // All of them alike, and the one that it is over more than the others.
  const on = (g: Goal): number => (looked !== null && can(g, looked) ? (goal === g ? 1 : 0.55) : 0), [ribs, mouth, racks] = [on("ribs"), on("mouth"), on("racks")];
  useEffect(() => {
    const ship = her(), goals = onHer();
    if (ship === null || goals === null) return;
    const next = (into === null ? null : ship.place(`cubicle:${into}`))?.x ?? ship.place(`rack:${Math.min(obs.containers, obs.racks.all - 1)}`)?.x ?? goals.racks.x;
    // Each lamp is in the bay where what it is for is let go.
    clearTimeout(shuts.current);
    if (mouth === 0 && eats()) shuts.current = setTimeout(() => { void her()?.tell({ gapes: 0 }); }, SHUTS * pace());
    void ship.tell({ ...(mouth === 0 && eats() ? {} : { gapes: mouth }), lamps: [{ x: goals.ribs.x, on: ribs }, { x: next, on: racks }] });
  }, [ribs, mouth, racks, into]);
  useEffect(() => () => { clearTimeout(shuts.current); void her()?.tell({ lamps: [] }); setTimeout(() => { void her()?.tell({ gapes: 0 }); }, eats() ? SHUTS * pace() : 0); }, []);
  return <Places all={GOALS} where={onHer} box={box} lifted={lifted} goal={goal} shows={(g) => on(g) > 0} none={(g) => g === "racks" && full && looked !== null && looked.card === null} says={says}>{children}</Places>;
}
