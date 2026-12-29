// What the pages share: a card's and a thing's face, the run bar, the page on the piano's front (front.tsx), and what stands or lies on it.

import { type CSSProperties, type ComponentProps, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey, CardFace, ObsOf, ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Corner } from "../../../packages/shell/src/ui/Corner.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { Thing } from "../../../packages/shell/src/ui/Offer.tsx";
import { ThingHeld, thingPage } from "../../../packages/shell/src/ui/Offer.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { cardPage } from "../../../packages/shell/src/wiki/pages.ts";
import { UndoButton, undoLine } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { WorksWith } from "../../../packages/shell/src/ui/WorksWith.tsx";
import { ACTS } from "../content/house.ts";
import { MORNING, TURN_MINUTES, book } from "../content/index.ts";
import { LIP, UNDO, floorOf, hourOf, leftOn, minutes, thenHome, till } from "../content/says.ts";
import { WAY, rungs, words } from "../content/words.ts";
import { type End, type Ev, type Fight, isThing } from "../fight/beam.ts";
import { GROUPS, KINDS } from "../fight/foes.ts";
import { PRESS } from "../fight/times.ts";
import { Grand } from "./building.tsx";
import type { Flies, Flown, Shape } from "./engine.ts";
import { engine } from "./engine.ts";
import { Front, type Item, type On, cutOf } from "./front.tsx";
import { Key } from "./key.tsx";
import { PHONE_BAR } from "./phone.ts";
import { HUE, INK } from "./skin.tsx";
import { landingOf } from "../fight/landings.ts";
import { whole } from "./art.tsx";
import { CLOCK_MS, FLIES_MS, isTakenUp } from "./sound.ts";

export type Props = ViewProps<Shape>;
export const BAR_H = 36;
export const key = (k: string): ActionKey => k as ActionKey;

/** The shell's parts tell cards apart by a number; the run's are "c12". */
export { uidOf } from "./engine.ts";


export function faceOf(id: string, level: number, uid = 0): CardFace {
  const c = words.card(id, level);
  const kind = c.cost === null ? "burden" : c.aims === "foe" ? "strike" : c.aims === "place" ? "move" : "trick";
  return { uid, id, tier: level, title: c.name, text: c.text, kind, rarity: c.rarity === "curse" ? "special" : c.rarity, art: `card/${id}`, glyph: null, cost: c.cost, upgraded: level > 0 };
}
/** A card's name where it is said without the card: a tuned one has its + there too (key.tsx has the owner's words). */
export const nameOf = (id: string, level: number): string => `${words.name(id)}${"+".repeat(level)}`;
export const thingOf = (id: string): Thing => ({ picture: `relic/${id}`, name: words.name(id), text: words.artifactWords(id) });

/** The floor the two stand on. */
export const floorNow = (o: ObsOf<Shape>): number => floorOf(o.act, o.chart.stops.find((s) => s.id === o.chart.at)?.row ?? 0);

/** The painted landing of that floor, by its key. */
export const landingNow = (o: ObsOf<Shape>): string => landingOf({ floor: floorNow(o), kind: o.chart.stops.find((s) => s.id === o.chart.at)?.kind }, (x) => whole(x.replaceAll("/", ".")) !== null);

/** A piano that an earlier run left in the house, with what is said of it. */
export type Left = { readonly floor: number; readonly run: number; readonly says: string };
/** Whose it is now: the first of the people it was lost to, and that he was not alone. */
const whose = (group: string): string => (([name, ...others]) => (name === undefined ? "somebody" : `${name.charAt(0).toLowerCase()}${name.slice(1)}${others.length > 0 ? " and the others" : ""}`))((GROUPS[group]?.foes ?? []).flatMap((id) => KINDS[id]?.name ?? []));
/** The pianos of the last few runs that were lost, the newest first (engine.ts `Profile`). */
export function useLeft(): readonly Left[] {
  const { runs, stays } = engine.profiles.parse(useStore().currentSession()?.profile);
  return stays.map((s) => ({ floor: s.floor, run: s.run, says: leftOn(s.floor, whose(s.group), runs + 1 - s.run) }));
}

/** How many minutes a thing takes; `plus`, how many it gives back; `left`, how many there are, in which act, and what comes when they are gone; `pressed`: it stands on a key, whose tap is the key's, and a finger held on it says what it is. */
export function Minutes(props: { readonly n: number; readonly size?: number; readonly plus?: true; readonly left?: number; readonly pressed?: true }) {
  const tip = useTip(props.left !== undefined ? { title: till(props.n, props.left), line: `Doors and rests take minutes, and so does every turn of a fight, ${TURN_MINUTES} of them. After ${hourOf(props.left)} people are home, and each floor has one more of them.` } : { title: minutes(props.n), line: props.plus === true ? "You have so much more time." : "Off your time. When it is gone, each floor has one more of them." }, props.pressed === true ? { acts: true } : {});
  if (props.left !== undefined) return <span {...tip} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Glyph name="gold" size={20} style={{ flex: "none" }} />{thenHome(props.n, props.left)}</span>;
  return <span {...tip} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", fontSize: props.size ?? "var(--fs-lg)" }}><Glyph name="gold" size={Math.max(20, Number(props.size ?? 0))} />{props.plus === true ? "+" : ""}{props.n}</span>;
}
/** The time by the clock when so many minutes of an act's hours are left: the first begins at seven, and each at the hour at which the one before it is over. */
export const clock = (left: number, act: number): string => ((at) => `${Math.floor(at / 60)}:${String(at % 60).padStart(2, "0")}`)(7 * 60 + MORNING * act - left);

/** How high it is on this form of the page. */
export const useBar = (): number => (useForm() === "phone" ? PHONE_BAR : BAR_H);

/** How many rungs are whole, as it is seen: a rung that breaks in the moment that plays is counted until it bursts (../fight/times.ts). */
export function useWhole(health: number, ev: Ev | null): number {
  const pace = speedFactor[useSnap().shell.settings.speed], { replayer } = useStore();
  const [seen, setSeen] = useState(health);
  useEffect(() => {
    if (ev?.t !== "weigh" || health >= seen) return setSeen(health);
    const t = setTimeout(() => setSeen(health), (PRESS.first * pace) / (replayer.progress()?.rate ?? 1));
    return () => clearTimeout(t);
  }, [health, ev]);
  return ev?.t === "weigh" ? Math.max(seen, health) : health;
}

/** How long a thing of the page moves by the page's own clock, at the player's speed; nothing with motion off. */
export const usePace = (ms: number): number => (({ settings }) => (levelOf(settings.motion) === "off" ? 0 : ms * speedFactor[settings.speed]))(useSnap().shell);

/** What the clock showed last, and in which run: a page may go while it runs, and the next one goes on from there. */
const told: { run: unknown; left: number } = { run: null, left: MORNING * ACTS };
/** The minutes that are left of an act as the clock shows them: it runs to the new time, and does not jump. */
export const useMinutes = (left: number, act: number): number => ((later) => useClock(left + later) - later)(MORNING * (ACTS - act));
/** The same till the last act is over, so that the clock runs on where one act goes over into the next. */
function useClock(left: number): number {
  const run = useStore().currentSession(), ms = usePace(CLOCK_MS);
  const [seen, setSeen] = useState(() => (ms > 0 && told.run === run ? told.left : left));
  useEffect(() => {
    const from = ms > 0 && told.run === run ? told.left : left;
    told.run = run;
    if (from === left) return void setSeen((told.left = left));
    let next = 0, begun: number | null = null;
    const step = (t: number): void => {
      const u = Math.min(1, (t - (begun ??= t)) / ms);
      setSeen((told.left = Math.round(from + (left - from) * u * (2 - u))));
      if (u < 1) next = requestAnimationFrame(step);
    };
    next = requestAnimationFrame(step);
    return () => cancelAnimationFrame(next);
  }, [left, run, ms]);
  return seen;
}

/** What the page has seen of the last fight and the run no longer knows when it is over: who was in it, who was left at the last, and which end came down under how much weight. */
export type Seen = { readonly run: unknown; readonly at: string; readonly who: ReadonlyMap<string, string>; readonly left: Pick<Fight, "who" | "lift">; readonly weighed: Extract<Ev, { t: "weigh" }> | null; readonly down: End | null };
let lastFight: Seen | null = null;
/** That fight, if it was in this run and on the stop the two stand at. */
export const useLastFight = (at: string | null | undefined): Seen | null => ((run) => (lastFight !== null && lastFight.run === run && lastFight.at === at ? lastFight : null))(useStore().currentSession());
function useWatch({ model: { obs, view } }: Pick<Props, "model">): void {
  const run = useStore().currentSession(), at = obs?.chart.at, moment = view?.moment;
  useEffect(() => {
    if (moment == null || at == null || moment.fight.lesson) return;
    const old = lastFight?.run === run && lastFight.at === at ? lastFight : null, { ev, fight } = moment;
    lastFight = {
      run, at, who: new Map([...(old?.who ?? []), ...fight.who.filter((w) => !isThing(w)).map((w) => [w.uid, w.id] as const)]),
      left: fight,
      weighed: ev?.t === "weigh" ? ev : (old?.weighed ?? null), down: fight.down,
    };
  }, [run, at, moment]);
}

/** Where what is taken goes to in the bar. */
const LANDS: Readonly<Record<Flown["t"], string>> = { card: '[data-control="deck"]', out: "", thing: "[data-lands]", rungs: '[data-value-of="health"]' };
/** Where it comes from on the page: the thing itself, else the key that was pressed. */
const COMES = (from: string, x: Flown): string => ((at) => [...(x.t === "thing" ? [`${at} [data-art="relic/${x.id}"]`] : x.t === "rungs" ? [`${at} [data-sign="heal"]`] : []), "[data-take-out-side] [data-card-uid]", at].join("|"))(`[data-at="${from}"]`);
type Place = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const FLOWN = { card: { w: 176, h: 236 }, rungs: { w: 74, h: 40 } } as const;

let flew: { readonly obs: unknown; readonly flies: Flies } | null = null;
/** What is on its way, or has landed while the page it was taken on still stands: it lies where it landed until the run is shown as it is now. */
export function useFlown({ model: { obs, view } }: Pick<Props, "model">): Flies | undefined {
  const now = view?.flies;
  useLayoutEffect(() => { flew = now !== undefined ? { obs, flies: now } : flew?.obs === obs ? flew : null; }, [obs, now]);
  return now ?? (flew !== null && flew.obs === obs ? flew.flies : undefined);
}

/** What was taken, on its way from where it lay to where it is kept: the bar, the deck's sign; what comes out of the deck falls off the page. Its own place is empty from then on. */
export function Flights(props: Props) {
  const flies = useFlown(props), ms = usePace(FLIES_MS), root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current, page = el?.parentElement;
    if (el == null || page == null || flies === undefined || ms === 0 || isTakenUp(flies)) return;
    // The deck's sign lies beside the page, in the corner.
    const app = page.closest('[data-region="app"]') ?? page, on = page.getBoundingClientRect(), by = on.width / page.offsetWidth || 1;
    const at = (x: Element): Place => ((r) => ({ x: (r.x + r.width / 2 - on.x) / by, y: (r.y + r.height / 2 - on.y) / by, w: r.width / by, h: r.height / by }))(x.getBoundingClientRect());
    const hidden: Animation[] = [];
    flies.what.forEach((x, i) => {
      const it = el.children[i] as HTMLElement | undefined;
      const src = COMES(flies.from, x).split("|").map((q) => page.querySelector<HTMLElement>(q)).find((e) => e !== null), to = LANDS[x.t] === "" ? null : app.querySelector<HTMLElement>(LANDS[x.t]);
      if (it === undefined || src == null) return;
      const a = at(src), own = { w: it.offsetWidth, h: it.offsetHeight }, b = to === null ? { x: a.x + 60, y: page.offsetHeight + own.h, w: own.w, h: own.h } : at(to);
      // A key that only says what it gives stays; the thing itself is gone from there.
      if (src.closest('[data-region="choices"]') === null || x.t === "thing") hidden.push(src.animate([{ visibility: "hidden" }, { visibility: "hidden" }], { duration: ms, fill: "both" }));
      const s0 = Math.min(1.15, Math.max(0.5, Math.min(a.w / own.w, a.h / own.h))), s1 = to === null ? 0.9 : Math.max(0.1, Math.min(1, (b.h * (x.t === "thing" ? 0.86 : 1.1)) / own.h));
      const pose = (u: number): Keyframe => {
        const v = u * u * (3 - 2 * u), size = s0 * (u < 0.18 ? 1 + 0.5 * u : 1.09) * (1 - v ** 1.6) + s1 * v ** 1.6;
        const x1 = a.x + (b.x - a.x) * v, y1 = to === null ? a.y + (b.y - a.y) * u * u : Math.max((own.h * size) / 2 + 2, a.y + (b.y - a.y) * v - 46 * 4 * u * (1 - u));
        return { offset: u, opacity: x.t === "thing" || to === null || u < 0.9 ? 1 : 7 * (1 - u), transform: `translate(${x1 - own.w / 2}px, ${y1 - own.h / 2}px) scale(${size}) rotate(${to === null ? 22 * u : 7 * Math.sin(u * Math.PI)}deg)` };
      };
      it.animate(Array.from({ length: 11 }, (_, n) => pose(n / 10)), { duration: ms, fill: "both", delay: i * 30 });
      // Where it lands answers.
      to?.animate([{ scale: 1 }, { scale: 1.45 }, { scale: 1 }], { duration: 260, delay: ms - 30, easing: "ease-out" });
    });
    return () => hidden.forEach((a) => a.cancel());
  }, [flies, ms]);
  if (flies === undefined || ms === 0 || isTakenUp(flies)) return null;
  return (
    <div ref={root} aria-hidden="true" data-flies="" style={{ position: "absolute", inset: 0, pointerEvents: "none", /* Over the corner, whose deck a key goes into. */ zIndex: "calc(var(--z-inspect) + 2)", overflow: "hidden" }}>
      {flies.what.map((x, i) => (
        <div key={i} style={{ position: "absolute", left: 0, top: 0, opacity: 0, filter: "drop-shadow(0 6px 8px rgb(0 0 0 / .45))" }}>
          {x.t === "thing" ? <div style={{ width: 120, height: 120 }}><Art artKey={`relic/${x.id}`} w={120} h={120} fit="contain" /></div>
            : x.t === "rungs" ? <span className="display" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: FLOWN.rungs.w, height: FLOWN.rungs.h, fontSize: 28, borderRadius: 8, background: INK.ivory, color: INK.lacquer }}><Glyph name="health" size={28} />+{x.n}</span>
            : <Key face={faceOf(x.id, x.level, -1)} w={FLOWN.card.w} h={FLOWN.card.h} zone="peek" />}
        </div>
      ))}
    </div>
  );
}

/** UNDO, which says why there is nothing to take back where there is not. */
export function Undo(props: { readonly style: CSSProperties }) {
  const none = useSnap().shell.undoDepth === 0, why = useStore().nothingToUndo();
  const tip = useTip({ title: UNDO.title, line: why === "kept" ? UNDO.kept : why === "yet" ? UNDO.none : undoLine(null, why) });
  // What can't be pressed takes no pointer: what stands round it does.
  return none ? <span {...tip} data-why="undo" style={{ display: "inline-flex", ...(props.style.position === undefined ? {} : { position: props.style.position, left: props.style.left, right: props.style.right, top: props.style.top, bottom: props.style.bottom }) }}><span style={{ display: "inline-flex", pointerEvents: "none" }}><UndoButton style={{ ...props.style, position: undefined, left: undefined, right: undefined, top: undefined, bottom: undefined }} /></span></span> : <UndoButton style={props.style} />;
}

/** The bar's letters and the corner's: the shell's size for a page as low as a laptop's is a little under what is read here at a glance. */
const LETTERS = { ["--fs-md" as string]: "17px" } as const;

/**
 * Deck, map, rules, sound and settings, at the end of the bar on every page of a run. The shell lays them there, opens and shuts what they open, and has D and M
 * for the first two. The owner, 2026-12-24: "You should always have a map button that you can pull up because sometimes when you're taking a card, you
 * have to decide on the map."
 */
export function RunCorner({ model: { obs } }: Props) {
  const n = obs?.deck.length ?? 0, phone = useForm() === "phone";
  return (
    <div style={LETTERS}>
      {/* On a phone they lie over the painted landing, with nothing behind them, and close beside each other: whoever sits at her end stands as high, and had the deck's sign in the face (12-28). */}
      {phone && <style>{`[data-region="corner"] button { background: transparent; }`}</style>}
      <Corner h={useBar()} gap={phone ? 2 : 14} edge={phone ? 6 : 12} deck={{ n, tip: { title: `Your deck, ${n} keys`, line: "Every key you have." } }} map={{ tip: { title: WAY.name, line: "Every stop, and the ways between them." } }} />
    </div>
  );
}

/** `clear`: on a phone it lies over the painted landing, whose people come up before it. */
export function Bar(props: Props & { readonly clear?: boolean }) {
  const { obs: o, view: v } = props.model, phone = useForm() === "phone";
  const whole = useWhole(v?.health ?? 0, v?.moment?.ev ?? null), left = useMinutes(v?.gold ?? MORNING, v?.act ?? 1), flies = useFlown(props);
  useWatch(props);
  if (o === null || v === null) return null;
  return (
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: BAR_H, /* Over the painted landing too, which fills the fight's page. */ zIndex: 7, fontSize: 17, ...LETTERS, ...(phone ? { height: PHONE_BAR, ...(props.clear === true ? { zIndex: 1, borderBottom: "none", background: "none" } : {}) } : {}) }}
      left={
        <>
          <BarItem glyph="health" n={`${whole}/${v.healthMax}`} valueOf="health" label={`Rungs: ${v.health} of ${v.healthMax}`} tip={{ title: `${v.health} of ${rungs(v.healthMax)}`, line: "How high both ends can still be lifted. A weight that nobody holds breaks one." }} />
          <span data-runs={left === v.gold ? undefined : ""} style={{ display: "inline-flex", color: left === v.gold ? undefined : INK.lamp, transition: "color 160ms" }}><BarItem glyph="gold" n={clock(left, v.act)} valueOf={undefined} label={`${clock(v.gold, v.act)}, ${till(v.gold, v.act)}`} tip={{ title: till(v.gold, v.act), line: `Each turn of a fight takes ${TURN_MINUTES}. At ${hourOf(v.act)} people come home, and every floor after this one has one more of them.` }} /></span>
          {/* A cut-out is seen whole in its ring; the shell fills the ring with the middle of it. */}
          <style>{`[data-held] img { object-fit: contain !important; box-sizing: border-box; padding: 3px; }`}</style>
          {o.artifacts.map((a) => <ThingHeld key={a.id} thing={thingOf(a.id)} size={28} />)}
          {/* Room for what is on its way. */}
          {flies?.what.some((x) => x.t === "thing") === true && <span data-lands="" aria-hidden="true" style={{ width: 28, height: 28, flex: "none" }} />}
        </>
      }
    />
  );
}

/** A page of the run: the front of the piano under the bar, what can be done on its keys, and UNDO at the end of its board. */
export function Page(props: Props & Omit<ComponentProps<typeof Front>, "size" | "corner"> & { readonly at: string } & ({ readonly bare?: false; readonly corner?: never } | { readonly bare: true; /** At the right end of the board, where another page has UNDO. */ readonly corner?: ReactNode })) {
  const { at, bare, corner, box, model, send: _send, ...front } = props;
  const phone = useForm() === "phone", cut = cutOf(box.size.h, phone, front.keys);
  // It was lost on this floor once, and stands there yet.
  const stood = useLeft().find((x) => bare !== true && model.obs !== null && x.floor === floorNow(model.obs));
  return (
    <div data-region={at} style={{ position: "absolute", inset: 0, overflow: "hidden", background: INK.lacquer, color: INK.ivory }}>
      <Front {...front} size={box.size} {...(bare === true ? { corner } : { bar: phone ? PHONE_BAR : BAR_H, corner: <Undo style={phone ? { width: 56, height: 44, minWidth: 0, padding: 0, fontSize: 11 } : { width: 64, height: 56, fontSize: 16 }} /> })} />
      {stood !== undefined && <div data-stayed="" style={{ position: "absolute", left: phone ? 10 : 24, bottom: cut.keys + cut.board, display: "flex", alignItems: "flex-end", gap: phone ? 6 : 10 }}><Grand w={phone ? 70 : 150} /><span style={{ maxWidth: phone ? 130 : 190, marginBottom: phone ? 4 : 14, padding: phone ? "2px 7px" : "6px 12px", borderRadius: 6, background: INK.ivory, color: INK.lacquer, fontSize: phone ? 12 : 18, lineHeight: 1.25 }}>{stood.says}</span></div>}
      {bare !== true && <Bar {...props} {...(props.scene === undefined ? {} : { clear: phone })} />}
      {bare !== true && <Flights {...props} />}
    </div>
  );
}

/** `pale`: it lies behind a page of cards. */
export const Behind = (props: { readonly picture: string; readonly w: number; readonly h: number; readonly pale?: boolean }) => (
  <div aria-hidden="true" style={{ position: "absolute", inset: 0, opacity: props.pale === true ? 0.55 : 1 }}><Art artKey={props.picture} w={props.w} h={props.h} /></div>
);

const HALF = book.shop?.price.sale ?? 1;
/** What a thing or a card takes, on the front edge of its key; the one that takes half says what it took before. `late`: there is no time left for it. */
export const Price = (props: { readonly n: number; readonly sale?: boolean; readonly late?: boolean }) => (
  <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--pid-price, 20px)", lineHeight: 1, color: INK.lacquer, whiteSpace: "nowrap" }}><Glyph name="gold" size={useForm() === "phone" ? 14 : 20} />{props.sale === true && <s style={{ opacity: 0.6, fontWeight: 400 }}>{Math.round(props.n / HALF)}</s>}{props.n}{props.late === true ? `, ${LIP.late}` : ""}</span>
);

/** What a key that has a card on it does. */
const GETS = { reward: "Take", shop: "Buy" } as const;
type Offered = { readonly at: string; readonly id: string; readonly level: number; readonly uid: number; readonly zone: keyof typeof GETS; readonly says?: ReactNode; readonly shut?: string | undefined; readonly gone?: boolean };
/** Pointed at, it says the card's name as it stands on it, a tuned one's with its +. */
function Gets({ p, on, held }: { readonly p: Offered; readonly on: On; readonly held: ReactNode }) {
  // A name alone took no hold: a finger that stayed on the key to have a word of it explained had bought it as it lifted (a stranger, 12-24).
  const says = `${GETS[p.zone]} ${nameOf(p.id, p.level)}`, face = faceOf(p.id, p.level, p.uid), tip = useTip({ title: says, line: "", held: face.text }, { page: cardPage(face) });
  return <ActionButton actionKey={p.at} reason={p.shut} {...(p.shut === undefined ? { tip, label: says } : {})} attrs={{ "data-at": p.at }} {...on}>{held}</ActionButton>;
}
/** A card among the keys: as wide as two of them and risen over them. */
export const cardKey = (p: Offered): Item => ({
  id: p.at, span: 2, gone: p.gone === true, down: p.shut !== undefined,
  card: ({ w, h }, front) => <Key face={faceOf(p.id, p.level, p.uid)} w={w} h={h} zone={p.zone} playable={p.shut === undefined} front={{ h: front, says: p.says }} tips />,
  button: (on, held) => <Gets key={p.at} p={p} on={on} held={held} />,
});

/** Whose end a thing weighs on, by what it says of itself. */
const weighsOn = (line: string): string | undefined => (/weighs/.test(line) ? HUE[line.startsWith("His") ? 0 : 1] : undefined);
/** What a thing does, a line for each: what it helps, and with a weight before it what it weighs. */
const Does = (props: { readonly text: string; readonly size: number }) => (
  <span data-words="rules" style={{ display: "flex", flexDirection: "column", gap: props.size < 15 ? 0 : 4, fontSize: props.size, lineHeight: props.size < 15 ? 1.15 : 1.25 }}>
    {props.text.split(/(?<=\.)\s+/).map((line) => ((ink) => <span key={line} style={ink === undefined ? undefined : { color: ink, fontWeight: 600 }}>{ink !== undefined && <Glyph name="down" size={props.size - 2} />} <RulesText text={line} size={props.size} tips /></span>)(weighsOn(line)))}
  </span>
);

/** Something that stands on the piano, along the upper edge of its board, with a paper beside it that says what it is. `at`: what taking it up sends; absent, it is up there already. */
export function Standing(props: { readonly id: string; readonly h: number; readonly at?: string; readonly shut?: string | undefined; readonly says?: ReactNode; readonly gone?: boolean; /** A key beside it takes it too, and is the act's own: a press on the thing sends the same. */ readonly takes?: () => void; /** How far its paper hangs over where it stands, for what else lies there. */ readonly over?: number }) {
  const thing = thingOf(props.id), phone = useForm() === "phone";
  const large = props.h > 240;
  const tip = useTip({ title: thing.name, line: thing.text }, { page: thingPage(thing) });
  // On a phone it stands in the line of the name: at the paper's corner it lay on the price (seen 2026-12-29).
  const works = props.at === undefined ? null : <WorksWith thing={thing} style={phone ? { position: "static", height: 18 } : {}} />;
  const held = (
    <span style={{ display: "flex", alignItems: "flex-end", gap: phone ? 6 : 12 }}>
      <span aria-hidden="true" style={{ width: props.h, height: props.h, flex: "none" }}><Art artKey={thing.picture} w={props.h} h={props.h} fit="contain" style={{ objectPosition: "50% 100%" }} /></span>
      <span data-paper="" style={{ position: "relative", boxSizing: "border-box", width: phone ? (props.h > 62 ? 290 : 236) : large ? 380 : 300, marginBottom: phone ? 5 : (props.over ?? 18), padding: phone ? "3px 9px 5px" : large ? "18px 22px 20px" : "12px 16px 14px", display: "flex", flexDirection: "column", gap: phone ? 1 : 6, textAlign: "left", whiteSpace: "normal", background: INK.ivory, color: INK.lacquer, borderRadius: 4, boxShadow: "0 6px 14px rgb(0 0 0 / 0.35)" }}>
        <span className="display" style={{ fontSize: phone ? 15 : large ? 34 : 26, lineHeight: 1.05, textTransform: "uppercase", ...(phone ? { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 } : {}) }}>{thing.name}{phone && <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>{props.says}{works}</span>}</span>
        <Does text={thing.text} size={phone ? 13 : large ? 23 : 19} />
        {!phone && props.says}
        {!phone && works}
      </span>
    </span>
  );
  // What was taken leaves its place empty, and nothing beside it moves.
  if (props.gone === true) return <span aria-hidden="true" style={{ visibility: "hidden" }}>{held}</span>;
  if (props.at === undefined) return <span className="pid-stands" data-held={thing.picture}>{held}</span>;
  if (props.takes !== undefined) return <span data-offer={thing.picture} data-at={props.at} style={{ display: "flex" }}><button type="button" {...tip} data-control="take-thing" className="pid-stands" onClick={props.takes}>{held}</button></span>;
  return <span data-offer={thing.picture} data-at={props.at} style={{ display: "flex" }}><ActionButton actionKey={props.at} reason={props.shut} tip={props.shut === undefined ? tip : undefined} className="pid-stands">{held}</ActionButton></span>;
}

/** Of a list: one key for all that are like it, and how many they are between the black keys at its back. On its front edge it lay over the last word of a long one. */
export const Copies = (props: { readonly n: number; readonly children: ReactNode }) => (
  <span data-copies={props.n} style={{ position: "relative", display: "inline-flex" }}>
    {props.children}
    {props.n > 1 && <b className="display" style={{ position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", padding: "1px 8px 2px", borderRadius: "0 0 6px 6px", background: INK.lacquer, color: INK.ivory, fontSize: 19, lineHeight: 1.3 }}>×{props.n}</b>}
  </span>
);

/** Cards looked at in a drawer: like ones stand once, with how many there are. */
export function Pile(props: { readonly cards: readonly { readonly id: string; readonly level: number }[]; readonly zone: string }) {
  const many = new Map<string, number>(), phone = useForm() === "phone";
  // As many beside each other as the drawer (the shell's `drawerWidth`) holds.
  const room = Math.max(360, (useDesignBox()?.size.w ?? 0) * 0.64) - 32, row = Math.floor((room + 8) / 130), wide = phone ? Math.floor((room + 8) / row) - 8 : 172;
  for (const c of props.cards) many.set(`${c.id}:${c.level}`, (many.get(`${c.id}:${c.level}`) ?? 0) + 1);
  const each = [...many].map(([k, n]) => ({ face: faceOf(k.split(":")[0]!, Number(k.split(":")[1])), n })).sort((a, b) => a.face.title.localeCompare(b.face.title) || a.face.tier! - b.face.tier!);
  return (
    <div className="row" data-zone={props.zone} style={{ gap: 8, marginTop: 8 }}>
      {each.map(({ face, n }) => (
        <Copies key={`${face.id}:${face.tier}`} n={n}><Key face={face} w={wide} h={phone ? 212 : 330} zone={props.zone} tips /></Copies>
      ))}
    </div>
  );
}
