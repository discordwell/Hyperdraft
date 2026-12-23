// The page after a fight is the fight gone quiet (asked for so, 2026-12-23). She stands where she stood, and what she caught is in her
// hands: each part that can be had of one wreck, and the wreck itself; the other wrecks wait in her lower hands. A part is pulled to her ribs and is built in, anything of a wreck to
// her mouth is eaten, to her racks is stripped. A press does the same without pulling, and so does a key.

import type { CSSProperties, PointerEvent as Pointed, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CardOffer } from "../rules/types.ts";
import { partPicture } from "./art.ts";
import { Does, Grip } from "./card.tsx";
import { nameOf } from "./engine.ts";
import { faceOf } from "./face.ts";
import { Wreck } from "./fight/wreck.tsx";
import { known, learnt } from "./fight/teach.ts";
import { lettersIn } from "./fit.ts";
import type { HandSpot, Sized } from "./hold-lay.ts";
import { layOf, rootAt } from "./hold-lay.ts";
import { bear, calm, her, under } from "./her-layer.tsx";
import { Box, Mark } from "./marks.tsx";
import { pace } from "./move/pace.ts";
import type { AskOf, Props } from "./parts.tsx";
import { Choice, Exchange, Page, fighting, isPhone } from "./parts.tsx";
import type { Will } from "./point.ts";
import { point, usePoint } from "./point.ts";
import { body } from "./ship.ts";
import type { Spot } from "./fight/arms-types.ts";
import { WRECKS } from "./words.ts";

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
  const { up, waiting } = layOf(box, page.wrecks, shown, open.filter((i) => i !== shown), obs.arms.length);
  const wills: Readonly<Record<Goal, Will>> = {
    ribs: page.graft.overboard ? {} : { rack: "take" },
    mouth: { blood: obs.blood + page.eat, ...(page.feasts ? { containers: obs.containers + page.strip.n } : {}) },
    racks: { containers: obs.containers + page.strip.n },
  };
  const can = (goal: Goal, t: HandSpot): boolean => (goal === "ribs" ? t.card !== null && page.graft.open : goal === "racks" ? page.strip.open && !page.feasts : true);
  const now = up.find((t) => t.id === lifted?.id) ?? null;

  /** The button that does it is pressed: what is pulled and what is pressed go one way. */
  const press = (t: HandSpot, goal: Goal): void => {
    const button = root.current?.querySelector<HTMLButtonElement>(`[data-control="${DOES[goal]}-${t.wreck}"]${goal === "ribs" ? `[data-action-key="graft:${t.wreck}:${t.card?.id}"]` : ""}`);
    if (button === undefined || button === null) return;
    // A finger takes with its second tap; one that has pulled a thing here has said enough.
    point.at({ ...point.get(), el: button.closest<HTMLElement>(".hf-choice") });
    button.click();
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
      if (!up) el.setPointerCapture(id);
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
      if (goal !== null && m.type === "pointerup") { removeEventListener("click", stop, true); press(t, goal); }
      point.leave();
      lift(null);
    };
    for (const [name, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]] as const) addEventListener(name, f);
  };
  const place = (t: Sized): CSSProperties => ({ left: t.x - t.w / 2, top: t.y - t.h / 2, width: t.w, height: t.h });
  const off = (t: HandSpot): object => (now !== null && now.id !== t.id ? { "data-off": "" } : {});
  return (
    <Page {...props} at="wrecks" stand={fighting(box)} rest={h * 0.42} {...(lifted === null ? {} : { without: "touch" as const })}>
      <Hands things={[...up, ...waiting]} arms={obs.arms} box={box} root={root} lifted={now?.id ?? null} at={at} took={took} />
      <div ref={root} className="hf-hold" {...(now === null ? {} : { "data-lifted": "" })} onClickCapture={(e) => { const key = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-action-key]")?.dataset["actionKey"] : undefined; if (key !== undefined) took.current = { key }; }}>
        <section className="hf-wreck">
          {up.map((t) => (
            <span key={t.id} className="hf-thing-at" data-solid="" data-thing={t.id} {...off(t)} style={place(t.all)} onPointerDown={pull(t)} onDragStart={(e) => e.preventDefault()}>
              {t.card !== null
                ? <Choice k={`graft:${t.wreck}:${t.card.id}`} className="hf-part" control={`graft-${t.wreck}`} can={page.graft} quiet maybe={{ is: "card", card: t.card }} will={wills.ribs} card={t.card} send={send} style={{ height: "100%" }}><Told card={t.card} t={t} phone={phone} /><Find t={t} held={now?.id === t.id} /></Choice>
                : <>
                  <span onClick={() => press(t, "mouth")}><Find t={t} held={now === null || now.id === t.id} /></span>
                  <span className="hf-told" style={{ fontSize: phone ? 12 : 18 }}><b>{nameOf(t.foe)}</b>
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
        <Goals now={now} goal={lifted?.goal ?? null} can={can} box={box} says={{
          ribs: page.graft.overboard ? <Exchange obs={obs} room={page.graft} /> : <>{obs.racks.free} → <u>{obs.racks.free - 1}</u> {obs.racks.free === 2 ? "free rack" : "free racks"}</>,
          mouth: <><Mark name="blood" size={phone ? 13 : 19} />{obs.blood} → <u>{obs.blood + page.eat}</u></>,
          racks: <><Box i={obs.containers} racks={obs.racks.all} size={phone ? 9 : 14} />{obs.containers} → <u>{obs.containers + page.strip.n}</u></>,
        }} />
        {/* The lead's words, and only the first two times (asked for so, 2026-12-23). */}
        {says && page.strip.open && !page.feasts && <p className="hf-pull">Pull one to her ribs, her mouth or her racks.</p>}
      </div>
    </Page>
  );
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
  return <span className="hf-told" style={{ fontSize: size }}><b><Grip face={face} size={size * 2} />{face.name}</b>{face.way !== null && <i>{face.way}</i>}<span><Does face={face} /></span></span>;
}
/** The thing itself, as the page knows it: what is seen is drawn in her hand (`Hands`), and goes with it. */
function Find({ t, held }: { readonly t: HandSpot; readonly held: boolean }) {
  const { x, y, w, h } = t.thing;
  return <span className={held ? "hf-find hf-held" : "hf-find"} data-find={t.id} {...(t.card === null ? {} : { "data-card": t.card.id })} style={{ left: x - w / 2 - (t.all.x - t.all.w / 2), top: y - h / 2 - (t.all.y - t.all.h / 2), width: w, height: h }}><Picture t={t} /></span>;
}
function Picture({ t }: { readonly t: HandSpot }): ReactNode {
  if (t.card === null) return <Wreck id={t.foe} n={t.wreck + 1} w={t.thing.w} />;
  const pic = partPicture(t.card);
  return pic === null ? null : <img className="hf-pic" src={pic.url} alt="" draggable={false} />;
}
/** The places on her a thing can go to, and what each comes to: while something is pulled all of them, while it is only pointed at the one a press would send it to. */
function Goals({ now, goal, can, box, says }: { readonly now: HandSpot | null; readonly goal: Goal | null; readonly can: (g: Goal, t: HandSpot) => boolean; readonly box: Props["box"]; readonly says: Readonly<Record<Goal, ReactNode>> }) {
  const els = useRef<Partial<Record<Goal, HTMLElement | null>>>({});
  const { will, maybe } = usePoint();
  const hint: Goal | null = now !== null ? null : maybe?.is === "card" ? "ribs" : will?.blood !== undefined ? "mouth" : will?.containers !== undefined ? "racks" : null;
  useEffect(() => {
    let frame = 0;
    const draw = (): void => {
      frame = requestAnimationFrame(draw);
      const bow = her()?.place("rib:0"), stern = her()?.place("rib:4");
      if (bow == null || stern == null) return;
      const goals = goalsOf(bow, stern);
      for (const g of ["ribs", "mouth", "racks"] as const) {
        const el = els.current[g], { x, y, w, h } = goals[g];
        if (el != null) Object.assign(el.style, { width: `${w / box.scale}px`, height: `${h / box.scale}px`, transform: `translate(${((x - w / 2 - box.offset.x) / box.scale).toFixed(1)}px, ${((y - h / 2 - box.offset.y) / box.scale).toFixed(1)}px)` });
      }
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [box]);
  return <>{(["ribs", "mouth", "racks"] as const).map((g) => <div key={g} ref={(el) => { els.current[g] = el; }} className="hf-goes" data-of={g} aria-hidden="true" {...((now !== null && can(g, now)) || hint === g ? { "data-shows": "" } : {})} {...(goal === g ? { "data-hot": "" } : {})}><b>{WRECKS[DOES[g]]}<span>{says[g]}</span></b></div>)}</>;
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

/** Her hands, their palms to us, and what lies in them: sixty times a second, and none of it through the page. Her arms go up behind her, so that her ribs, her racks and her mouth stay free; the one that has been pulled to them is before her. */
function Hands({ things, arms: kinds, box, root, lifted, at, took }: { readonly things: readonly HandSpot[]; readonly arms: readonly string[]; readonly box: Props["box"]; readonly root: { readonly current: HTMLElement | null }; readonly lifted: string | null; readonly at: { readonly current: Spot }; readonly took: { readonly current: Took | null } }): ReactNode {
  const [host, put] = useState<HTMLElement | null>(null);
  const told = useRef({ things, box, lifted });
  told.current = { things, box, lifted };
  useEffect(() => {
    const layer = (): HTMLDivElement => Object.assign(document.createElement("div"), { className: "hf-hands" }), [back, fore, el] = [layer(), layer(), layer()];
    under().hold.append(back);
    under().front.append(fore, el);
    put(el);
    const behind = body.arms(back), before = body.arms(fore), still = calm(), seats = new Map<string, Seat>(), palms = new Map<number, Spot>(), pictures = new Map<string, HTMLElement>();
    let size = "", frame = 0, last = 0, folded = false, sizes = new Map<string, HandSpot>(), empty = true;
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
        goesOff(img, seat, verb === "eat" && bow != null && stern != null ? goalsOf(bow, stern).mouth : null, spot.thing.w * k, spot.thing.h * k, nth++);
      }
    };
    const draw = (t: number): void => {
      frame = requestAnimationFrame(draw);
      const ship = her(), bow = ship?.place("rib:0"), stern = ship?.place("rib:4");
      if (ship == null || bow == null || stern == null) return;
      if (!folded) { bear({ hang: false }); folded = true; }
      const [w, h] = [innerWidth, innerHeight], { things, box, lifted } = told.current, k = box.scale, dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (size !== `${w}x${h}`) { size = `${w}x${h}`; for (const a of [behind, before]) a.size(w, h, Math.min(2, devicePixelRatio)); }
      const share = (was: unknown, quick: number): number => (was === undefined || still ? 1 : 1 - Math.exp(-dt * quick));
      lets(new Set(things.map((q) => q.id)));
      const held = things.map((q, i) => {
        const home = { x: q.thing.x * k + box.offset.x, y: q.thing.y * k + box.offset.y + (still ? 0 : Math.sin(t / 1150 + i * 1.7) * 3.2 * k) }, up = q.id === lifted;
        // One that was waiting comes up out of the lower hand, and grows as it comes; so do its parts, which were on it.
        const had = seats.get(q.id) ?? seats.get(`${q.wreck}:wreck`), was = sizes.get(q.id) ?? sizes.get(`${q.wreck}:wreck`), s0 = had === undefined ? 1 : was === undefined || was.thing.w === q.thing.w ? had.s : (had.s * was.thing.w) / q.thing.w;
        const from: Seat = still ? { ...home, s: 1 } : had === undefined ? { x: home.x, y: home.y + 60 * k, s: 0.86 } : { ...had, s: s0 }, to = up ? at.current : home, a = share(from, up ? 26 : 10);
        const p: Seat = { x: from.x + (to.x - from.x) * a, y: from.y + (to.y - from.y) * a, s: from.s + (1 - from.s) * share(from, 10) };
        const lean = still ? 0 : Math.sin(t / 1700 + i * 2.3) * 1.6, img = el.querySelector<HTMLElement>(`[data-find="${q.id}"]`), mine = root.current?.querySelector<HTMLElement>(`[data-find="${q.id}"]`);
        if (img != null) { pictures.set(q.id, img); img.style.transform = `translate(${(p.x - (q.thing.w / 2) * k).toFixed(1)}px, ${(p.y - (q.thing.h / 2) * k).toFixed(1)}px) scale(${p.s.toFixed(3)}) rotate(${lean.toFixed(2)}deg)`; }
        if (mine != null) mine.style.transform = `translate(${((p.x - q.thing.x * k - box.offset.x) / k).toFixed(1)}px, ${((p.y - q.thing.y * k - box.offset.y) / k).toFixed(1)}px)`;
        return { q, p };
      });
      for (const { q, p } of held) { seats.set(q.id, p); sizes.set(q.id, q); }
      const all = kinds.map((kind, i) => {
        const mine = held.filter(({ q }) => q.arm === i), has = mine[0], low = has === undefined || has.q.waits, lift = has !== undefined && has.q.id === lifted;
        const x = stern.x + (bow.x - stern.x) * rootAt(i, kinds.length), side = ship.under(x), from = side ?? { x, y: stern.y + 40 * k };
        const palm = (has === undefined ? 28 : low ? 34 : 47) * k, r = has === undefined ? 0 : Math.min(has.q.thing.w, has.q.thing.h) * 0.42 * k * has.p.s, on = has === undefined ? null : { x: mine.reduce((n, { p }) => n + p.x, 0) / mine.length, y: has.p.y };
        // An upper hand lies under what it has, a lower one hangs over it, and a free one hangs.
        const to = on === null ? { x: from.x + 14 * k, y: from.y + 62 * k } : ((): Spot => { const [dx, dy] = [(from.x - on.x) * 0.5, low ? -Math.max(40 * k, on.y - from.y) : Math.max(60 * k, from.y - on.y)], far = Math.hypot(dx, dy), d = low ? 0.55 * r : 0.3 * r; return { x: on.x + (dx / far) * d, y: on.y + (dy / far) * d }; })();
        const was = palms.get(i) ?? { x: from.x + (to.x - from.x) * 0.7, y: from.y + (to.y - from.y) * 0.7 }, a = share(was, lift ? 26 : 10), hand = { x: was.x + (to.x - was.x) * a, y: was.y + (to.y - was.y) * a };
        palms.set(i, hand);
        // Behind her an arm begins inside her outline, where nobody sees how.
        const inside = lift ? from : { x: from.x, y: from.y - (low ? 26 : 60) * k };
        return { lift, id: `h${i}`, looks: "plain", metal: false, ...(kind === "plain" ? {} : { arm: kind }), root: inside, ...(side === null ? {} : { ...(lift ? { out: { x: side.nx, y: side.ny } } : {}), tone: side.tone }), palm: hand, on: on === null ? null : { ...on, r }, size: palm, palmOut: has !== undefined, /* Between open and shut its fingers are neither whole. */ shut: 0.06, tremble: 0, tired: 0, limp: has === undefined ? 0.7 : 0, lit: lift ? 1 : 0 };
      });
      behind.draw(all.filter((a) => !a.lift), t / 1000, still);
      const near = all.filter((a) => a.lift);
      if (near.length > 0 || !empty) before.draw(near, t / 1000, still);
      empty = near.length === 0;
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); lets(new Set()); behind.dispose(); before.dispose(); for (const x of [back, fore, el]) x.remove(); bear({ hang: true }); };
  }, [kinds.join()]);
  if (host === null) return null;
  return createPortal(things.map((t) => <span key={`${t.id}${t.waits}`} data-find={t.id} className="hf-seen" {...(lifted !== null && lifted !== t.id ? { "data-off": "" } : {})} style={{ width: t.thing.w * box.scale, height: t.thing.h * box.scale }}><Picture t={t} /></span>), host);
}
