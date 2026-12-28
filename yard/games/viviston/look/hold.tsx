// The page after a fight in the new look is the fight gone quiet (asked for so, 2026-12-23). She stands where she stood, and what she caught is in her
// hands: each part that can be had of one wreck, and the wreck itself; the other wrecks wait in hands along her back, or in the cubicle where she stowed them. A part is pulled to her ribs and is built in, anything of a wreck to
// her mouth is eaten, to her racks is stripped. Or it is pressed: what is picked waits for that, and its name, or what a wreck is good for, is the button (`client/picked.tsx`). A wreck that can go two ways is lifted by a press on itself, and a press on the place puts it there (`carry.tsx`).

import type { CSSProperties, FocusEvent, MouseEvent as Clicked, PointerEvent as Pointed, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { cargoIn, nextOf } from "../rules/cubicles.ts";
import type { CardOffer } from "../rules/types.ts";
import { Does, Grip } from "../client/card.tsx";
import { groupSaid, nameOf } from "../client/engine.ts";
import type { PartFace } from '../client/face.ts';
import { faceOf } from "../client/face.ts";
import type { Spot } from "../client/fight/arms-types.ts";
import { known, learnt } from "../client/fight/teach.ts";
import { Wreck } from "../client/fight/wreck.tsx";
import { lettersIn } from "../client/fit.ts";
import { calm, her } from "../client/her-layer.tsx";
import { Face, Mark } from "../client/marks.tsx";
import type { AskOf, Props } from "../client/parts.tsx";
import { Exchange, Go, Page, isPhone } from "../client/parts.tsx";
import type { Rest } from "../client/mouse.ts";
import { mouseAt, pointsAt } from "../client/mouse.ts";
import { opening, pace } from "../client/move/pace.ts";
import { Named, Picked } from "../client/picked.tsx";
import type { Will } from "../client/point.ts";
import { point } from "../client/point.ts";
import { Signed } from "../client/signed.tsx";
import { sound } from "../client/sound/mouth.ts";
import { boxPaint, paintNumber } from "../client/racks.ts";
import { shut } from "../client/steps/open.ts";
import { PICKS, WRECKS, amid } from "../client/words.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { url } from "./art.ts";
import { useCarry } from "./carry.tsx";
import type { InHand } from "./hands.tsx";
import { Hands, STANDS } from "./hands.tsx";
import type { HandSpot, Laid } from "./hold-lay.ts";
import { WRECK, layOf } from "./hold-lay.ts";
import { Icon } from "./icon.tsx";
import type { Open } from "./lit.tsx";
import { Lit, nearestOf, onHerAt, within } from "./lit.tsx";
import { Places, meets, onHer } from "./places.tsx";
import type { Sized } from "./row.ts";
import { WIDE } from "./row.ts";
import { partIn } from "./parts.ts";
import { shipOf } from "./ships.ts";
import { pictureOf } from "./station.tsx";
import { standsOf } from "./stand.ts";
import { Stowed, inCubicle, useStands } from "./stowed.tsx";
import type { Berths } from "./stows.ts";
import { berthsBy, cubicleOf } from "./stows.ts";
import { brings, picturesOf, useTogether } from "./there.ts";
import { type By, prize } from './prize.ts';
import { inked } from './dress.ts';

/** Where a thing can be pulled to, and what comes of it there. */
type Goal = "ribs" | "mouth" | "racks";
const GOALS = ["racks", "ribs", "mouth"] as const satisfies readonly Goal[];
/** Where on her it would be let go of: over her racks, the very cubicle (asked for so, 2026-12-24). */
type Aim = Goal | `racks:${number}`;
const goalOf = (a: Aim): Goal => (a === "ribs" || a === "mouth" ? a : "racks"), cubicleOfAim = (a: Aim | null): number | null => (a?.startsWith("racks:") === true ? Number(a.slice(6)) : null);
/** Her places on this page: a container goes into any free cubicle, in her foremost bay as well (asked for so, 2026-12-24). */
const onHere = (): ReturnType<typeof onHer> => { const on = onHer(); return on === null ? null : { ...on, racks: on.ribs }; };
const DOES = { ribs: "graft", mouth: "eat", racks: "strip" } as const satisfies Record<Goal, string>;

export function HeldPage(props: Props) {
  const { obs } = props.model, page = obs?.page !== undefined && "ask" in obs.page && obs.page.ask === "wrecks" ? (obs.page as AskOf<"wrecks">) : null;
  return page === null || obs === null ? null : page.wrecks.length === 0 ? <Kept {...props} page={page} obs={obs} /> : <Held {...props} page={page} obs={obs} />;
}
type Of = Props & { readonly page: AskOf<"wrecks">; readonly obs: NonNullable<Props["model"]["obs"]> };
/** Somebody aboard keeps the only wreck there is: it is in her hand, their face is at it, and one line says so. */
function Kept(props: Of) {
  const { box, page: { kept = [] }, obs } = props, phone = isPhone(box), arms = Math.min(obs.arms.length, STANDS), root = useRef<HTMLDivElement>(null), at = useRef<Spot>({ x: 0, y: 0 });
  const { up } = useMemo(() => layOf(box, kept.slice(0, 1).map((w) => ({ ...w, parts: [], fate: null })), 0, [], arms, phone ? 10 : 34), [box, kept, arms]), hands = up.map(inHand), come = useTogether(hands.flatMap(picturesOf)), [first] = kept;
  return (
    <Page {...props} at="wrecks" stand={standsOf(box)} rest={box.size.h * 0.42} foot={<Go k="on">{WRECKS.on}</Go>}>
      <Hands things={come ? hands : []} arms={arms} box={box} root={root} near={null} lifted={null} before={false} at={at} />
      <div ref={root} className="hf-hold" {...(come ? {} : { "data-coming": "" })}>
        {first !== undefined && up.map((t) => <span key={t.id} className="hf-thing-at" style={{ left: t.all.x - t.all.w / 2, top: t.all.y - t.all.h / 2, width: t.all.w, height: t.all.h }}><span className="hf-hold-told hf-hold-kept" style={{ fontSize: phone ? 13 : 20 }}><Face id={first.by} size={phone ? 34 : 56} /><span>{WRECKS.only(nameOf(first.by), amid(groupSaid(first.foe, obs.difficulty)))}</span></span><Find t={t} held={false} /></span>)}
      </div>
    </Page>
  );
}
function Held(props: Of) {
  const { box, model, send, page, obs } = props, phone = isPhone(box), k = box.scale, arms = Math.min(obs.arms.length, STANDS);
  // The one the player has brought up; else the first that is still to be dealt with.
  const [chosen, choose] = useState<number | null>(null), says = useFirst(), [near, nears] = useState<string | null>(null), [by, picks] = useState<By>('point'), took = useRef<Took | null>(null);
  /** All she holds: behind those that pay stand the ones that somebody aboard keeps, in their hand or cubicle with that face, and nothing can be done with them (reported 2026-12-24). */
  const every = useMemo((): readonly Shown[] => [...page.wrecks, ...(page.kept ?? []).map((w) => ({ ...w, parts: [], fate: null }))], [page.wrecks, page.kept]), keeps = every.flatMap((w, i) => (w.by === undefined ? [] : [i]));
  const open = page.wrecks.flatMap((w, i) => (w.fate === null ? [i] : [])), shown = chosen !== null && open.includes(chosen) ? chosen : (open[0] ?? -1);
  const hold = { all: obs.racks.all, parts: obs.racks.parts, containers: obs.containers }, was = useRef<Berths | null>(null), /** The cubicle that a wreck was let go of over, by its place on the page: there its container stands (asked for so, 2026-12-24). */ wish = useRef<Readonly<Record<number, number>>>({});
  const wrecks = every.map((w, i) => (w.fate === "strip" && wish.current[i] !== undefined ? { ...w, at: wish.current[i] } : w)), berths = berthsBy(hold, wrecks, was.current), some = wrecks.some((w) => w.at !== undefined);
  useEffect(() => { was.current = berths; }); useStands(some ? berths : null);
  /** The cubicle a wreck stands in as long as it is not its turn, and the one that was up before this one. */
  const inHer = every.map((w) => cubicleOf(hold, w, berths)), last = useRef({ now: shown, before: -1 }); if (last.current.now !== shown) last.current = { now: shown, before: last.current.now };
  const aside = [...open.filter((i) => i !== shown), ...keeps], stowed = aside.filter((i) => inHer[i] !== null), waits = aside.filter((i) => inHer[i] === null);
  const { up, waiting, brief } = useMemo(() => roomFor((more) => layOf(box, every, shown, waits, arms, more), phone), [box, every, shown, waits.join(), arms]);
  /** It comes out of its cubicle, and goes back into it, as large as it stands there. */
  const outOf = (t: HandSpot): NonNullable<InHand["from"]> => () => { const at = inHer[t.wreck], p = at == null ? null : inCubicle(at, t.foe); return p === null ? null : { x: p.x, y: p.y, s: p.w / (t.thing.w * k * WRECK) }; };
  /** A part comes out of the wreck it is in, which is in the hand beside it. */
  const outOfWreck = (t: HandSpot): NonNullable<InHand["from"]> => () => { const it = up.find((q) => q.card === null && q.wreck === t.wreck)?.thing; return it === undefined ? null : { x: it.x * k + box.offset.x, y: it.y * k + box.offset.y, s: 0.4 }; };
  const all = [...up, ...waiting].map((t) => (t.card !== null ? { ...inHand(t), from: outOfWreck(t) } : inHer[t.wreck] != null ? { ...inHand(t), from: outOf(t) } : inHand(t))), come = useTogether(all.flatMap(picturesOf));
  const many = every[shown]?.parts.length ?? 0, out = useOut(`${obs.city} ${obs.day} ${obs.chart.at} ${shown}`, many, come), isOut = (t: HandSpot): boolean => t.card === null || up.indexOf(t) < out, hands = all.filter((_, i) => i >= up.length || isOut(up[i]!));
  const can = (goal: Goal, t: HandSpot): boolean => (goal === "ribs" ? t.card !== null && page.graft.open : /* a part joins her, and only the wreck itself goes in by the hatch or to her racks (asked for so, 2026-12-23) */ t.card !== null ? false : goal === "racks" ? page.strip.open && !page.feasts : true);
  /** All that can come of it: where that is one thing only, a press on it does that. */
  /** Her blood is full, and there is no container in it: to eat it is to leave it, and "leave it" turned into "Eat 0" under the finger (a player, 2026-12-28). */
  const nothing = page.eat <= 0 && !(page.feasts && page.strip.n > 0), goalsOf = (t: HandSpot): readonly Goal[] => GOALS.filter((g) => can(g, t)), /** The one of a wreck's buttons that the mouse is on. */ [aims, aim] = useState<Goal | null>(null);
  /** The cubicles where what is left of a wreck can stand: the free ones, and only where none is left the one of a wreck that waits. */
  const empty = cargoIn(hold.all, hold.parts, hold.containers).filter((n) => !berths.includes(n)), lone = empty.filter((n) => !stowed.some((i) => inHer[i] === n)), takes = lone.length > 0 ? lone : empty;
  /** Where its containers would stand, the first of them where it is let go of. */
  const comesTo = (t: HandSpot, first: number | null): readonly number[] => berthsBy({ ...hold, containers: hold.containers + page.strip.n }, wrecks.map((w, i) => (i === t.wreck ? { ...w, fate: "strip" as const, ...(first === null ? {} : { at: first }) } : w)), berths).slice(hold.containers);
  const wishes = (wreck: number, at: number | null): void => { const { [wreck]: _, ...rest } = wish.current; wish.current = at === null ? rest : { ...rest, [wreck]: at }; };
  const takesAt = (n: number): Sized | null => onHerAt(`cubicle:${n}`), next = nextOf(hold.all, hold.parts);
  const puts = (t: HandSpot, to: Aim): void => { const goal = goalOf(to), key = buttonOf(t, goal)?.dataset["actionKey"]; if (key === undefined) return; aim(null); wishes(t.wreck, cubicleOfAim(to)); took.current = { key, at: performance.now(), to: goal === "racks" ? (comesTo(t, cubicleOfAim(to))[0] ?? null) : null }; send({ kind: "act", key: key as ActionKey }); };
  const buttonOf = (t: HandSpot, goal: Goal): HTMLButtonElement | null => root.current?.querySelector<HTMLButtonElement>(`.hf-put[data-action-key="${keyOf(t, goal)}"]`) ?? null;
  const { carried, at, root, thing, place, page: pressed, back, rests } = useCarry<Aim>({
    busy: model.shell.busy,
    over: (id, p) => {
      const t = up.find((q) => q.id === id), goals = onHere(); if (t === undefined || goals === null) return null;
      // What is lit comes first, and then all of her round it.
      const lit = can("racks", t) ? takes.find((n) => within(takesAt(n), p, 4 * k)) : undefined; if (lit !== undefined) return `racks:${lit}`;
      const goal = (["mouth", "ribs", "racks"] as const).find((g) => can(g, t) && meets(goals[g], p)) ?? null; if (goal !== "racks") return goal;
      const near = nearestOf(takes, takesAt, p); return near === null ? goal : `racks:${near}`;
    },
    lifts: (id) => { const { x, y } = (up.find((q) => q.id === id) ?? up[0] as HandSpot).thing; return { x: x * k + box.offset.x, y: (y + (phone ? 6 : 16)) * k + box.offset.y }; },
    held: (to, id) => { const goal = goalOf(to), t = up.find((q) => q.id === id), n = goal === "ribs" && !page.graft.overboard ? next : goal === "racks" && t !== undefined ? comesTo(t, null)[0] : undefined; return (n === undefined ? null : takesAt(n)) ?? onHere()?.[goal] ?? null; },
    put: (id, goal) => { const t = up.find((q) => q.id === id); if (t !== undefined) puts(t, goal); },
  });
  const now = up.find((t) => t.id === carried?.id) ?? null, looked = now ?? up.find((t) => t.id === near) ?? null, goal = now === null ? (looked === null ? null : aims) : carried?.goal == null ? null : goalOf(carried.goal), into = now === null ? null : cubicleOfAim(carried?.goal ?? null);
  /** What the mouse or a key is on is picked; else the first press picks it. */
  const presses = (t: HandSpot) => (e: Clicked<HTMLElement>): void => {
    const to = goalsOf(t), picked = (near === t.id && prize.picked(by)) || e.detail === 0; if (model.shell.busy || (picked && to.length > 1)) return thing(t.id).onClick(e);
    e.stopPropagation(); shut(); if (!picked) { nears(t.id); picks('press'); } else if (to[0] !== undefined) { if (e.detail !== 0) prize.taken(by); puts(t, to[0]); }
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
    const [verb, wreck, card] = took.current?.key.split(":") ?? [], [mine, find] = id.split(":"), i = Number(mine), at = every[i]?.at;
    // The turn of another has come, and it is put back.
    if (find === "wreck" && stowed.includes(i)) { const p = inCubicle(at!, every[i]!.foe); return p === null ? null : { to: { x: p.x, y: p.y, s: 0.8 } }; }
    if (mine !== wreck || (verb === "graft" && find === card)) return null;
    return { to: verb === "eat" ? (onHer()?.mouth ?? null) : /* what is left of it is a container there */ verb === "strip" && took.current?.to != null ? inCubicle(took.current.to, null) : null };
  };
  // Under the name of every wreck, with the signs of the drops at her mouth and her racks (asked for so, 2026-12-23).
  const worth = (foe: string, named = false): ReactNode => <Worth foe={foe} named={named} blood={page.eat} containers={page.strip.n} both={page.feasts} open={page.feasts || page.strip.open} small={phone} />;
  /** The places on her that take what is up, or what is pointed at: a part one cubicle, a wreck her mouth and each cubicle that is free (asked for so, 2026-12-24). */
  const opens = (t: HandSpot): readonly Open[] => {
    if (t.card !== null) return !can("ribs", t) ? [] : page.graft.overboard || next === undefined ? [{ key: "her", at: () => onHer()?.ribs ?? null, hot: goal === "ribs" }] : [{ key: `in${next}`, at: () => takesAt(next), hot: goal === "ribs", full: berths.includes(next), stands: <Picture t={t} /> }];
    const comes = goal === "racks" || (goal === "mouth" && page.feasts) ? comesTo(t, into) : [], shown = can("racks", t) ? [...new Set([...takes, ...comes])] : comes;
    return [{ key: "mouth", at: () => onHer()?.mouth ?? null, hot: goal === "mouth", stands: goal === "mouth" && <Picture t={t} /> }, ...shown.map((n): Open => ({ key: `in${n}`, at: () => takesAt(n), hot: comes.includes(n), stands: comes.includes(n) && <img src={url(`box-${paintNumber(boxPaint(hold.containers + comes.indexOf(n), hold.all))}`)} alt="" /> }))];
  };
  const placed = (t: Sized): CSSProperties => ({ left: t.x - t.w / 2, top: t.y - t.h / 2, width: t.w, height: t.h });
  const letters = lettersOf(up, phone, brief);
  const off = (t: HandSpot): object => (looked !== null && looked.id !== t.id ? { "data-off": "" } : {});
  // The next wreck comes under a mouse that has just pressed: what lies there is picked once that points at it, and not before.
  const rest = useRef<{ at: Rest; readonly of: number }>({ at: null, of: -1 }); if (rest.current.of !== shown) rest.current = { at: mouseAt(), of: shown };
  const meant = (e: Pointed): boolean => { const is = pointsAt(rest.current.at, e); if (is) rest.current.at = null; return is; };
  const points = (id: string): void => { if (id !== near) { nears(id); picks('point'); } };
  const seen = (t: HandSpot): object => ({ onPointerEnter: (e: Pointed) => { if (e.pointerType !== "touch" && meant(e)) points(t.id); }, onPointerMove: (e: Pointed) => { if (e.pointerType !== "touch" && e.buttons === 0 && meant(e)) points(t.id); }, onPointerLeave: (e: Pointed) => { if (e.pointerType !== "touch") nears(null); }, onFocus: (e: FocusEvent) => { if (e.target.matches(":focus-visible")) nears(t.id); }, onBlur: (e: FocusEvent) => { if (e.relatedTarget !== null && !e.currentTarget.contains(e.relatedTarget)) nears(null); } });
  return (
    <Page {...props} at="wrecks" stand={standsOf(box)} rest={box.size.h * 0.42} without="touch">
      <Hands things={come ? hands : []} arms={arms} box={box} root={root} near={/* what is dealt with is pointed at no more */ looked?.id ?? null} lifted={now?.id ?? null} before={carried?.by === "pull" || carried?.by === "mouse" || (now !== null && goal !== null)} at={at} leaves={leaves} />
      <div ref={root} className="hf-hold" {...(come ? {} : { "data-coming": "" })} {...(now === null ? {} : { "data-lifted": "" })} {...(now !== null && carried?.by === "pull" ? { "data-pulled": "" } : {})} {...pressed} onClick={() => { pressed.onClick(); nears(null); }} onClickCapture={(e) => { pressed.onClickCapture(e); const key = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-action-key]")?.dataset["actionKey"] : undefined; const of = up.find((q) => key === keyOf(q, "racks")); if (key === undefined) return; /* a finger has pressed the cubicle itself */ const at = of === undefined || e.detail === 0 || !(e.target as Element).matches(".hf-put") ? null : nearestOf(takes, takesAt, { x: e.clientX, y: e.clientY }); if (of !== undefined) wishes(of.wreck, at); took.current = { key, at: performance.now(), to: of === undefined ? null : (comesTo(of, at)[0] ?? null) }; }}>
        <section className="hf-wreck">
          {up.filter(isOut).map((t) => (
            <span key={t.id} className="hf-thing-at" {...(out < many ? { "data-fresh": "" } : {})} data-solid="" data-thing={t.id} {...off(t)} {...(now?.id === t.id ? { "data-up": "" } : {})} style={placed(t.all)} {...seen(t)} onDragStart={(e) => e.preventDefault()}>
              <button type="button" className="hf-part" data-control={`lift-${t.id.replace(":", "-")}`} {...thing(t.id)} onClick={presses(t)} onContextMenu={(e) => { if (t.card !== null) { e.preventDefault(); e.stopPropagation(); send({ kind: "local", msg: { m: "pair", pair: t.card } }); } }}>
                {t.card !== null
                  ? <><Picked.Provider value={now === null && looked?.id === t.id && page.graft.open && prize.picked(by)}><Told card={t.card} size={letters} wide={wordsOf(t, phone)} brief={brief} /></Picked.Provider><span className="hf-hold-grip" data-side={t.grip.side} style={{ left: t.thing.x + t.grip.x - t.all.x + t.all.w / 2, top: t.thing.y + t.grip.y - t.all.y + t.all.h / 2 }}><span data-word="grip"><Grip face={faceOf(t.card)} size={phone ? 24 : 44} /></span></span></>
                  : <span className="hf-hold-told" style={{ fontSize: phone ? 12 : 18 }}><b>{nameOf(t.foe)}</b>{worth(t.foe)}</span>}
                <Find t={t} held={t.card === null && (now === null || now.id === t.id) || now?.id === t.id} />
              </button>
              {t.card === null && now === null && looked?.id === t.id && <span className="hf-hold-told hf-outs" style={{ fontSize: phone ? 12 : 18 }}><b aria-hidden="true">{nameOf(t.foe)}</b><span>{goalsOf(t).toReversed().map((g) => (
                <span key={g} onPointerEnter={(e) => { if (e.pointerType !== "touch") aim(g); }} onPointerLeave={() => aim(null)}><ActionButton actionKey={keyOf(t, g)} className="hf-press" control={`now-${DOES[g]}-${t.wreck}`} tip={null}>{g === "mouth" ? (nothing ? WRECKS.leaves : <>{PICKS.eat} <Mark name="blood" size={phone ? 11 : 17} />{page.eat}</>) : <>{PICKS.strip} <Icon id="box" size={phone ? 13 : 20} />{page.strip.n}</>}<Mark name="go" size={phone ? 11 : 15} /></ActionButton></span>
              ))}</span></span>}
            </span>
          ))}
        </section>
        {waiting.map((t) => { const by = every[t.wreck]?.by; return by !== undefined ? <span key={t.id} className="hf-waits" data-end={t.end} {...(looked === null ? {} : { "data-off": "" })} style={{ ...placed(t.all), "--wide": `${t.thing.w}px` } as CSSProperties}><Find t={t} held={false} /><Theirs foe={t.foe} by={by} size={phone ? 22 : 34} /></span> : <button key={t.id} type="button" className="hf-waits" data-end={t.end} data-control={`wreck-${t.wreck}`} {...(looked === null ? {} : { "data-off": "" })} style={{ ...placed(t.all), "--wide": `${t.thing.w}px` } as CSSProperties} onClick={(e) => { e.stopPropagation(); if (now !== null) back(); choose(t.wreck); }}><Find t={t} held={false} />{worth(t.foe, true)}</button>; })}
        {stowed.map((i) => <Stowed key={`in${i}`} at={inHer[i]!} foe={every[i]!.foe} n={i} by={every[i]!.by} says={{ title: nameOf(every[i]!.foe), line: every[i]!.by !== undefined ? WRECKS.kept(nameOf(every[i]!.by)) : WRECKS.worth(page.eat, page.feasts || page.strip.open ? page.strip.n : null, page.feasts) }} box={box} off={now !== null} back={last.current.before === i} onPress={() => { if (now !== null) back(); choose(i); }} />)}
        {looked !== null && <Lit all={opens(looked)} up={now !== null} box={box} />}
        <Goals looked={looked} lifted={now !== null} goal={goal} can={can} box={box} presses={(g) => { if (looked === null || model.shell.busy || !can(g, looked)) return; puts(looked, g); rests(); }} says={{
          ribs: page.graft.overboard ? <small><Exchange obs={obs} room={page.graft} /></small> : null,
          mouth: nothing ? <>{WRECKS.leaves}</> : <><Mark name="blood" size={phone ? 13 : 19} />{obs.blood} → <u>{obs.blood + page.eat}</u>{page.feasts && page.strip.n > 0 && <><Icon id="box" size={phone ? 14 : 21} />{obs.containers} → <u>{obs.containers + page.strip.n}</u></>}</>,
          racks: page.strip.open ? <><Icon id="box" size={phone ? 14 : 21} />{obs.containers} → <u>{obs.containers + page.strip.n}</u></> : <>No free cubicle</>,
        }} full={!page.strip.open && !page.feasts} eats={() => took.current?.key.startsWith("eat:") === true && performance.now() - took.current.at < 300}>
          {(g) => <span {...place(g)}>{(g === "ribs" ? up.filter((t) => t.card !== null) : up.slice(0, 1)).map((t) => <ActionButton key={t.id} actionKey={keyOf(t, g)} className="hf-put" control={`${DOES[g]}-${t.wreck}`} tip={null} attrs={now !== null && can(g, now) && (g !== "ribs" || t.id === now.id) ? { "data-on": "" } : {}}>{null}</ActionButton>)}</span>}
        </Goals>
        {/* These words, only the first two times, and there until something is taken (asked for so, 2026-12-23). */}
        {says && out === many && page.strip.open && !page.feasts && page.wrecks.some((w) => w.fate === null) && <p className="hf-pull" {...(phone || waiting.length > 0 ? { "data-aside": "" } : {})}>Take one. {/* the row of cubicles was one shorter afterwards, and no word had said so (a player, 2026-12-28) */}A part takes a cubicle for good.</p>}
      </div>
    </Page>
  );
}
/** A wreck she holds is opened by her hands: its own part comes out first, then the others, half a second after one another, for nobody knows any more what is in it (asked for so by the owner, 2026-12-28). ms as drawn. */
const OPENS = { first: 380, each: 500 } as const;
/** Those that were opened before: they stand open where one comes back to them. */
const wasOpen = new Set<string>();
/** How many of its parts are out by now. One press has all of them out and does nothing else, and where nothing is to move they are out at once. */
function useOut(of: string, many: number, ready: boolean): number {
  const [at, sets] = useState({ of, n: 0 }), open = wasOpen.has(of) || typeof window === "undefined" || opening() === 0 || calm(), n = open ? many : at.of === of ? Math.min(at.n, many) : 0;
  useEffect(() => {
    if (!ready) return; if (n >= many) return void wasOpen.add(of);
    const wait = setTimeout(() => sets({ of, n: n + 1 }), (n === 0 ? OPENS.first : OPENS.each) * pace());
    const ends = (e: Event): void => {
      wasOpen.add(of); sets({ of, n: many });
      // Undo and the bar stay what they are.
      if ((e instanceof KeyboardEvent && (e.ctrlKey || e.metaKey || e.key.toLowerCase() === "z" || e.key === "Tab")) || (e.target instanceof Element && e.target.closest('.hf-bar, [data-control="undo"], [data-region="way-back"]') !== null)) return;
      e.stopPropagation(); e.preventDefault(); if (e.type !== "pointerdown") return;
      const not = (c: Event): void => { c.stopPropagation(); c.preventDefault(); }; addEventListener("click", not, { capture: true, once: true }); addEventListener("pointerup", () => setTimeout(() => removeEventListener("click", not, true), 50), { once: true });
    };
    for (const press of ["pointerdown", "keydown"]) addEventListener(press, ends, true);
    return () => { clearTimeout(wait); for (const press of ["pointerdown", "keydown"]) removeEventListener(press, ends, true); };
  }, [of, many, ready, n]);
  return n;
}
type Shown = AskOf<"wrecks">["wrecks"][number] & { readonly by?: string };
/** The name of a wreck and the face of whoever keeps it, where the others have what they are good for. */
function Theirs({ foe, by, size }: { readonly foe: string; readonly by: string; readonly size: number }) {
  return <span className="hf-called" {...useTip({ title: nameOf(foe), line: WRECKS.kept(nameOf(by)) })}><b>{nameOf(foe)}</b><Face id={by} size={size} /></span>;
}
/** What a wreck is good for: so much blood, or, where she `both` eats and strips, and so many containers. */
function Worth({ foe, named, blood, containers, both, open, small }: { readonly foe: string; /** Its name is over it and is one target with it: else a finger on the name takes the nearest number, which may be the next wreck's. */ readonly named: boolean; readonly blood: number; readonly containers: number; readonly both: boolean; /** She has a rack for them. */ readonly open: boolean; readonly small: boolean }) {
  const tip = useTip({ title: nameOf(foe), line: WRECKS.worth(blood, open ? containers : null, both) }, { focusable: false, /* a tap on it is the wreck's, and a finger that is held explains */ acts: true });
  const goods = <span className="hf-worth" {...(named ? {} : tip)} aria-label={[...(blood > 0 ? [`${blood} blood`] : []), ...(open && containers > 0 ? [`${containers} container${containers === 1 ? "" : "s"}`] : [])].join(both ? " and " : ", or ")}>{blood > 0 && <>{/* "5 or 1" said nothing of what one does with it (2026-12-26) */ !named && <i>eat</i>}<Mark name="blood" size={small ? 11 : 17} />{blood}</>}{open && blood > 0 && containers > 0 && <i>{both ? "and" : "or"}</i>}{open && containers > 0 && <>{!named && <i>strip</i>}<Icon id="box" size={small ? 13 : 20} />{containers}</>}{/* what is not to be had says so, and where nothing is, a press leaves it ("nothing says why", "Eat 0", 2026-12-27) */ blood <= 0 && !(open && containers > 0) ? <i>{WRECKS.leave}</i> : !named && !open && !both && <i data-why="">{WRECKS.none}</i>}</span>;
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
type Took = { readonly key: string; readonly at: number; /** The cubicle that its container stands in then. */ readonly to: number | null };
/** After this long her jaws begin to shut on what she eats, ms as drawn: it is inside after 480 (`goesOff`). */
const SHUTS = 360;

/** The picture of her hand with this very thing in it, where there is one. */
const wholeOf = (t: HandSpot): InHand["whole"] => (t.card === null ? null : partIn(t.card.id));
const inHand = (t: HandSpot): InHand => ({ id: t.id, thing: t.thing, arm: t.arm, waits: t.waits, dot: t.dot, leans: t.leans, whole: wholeOf(t), find: t.card?.id ?? null, looks: <Picture t={t} />, ...(t.card === null && shipOf(t.foe, 0)?.level === true ? { block: true as const } : {}), ...(t.card !== null ? {} : t.waits ? { more: WRECK } : /* the last of the row: her hand has it by its far end, and it is clear of what the others hold (asked for so, 2026-12-23) */ { more: WRECK, outer: true as const }) });

/** How wide the words over one may be: over a broad thing no broader than over the others, and they may reach into the gap beside them. */
const wordsOf = (t: HandSpot, phone: boolean): number => Math.min(t.all.w, WIDE[phone ? "phone" : "desktop"] + (phone ? 0 : 16)) - /* the frames of two of them stood edge to edge on a phone (2026-12-28) */ (phone && inked ? 9 : 0);
/** How large the words over all of them are: as large as the longest can be (asked for so, 2026-12-23). */
const LETTERS = { desk: [16, 18], phone: [12, 13] } as const, lettersFor = (t: HandSpot, phone: boolean, brief = false): number => { const [least, most] = LETTERS[phone ? "phone" : "desk"]; return t.card === null ? most : lettersIn(toldOf(t.card, brief), wordsOf(t, phone), t.words, least, most, true, 1.4); };
const lettersOf = (up: readonly HandSpot[], phone: boolean, brief: boolean): number => Math.min(...up.map((t) => lettersFor(t, phone, brief))) || LETTERS[phone ? "phone" : "desk"][0];
/** All of it stands a little lower where the longest words have no room over it: the last line of them lay on what is held out (2026-12-23). */
function roomFor(lay: (more: number) => Laid, phone: boolean): Laid & { readonly brief: boolean } {
  const short = (laid: Laid, brief: boolean): boolean => laid.up.some((t) => lettersFor(t, phone, brief) === 0), found = (brief: boolean): Laid => { let more = 0, laid = lay(0); while (more < 48 && short(laid, brief)) laid = lay((more += 6)); return laid; };
  const whole = found(false); if (!short(whole, false)) return { ...whole, brief: false }; return { ...found(true), brief: true };
}
/** Where the words of a row have no room however far their hands give way, none of them says again what the word of its people means: that is underlined, and explained to whoever holds a finger on it. On the smallest phones they lay on the hands (2026-12-27). */
function toldOf(card: CardOffer, brief: boolean): PartFace { const face = faceOf(card); if (!brief) return face; const { reminds: _, ...rest } = face; return rest; }
/** What a part is called, how strong it holds and what it does, over the hand that has it. */
function Told({ card, size, wide, brief }: { readonly card: CardOffer; readonly size: number; readonly wide: number; readonly brief: boolean }) {
  const face = toldOf(card, brief);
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
 * She says herself where a thing can go: her mouth opens, and what it comes to stands there: no button does (asked for so, 2026-12-23). The places themselves are lit (`Lit`).
 * They do while something is pointed at, and while it is up they are what is pressed for it.
 */
function Goals({ looked, lifted, goal, can, box, says, presses, full, eats, children }: { /** What was put last went to her mouth, just now. */ readonly eats: () => boolean; readonly looked: HandSpot | null; readonly lifted: boolean; readonly goal: Goal | null; readonly can: (g: Goal, t: HandSpot) => boolean; readonly box: Props["box"]; readonly says: Readonly<Record<Goal, ReactNode>>; readonly presses: (g: Goal) => void; /** Her racks take nothing: they say so, and are not lit. */ readonly full: boolean; readonly children: (g: Goal) => ReactNode }) {
  // Her jaws are shut when what she eats is inside, and not before (asked for so, 2026-12-23).
  const shuts = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // All of them alike, and the one that it is over more than the others.
  const on = (g: Goal): number => (looked !== null && can(g, looked) ? (goal === g ? 1 : 0.55) : 0), mouth = on("mouth");
  useEffect(() => {
    const ship = her();
    if (ship === null) return;
    clearTimeout(shuts.current);
    if (mouth === 0 && eats()) shuts.current = setTimeout(() => { void her()?.tell({ gapes: 0 }); }, SHUTS * pace());
    void ship.tell({ ...(mouth === 0 && eats() ? {} : { gapes: mouth }), lamps: [] });
  }, [mouth]);
  useEffect(() => () => { clearTimeout(shuts.current); void her()?.tell({ lamps: [] }); setTimeout(() => { void her()?.tell({ gapes: 0 }); }, eats() ? SHUTS * pace() : 0); }, []);
  return <Places all={GOALS} where={onHere} box={box} lifted={lifted} goal={goal} shows={(g) => on(g) > 0} none={(g) => g === "racks" && full && looked !== null && looked.card === null} says={says} presses={presses}>{children}</Places>;
}
