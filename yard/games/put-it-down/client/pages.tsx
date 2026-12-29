// The pages between the fights, on the front of the piano (front.tsx). Each draws `observe(s).page` and sends the run's own keys; a key of
// the piano whose act can't be done now lies pressed down.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { sendOf } from "../../../packages/shell/src/app/store.ts";
import type { MapFacts, Size } from "../../../packages/shell/src/game.ts";
import { AgainButton } from "../../../packages/shell/src/ui/Again.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { ListSizes } from "../../../packages/shell/src/ui/CardList.tsx";
import { fullDrawer } from "../../../packages/shell/src/ui/Drawer.tsx";
import { EndLine } from "../../../packages/shell/src/ui/Past.tsx";
import { KeepRun } from "../../../packages/shell/src/kept/Keep.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { DIFFICULTY_NAME, type PastRun, pastRunWords } from "../../../packages/shell/src/session/past.ts";
import { RunMap } from "../../../packages/shell/src/ui/RunMap.tsx";
import { usePointedStop, waysBy } from "../../../packages/shell/src/ui/map-ways.ts";
import { TAKE_OUT, TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import type { Page as RunPage } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { MORNING, book } from "../content/index.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { EVENTS } from "../content/events.ts";
import { BOARD, KEYS, NOTHING_LEFT, RESTS, SEAM, TELLS, cameDown, cleared, oftener, onFloor } from "../content/says.ts";
import { ENDINGS, PICKS, SHUT, STOPS, rungs, stopIn, wonAt, words, WAY } from "../content/words.ts";
import type { Fight } from "../fight/door.ts";
import { GROUPS, KINDS } from "../fight/foes.ts";
import { Skateboard, Things } from "../fight/lid.tsx";
import { isThing } from "../fight/beam.ts";
import { Stay } from "../fight/board.tsx";
import { noteAt } from "../fight/landings.ts";
import { After } from "../fight/lift.tsx";
import { LEG, LEGS, THICK, layIn } from "../fight/moves.ts";
import { Alive } from "./alive.tsx";
import { Begins, useBegins } from "./begins.tsx";
import { figureOf, painted, whole } from "./art.tsx";
import { Building, Carried, Names, Stayed, WholeHouse, doorOf } from "./building.tsx";
import type { Model } from "./engine.ts";
import { type Item, STANDS, STANDS_PHONE, act, cutOf, pictureOf, press, seenAt } from "./front.tsx";
import { CLIMBS_MS, houseIn, phoneHigh, plan } from "./house.ts";
import { Key } from "./key.tsx";
import { IDLE, gladAt, grandAt } from "./moving.ts";
import type { Props } from "./parts.tsx";
import { INK } from "./skin.tsx";
import { PHONE_BAR, phoneFight } from "./phone.ts";
import { isTakenUp } from "./sound.ts";
import { TakenUp } from "./takes.tsx";
import { BAR_H, Bar, Behind, Copies, Flights, Minutes, Page, Pile, Price, Standing, Undo, cardKey, faceOf, floorNow, key, landingNow, uidOf, useFlown, useLastFight, useLeft, useMinutes, usePace, type Seen } from "./parts.tsx";

/** The page the run is on, when it is the one asked for. */
type At<K> = Extract<RunPage<Mine>, { readonly at: K }>;
type Ask<K> = Extract<RunPage<Mine>, { readonly ask: K }>;
const placeOf = <K extends string>(m: Model, at: K): At<K> | null => ((p) => (p !== undefined && "at" in p && p.at === at ? (p as At<K>) : null))(m.obs?.page);
const askOf = <K extends string>(m: Model, ask: K): Ask<K> | null => ((p) => (p !== undefined && "ask" in p && p.ask === ask ? (p as Ask<K>) : null))(m.obs?.page);

// ---------------------------------------------------------------------------
// The map.

/** The act's map as the shell draws it, and what a harness reads of it. */
export const mapOf = (m: Model): MapFacts | undefined => (m.obs === null ? undefined : mapIn(m.obs));
export function mapIn(o: NonNullable<Model["obs"]>): MapFacts {
  const says = (s: (typeof o.chart.stops)[number]): string => `${stopIn(s.kind, o.act).says}${s.pays === null ? "" : ` ${s.pays.cards > 0 ? " A key" : ""}${s.pays.artifact ? " and a thing to take up" : ""}${s.pays.cards > 0 ? " afterwards." : ""}`}`;
  return {
    at: o.chart.at,
    kinds: Object.fromEntries(Object.keys(STOPS).map((k) => [k, stopIn(k, o.act).name])),
    paths: o.chart.stops.flatMap((s) => s.next.map((n) => [s.id, n] as const)),
    next: o.chart.stops.filter((s) => s.open).map((s) => s.id),
    // The last fight of an act by its name: the wiki has a page for each of them.
    stops: o.chart.stops.map((s) => ({ id: s.id, kind: s.kind, ...(s.kind === "boss" ? { name: stopIn(s.kind, o.act).name } : {}), row: s.row, col: s.col, says: says(s), ...(s.been === "ahead" ? {} : { been: s.been }), ...(s.pays === null ? {} : { pays: { gold: s.pays.gold[1], relic: s.pays.artifact, card: s.pays.cards > 0, takes: [] } }) })),
  };
}

/** How much of the act's hours is gone, from 0 to 1: whoever was early in the one before has more than those. */
const spentOf = (m: Model): number => Math.max(0, 1 - (m.obs?.gold ?? MORNING) / MORNING);

/** The house, and the stops on it as large as a finger. `open`: those that can be gone to now. */
function House(props: { readonly map: MapFacts; readonly act: number; readonly open: Readonly<Record<string, ReturnType<typeof key>>>; readonly w: number; readonly h: number; readonly spent: number; readonly climbs?: string | undefined }) {
  const { map, w, h } = props, phone = useForm() === "phone";
  const p = plan(map, props.act, w, h, phone), { settings } = useSnap().shell, climb = levelOf(settings.motion) === "off" ? 0 : CLIMBS_MS * speedFactor[settings.speed];
  // On a phone the house is higher than the page: it is slid to where the two stand, with the floors over them in sight.
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    let el = root.current?.parentElement ?? null;
    while (phone && el !== null && !(/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1)) el = el.parentElement;
    const at = map.stops.find((s) => s.id === map.at);
    if (phone && el !== null) el.scrollTop = p.y(at?.row ?? -p.under) - el.clientHeight * 0.8;
  }, [phone, map.at, h]);
  const small = phone ? null : houseIn(p, null);
  // The stop pointed at shows the stairs there and all it still leads to, and its words keep off those (BRIEF 5.178; two flights cross behind most doors).
  const left = useLeft(), [pointed, points] = usePointedStop(), by = pointed === null || pointed === map.at ? null : waysBy(map, pointed);
  const goesBy = (id: string): boolean => by !== null && (by.there.has(id) || by.on.has(id));
  return (
    <div ref={root} {...points} style={{ position: "relative", width: w, height: h }}>
      <Building map={map} act={props.act} p={p} spent={props.spent} by={by} />
      <RunMap
        map={map} open={props.open} w={w} h={h} direction={WAY.runs} legend={false} here="" style={{ position: "absolute", inset: 0 }}
        drawn={{ at: p.at, size: p.sign.h, glyph: 0, look: (s, how) => doorOf(p, props.act, s, how, s.id === map.at, by !== null && !goesBy(s.id) && s.been !== "taken"), spares: goesBy }}
      />
      {/* Over the map, whose whole face takes the pointer: under it they said nothing to whoever pointed at them (a stranger, 12-28). */}
      <Stayed left={left} map={map} act={props.act} p={p} />
      <Carried map={map} p={p} to={props.climbs} ms={climb} />
      {!phone && <Names map={map} act={props.act} p={p} />}
      {small !== null && <WholeHouse map={map} act={props.act} to={props.climbs} ms={climb} at={small} />}
    </div>
  );
}

export function MapPage(props: Props) {
  const { w, h } = props.box.size;
  const map = mapOf(props.model);
  const phone = useForm() === "phone", pace = usePace(CLIMBS_MS), { opening, alone } = useBegins(props.model.obs?.chart.at === null);
  if (map === undefined || props.model.obs === null) return null;
  /** What comes down from over the street is one thing from the first moment on, also while nothing is drawn in it yet. */
  const under = (drawn: () => ReactNode) => (
    <div data-region="run" style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0 }}>{!alone && drawn()}</div>
      <Begins size={props.box.size} opening={opening} />
    </div>
  );
  const house = (high: number) => <House map={map} act={props.model.obs!.act} open={Object.fromEntries((map.next ?? []).map((id) => [id, key(`go:${id}`)]))} w={w} h={high} spent={spentOf(props.model)} climbs={props.model.view?.climbs} />;
  const seen = phone ? plan(map, props.model.obs.act, w, phoneHigh(map, props.model.obs.act), true) : null, small = seen === null ? null : houseIn(seen, { h: h - PHONE_BAR });
  if (seen !== null) return under(() => (
    <>
      <div data-scrolls="" style={{ position: "absolute", top: PHONE_BAR, left: 0, right: 0, bottom: 0, overflowX: "hidden", overflowY: "auto", overscrollBehavior: "contain" }}>{house(seen.h)}</div>
      <Names map={map} act={props.model.obs!.act} p={seen} phone />
      {small !== null && <WholeHouse map={map} act={props.model.obs!.act} to={props.model.view?.climbs} ms={pace} at={{ ...small, y: small.y + PHONE_BAR }} />}
      <Bar {...props} />
      {/* Under what the signs say: at the page's left foot the two stood on it with the piano before the first floor (12-24). */}
      <Undo style={{ position: "absolute", right: 10, bottom: 4, width: 56, height: 44, minWidth: 0, padding: 0, fontSize: 11 }} />
    </>
  ));
  return under(() => (
    <>
      <div style={{ position: "absolute", top: BAR_H, left: 0 }}>{house(h - BAR_H)}</div>
      <Bar {...props} />
      <Undo style={{ position: "absolute", right: 20, bottom: 20 }} />
    </>
  ));
}

/** The whole house over the page, as on the map itself; nothing on it is gone to. */
export function MapDrawer(props: Props) {
  const map = mapOf(props.model), phone = useForm() === "phone", { w, h } = fullDrawer(props.box.size, phone);
  if (map === undefined || props.model.obs === null) return null;
  const { act } = props.model.obs, high = phone ? phoneHigh(map, act) : h;
  return (
    <>
      <House map={map} act={act} open={{}} w={w} h={high} spent={spentOf(props.model)} />
      {phone && <Names map={map} act={act} p={plan(map, act, w, high, true)} phone />}
    </>
  );
}

// ---------------------------------------------------------------------------
// What a fight or a find leaves.

/** Who was sent home is home: one of them looks out of his own door, the red one that every landing has at the same place, and nobody else is left. In px of the landing's picture (1920 wide): his feet, and between which two lines he is seen. */
const HOME = { x: 212, y: 738, door: [122, 259] } as const;
/** How a landing is painted (../fight/board.tsx `Landing`): where its floor begins, and how wide it is for its height. */
const PAINTED = { from: 0.7, wide: 16 / 9 } as const;
/** How much floor is seen between them and the board. */
const SEAT = 12;
const LANDED_CSS = `
@keyframes pid-landed { from { translate: 0 0 } to { translate: 0 var(--pid-up) } }
@keyframes pid-bed { from { translate: 0 var(--pid-bed) } to { translate: 0 0 } }
@keyframes pid-peeks { from { translate: var(--pid-out) 0; opacity: 0 } 30% { opacity: 1 } 78% { translate: calc(var(--pid-out) * -.12) 0 } to { translate: 0 0; opacity: 1 } }`;

/** The landing of the fight's page (fight.tsx), so that nothing jumps, and how far it is moved for its floor to be seen down to the board of this one. */
function groundOf({ w, h }: Size, phone: boolean, keys: "won" | "end") {
  const cut = cutOf(h, phone, keys), top = h - cut.keys - cut.board, on = phone ? phoneFight({ w, h }) : null, k = on?.fit.k ?? 1;
  const l = layIn(on?.rect ?? { x: 16, y: BAR_H + 12, w: w - 32, h: h - 286 - BAR_H - 24 }), wide = w / k, tall = wide / PAINTED.wide;
  return { cut, top, k, l, bed: on?.bed ?? h - 288, wide, tall, foot: l.floor - PAINTED.from * tall, up: (top - (SEAT + l.floor) * k) / k, lies: l.floor - LEG - THICK };
}
type Ground = ReturnType<typeof groundOf>;
const Painting = ({ picture, g }: { readonly picture: string; readonly g: Ground }) => ((url) => (
  <>
    {url !== null && <img src={url} alt="" draggable={false} style={{ position: "absolute", left: 0, top: g.foot, width: g.wide, height: g.tall, maxWidth: "none" }} />}
    <Alive picture={picture} w={g.wide} h={g.tall} style={{ top: g.foot }} />
  </>
))(whole(picture.replaceAll("/", ".")));
/** Where they come out who got it round the corner: a strip three times as wide as high, with its floor under their feet. */
const Round = ({ url, g }: { readonly url: string; readonly g: Ground }) => ((high) => <img src={url} alt="" draggable={false} style={{ position: "absolute", left: 0, top: g.l.floor + SEAT - high, width: g.wide, height: high, maxWidth: "none", objectFit: "cover", objectPosition: "50% 100%" }} />)(Math.max(g.wide / 3, g.top / g.k));
/** The piano on the floor with what is on it; `room`: so much of its length there is for that. */
function Lies({ l, lid, room = 1 }: { readonly l: Ground["l"]; readonly lid: readonly string[]; readonly room?: number }) {
  const long = l.x[1] - l.x[0];
  return (
    <>
      <div style={{ position: "absolute", left: l.x[0] - 60, top: l.floor - 20, width: long + 120, height: 26, borderRadius: "50%", background: INK.shade, opacity: 0.62, filter: "blur(5px)", mixBlendMode: "multiply" }} />
      <svg width={long} height={THICK + 60} viewBox={`0 0 ${long} ${THICK + 60}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transformOrigin: `${long / 2}px ${THICK}px`, transform: grandAt(l, [0, 0]) }}>
        {LEGS.map((t) => <image key={t} href={whole("grand.leg") ?? ""} x={long * t - 16} y={THICK + LEG - 43} width={32} height={43} />)}
        <image href={whole("grand") ?? ""} x={0} y={THICK - (long * 169) / 1656} width={long} height={(long * 169) / 1656} />
        <Things lid={lid} long={long * room} leans={0} k={0} falls={false} />
        {lid.includes("skate") && <Skateboard at={1} long={long} />}
      </svg>
    </>
  );
}
/** The two with their backs against it: also where the page was opened anew and no fight has brought their pictures (12-28). */
const Rest = ({ l }: { readonly l: Ground["l"] }) => ([0, 1] as const).map((e) => ((p) => (p === null ? null : <div key={e} style={{ position: "absolute", left: 0, top: 0, width: p.w, height: p.h, transformOrigin: "50% 100%", transform: gladAt(l, e, 0, { way: "rests", p }) }}><img className={IDLE.mover} src={p.url} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%", animationDelay: `${-1.3 * e}s` }} /></div>))(painted(`mover.${e}.rests`)));

/**
 * The landing where the fight was, after it: the two sit against the piano as the fight left them, and the first of those who were sent home looks out of his
 * door. It begins just as the fight's page ended, and goes up as the keys come up under it.
 */
function Landed(props: { readonly model: Model; readonly size: Size; /** The group that was sent home. */ readonly sent: string; readonly gained: string | null; readonly high: number }) {
  const { model: { obs: o }, size: { w, h } } = props, phone = useForm() === "phone", pace = usePace(1), seen = useLastFight(o?.chart.at);
  if (o === null) return null;
  const g = groundOf(props.size, phone, "won"), { cut, top, bed, k, l, up, wide, foot, lies } = g;
  /** The board and the keys come up from under the page's foot, so that no white key shines through the hand that goes (a white flash, 12-24). */
  const under = h - top - cut.board;
  const met = [...(seen?.who.values() ?? [])];
  const who = (met.length > 0 ? met : (GROUPS[props.sent]?.foes ?? [])).find((id) => KINDS[id]?.way !== "lift");
  const moves = (name: string, ms: number, after: number): string | undefined => (pace === 0 ? undefined : `${name} ${ms * pace}ms cubic-bezier(.35, .05, .2, 1) ${after * pace}ms both`);
  return (
    <div data-landed="" className={pace === 0 ? undefined : IDLE.on} style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden" }}>
      <style>{`${LANDED_CSS} .pid-bed-rises { --pid-bed: ${under}px; animation: ${moves("pid-bed", 620, 160) ?? "none"} }`}</style>
      <div style={{ position: "absolute", left: 0, top: 0, width: wide, height: h / k, transformOrigin: "0 0", transform: `scale(${k})` }}>
        <div style={{ position: "absolute", inset: 0, ["--pid-up" as string]: `${up}px`, translate: `0 ${up}px`, animation: moves("pid-landed", 620, 160) }}>
          <div aria-hidden="true">
            <Painting picture={landingNow(o)} g={g} />
            {/* On a phone the bar lies over the landing, and there is no room for him in his door. */}
            {!phone && who !== undefined && ((p) => {
              if (p === null) return null;
              const s = wide / 1920, [from, to] = HOME.door;
              return (
                <div data-home={who} style={{ position: "absolute", left: from * s, top: foot, width: (to - from) * s, height: HOME.y * s + 8, overflow: "hidden" }}>
                  <div style={{ position: "absolute", left: (HOME.x - from) * s - (p.mid ?? p.w / 2), bottom: 8, width: p.w, height: p.h, ["--pid-out" as string]: "-92px", animation: moves("pid-peeks", 520, 520) }}>
                    <span style={{ position: "absolute", left: p.w * 0.04, bottom: -5, width: p.w * 0.92, height: 11, borderRadius: "50%", background: INK.lacquer, opacity: 0.24 }} />
                    <div className={IDLE.body} style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%" }}><img src={p.url} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%" }} /></div>
                  </div>
                </div>
              );
            })(figureOf(who, "stands.waits", "empty", "stands"))}
            {/* What was just put on it stands in its middle, with its paper: the rest makes room. */}
            <Lies l={l} lid={o.artifacts.map((a) => a.id).filter((id) => id !== props.gained)} room={props.gained === null || phone ? 1 : 0.42} />
            <Rest l={l} />
          </div>
          {props.gained !== null && !phone && <div style={{ position: "absolute", left: l.x[0], width: l.x[1] - l.x[0] - 12, bottom: h / k - lies - 10, display: "flex", justifyContent: "flex-end" }}><Standing id={props.gained} h={props.high} over={54} /></div>}
        </div>
      </div>
      {/* The front of the piano as the fight left it, and the landing is seen down to it, until the board has come up. */}
      <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: bed, bottom: 0, background: `linear-gradient(180deg, #34323c 0, ${INK.lacquer} 22px, #221f29 60%, ${INK.lacquer} 100%)`, borderTop: "3px solid #4a4852" }} />
      {phone && <BarGround w={w} />}
    </div>
  );
}

/** The landing on which an act or the run ended (12-27): won, the lift as the last fight left it, or the landing beyond the corner, and the two; lost, everybody who was `left` with the piano. The terrace in the evening, `bg/won`, waits for floor 40. */
/** On a phone the bar lies on the painted landing, and what it says is read on a dark ground. On the page after the lift it lay across a door and a railing without one (a new player, 12-28). */
const BarGround = ({ w }: { readonly w: number }) => <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: w, height: PHONE_BAR + 6, background: "linear-gradient(180deg, rgb(23 22 27 / .92) 0, rgb(23 22 27 / .74) 60%, transparent 100%)" }} />;
function Ends({ model: { obs: o }, size, left }: { readonly model: Model; readonly size: Size; readonly left: Seen["left"] | null }) {
  const phone = useForm() === "phone", pace = usePace(1);
  if (o === null) return null;
  const g = groundOf(size, phone, "end"), { l, k } = g, won = left === null, stop = o.chart.stops.find((s) => s.id === o.chart.at)?.kind;
  /** By the one way the lift took the piano in: the two sit back to back before it. */
  const inside = won && o.chart.boss === "step", beyond = won && stop === "boss" && o.act === 2 ? whole("bg.corner.round") : null;
  /** The note at the red door says why it stays (../fight/doors.tsx): under what stands at the top of this page. */
  const note = painted("note.house"), hangs = noteAt({ floor: l.floor, wide: g.wide, under: 76 / k - g.up, q: 1, stand: 0 }, note === null ? 1 : note.w / note.h);
  return (
    <div aria-hidden="true" data-ends={won ? "won" : "lost"} className={pace === 0 ? undefined : IDLE.on} style={{ position: "absolute", left: 0, top: 0, width: size.w, height: size.h, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: g.wide, height: size.h / k, transformOrigin: "0 0", transform: `scale(${k})` }}>
        <div style={{ position: "absolute", inset: 0, translate: `0 ${g.up}px` }}>
          {beyond === null ? <Painting picture={landingNow(o)} g={g} /> : <Round url={beyond} g={g} />}
          {stop === "boss" && o.act === 1 && <After l={l} is={won ? "stuck" : "goes"} />}
          {!inside && <Lies l={l} lid={o.artifacts.map((a) => a.id)} />}
          {won && <Rest l={inside ? { ...l, x: [l.x[1] - 70, l.x[1] - 50] } : l} />}
          {!won && note !== null && <img src={note.url} alt="" draggable={false} style={{ position: "absolute", left: hangs.x, top: hangs.y, width: hangs.w, height: hangs.h, transform: "rotate(-3deg)", filter: "drop-shadow(-2px 3px 1px rgb(23 22 27 / .45))" }} />}
          {left !== null && <Stay l={l} f={left} />}
        </div>
      </div>
      {won && phone && <BarGround w={size.w} />}
    </div>
  );
}

/** The picture where something is offered, and how far to the right its people reach: to the raised hand of the man on the stairs, and the wave of it. */
const OFFER = { w: 1920, h: 640 }, HAND = 1062;
/** What there is beside that hand, up to where the things stand. */
const besideHand = (size: Size, keys: "found" | "cards", phone: boolean): number => size.w - (phone ? STANDS_PHONE : STANDS) - seenAt(HAND, OFFER, pictureOf(size, phone, phone ? PHONE_BAR : BAR_H, keys));
/** How large a thing stands on the piano: as high as the picture over the board leaves it room, and as wide, with its paper (`Standing`: 380, or 300 beside one of 240 and less; on a phone 236), as `room` is. */
const standsHigh = ({ w, h }: Size, keys: "found" | "cards", n: number, phone: boolean, room = w - (phone ? 40 : 72)): number => {
  const cut = cutOf(h, phone, keys), each = (room - (n - 1) * (phone ? 14 : 36)) / n;
  if (phone) return keys === "cards" ? cut.board - 8 - 0.03 * h : Math.min(150, h - PHONE_BAR - cut.keys - cut.board - 8, each - 242);
  return Math.min(h - BAR_H - cut.keys - cut.board - 24, each >= 300 + 392 && n === 1 ? 300 : Math.min(n === 1 && each > 240 + 392 ? each - 392 : 240, Math.max(each - 312, 0)));
};
/** `between`: keys with nothing on them among them. */
const spread = (items: readonly Item[]): readonly (Item | null)[] => items.flatMap((x, i) => (i === 0 ? [x] : [null, x]));

/** The group whose fight this offer follows. A key taken, the run knows of no offer any more while the page still stands: it stays as it was till the page turns. */
function useSent({ obs, view }: Model): string | undefined {
  const was = useRef({ obs, sent: view?.sent });
  if (was.current.obs !== obs || view?.sent !== undefined) was.current = { obs, sent: view?.sent };
  return was.current.sent;
}

export function OfferPage(props: Props) {
  const page = askOf(props.model, "offer"), sent = useSent(props.model), won = sent !== undefined;
  if (page === null) return null;
  const { cards, artifacts, gained, gold } = page;
  const { size } = props.box, phone = useForm() === "phone";
  const flies = useFlown(props), pace = usePace(1), taken = isTakenUp(flies) ? flies?.what.find((x) => x.t === "thing") : undefined, cut = cutOf(size.h, phone, "found");
  const high = (keys: "found" | "cards", n: number): number => (n > 1 ? standsHigh(size, keys, n, phone) : standsHigh(size, keys, n, phone, besideHand(size, keys, phone)));
  if (cards === null) {
    // One thing has a key of its own beside LEAVE IT, and is pressed itself as well.
    const one = artifacts?.length === 1 ? artifacts[0] : undefined;
    return (
      <>
      <Page
        {...props} at="reward" picture="bg/find" title={one === undefined ? BOARD.finds : BOARD.find} keys="found" region="options"
        stands={(artifacts ?? []).map((id) => <Standing key={id} id={id} at={`artifact:${id}`} h={high("found", artifacts?.length ?? 1)} {...(one === undefined ? {} : { takes: () => props.send({ kind: "act", key: key(`artifact:${id}`) }) })} />)}
        items={[...(one === undefined ? [] : [act({ at: `artifact:${one}`, says: KEYS.take, tells: { title: words.name(one), line: `${words.artifactWords(one)} ${TELLS.take}` }, first: true })]), act({ at: "decline", says: KEYS.leave, tells: { title: KEYS.leave, line: TELLS.leave }, moveOn: "leave" })]}
      />
      {taken !== undefined && "id" in taken && pace > 0 && <TakenUp id={taken.id} at={`[data-at="${flies!.from}"] [data-art="relic/${taken.id}"]`} lid={(props.model.obs?.artifacts ?? []).map((a) => a.id)} size={size} bar={phone ? PHONE_BAR : BAR_H} floor={size.h - cut.keys - cut.board} pace={pace} />}
      </>
    );
  }
  return (
    <Page
      {...props} at="reward" picture="bg/offer" title={BOARD.offer} keys={won ? "won" : "cards"} region="options"
      {...(won ? { scene: <Landed model={props.model} size={size} sent={sent} gained={gained} high={Math.min(140, Math.round(size.h * 0.155))} /> } : {})}
      says={gold > 0 ? <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>{NOTHING_LEFT}<Minutes n={gold} plus /></span> : undefined}
      {...(gained === null || (won && !phone) ? {} : { stands: <Standing id={gained} h={high("cards", 1)} /> })}
      items={((all: readonly Item[], none: Item) => (phone ? [...all, none] : [null, null, ...spread(all), none, null]))(cards.map((c, i) => cardKey({ id: c.id, level: c.level, at: `card:${c.id}`, uid: 1000 + i, zone: "reward" })), act({ at: "pass", says: KEYS.none, tells: { title: KEYS.none, line: TELLS.none }, moveOn: "leave" }))}
    />
  );
}

// ---------------------------------------------------------------------------
// The stops.

/** What was laid out where, by its stop: the page goes away while a key is taken out of the deck, and came back with its row closed up, so that the next press bought another ware (a stranger, 12-24). */
const LAID = new Map<string, readonly { readonly id: string }[]>();
/** The wares as they were laid out: what is bought leaves its place empty, and no other moves under the hand. */
function useLaid<T extends { readonly id: string }>(at: string, now: readonly T[]): readonly (T & { readonly gone: boolean })[] {
  if (now.some((x) => !(LAID.get(at) ?? []).some((y) => y.id === x.id))) LAID.set(at, now);
  return ((LAID.get(at) ?? now) as readonly T[]).map((x) => ((here) => ({ ...(here ?? x), gone: here === undefined }))(now.find((y) => y.id === x.id)));
}

/** What is left of the morning, where it is spent, and what comes then. */
const Left = (props: { readonly m: Model }) => ((act) => <Minutes n={useMinutes(props.m.view?.gold ?? props.m.obs?.gold ?? 0, act)} left={act} />)(props.m.view?.act ?? props.m.obs?.act ?? 1);
const shutBy = (verb: string | null): string | undefined => (verb === null ? undefined : (SHUT[verb] ?? "You can't do it now."));

export function ShopPage(props: Props) {
  const page = placeOf(props.model, "shop"), phone = useForm() === "phone";
  const visit = `${props.model.obs?.chart.at}`;
  const cards = useLaid(`${visit} cards`, page?.cards ?? []);
  const artifacts = useLaid(`${visit} things`, page?.artifacts ?? []);
  if (page === null) return null;
  const late = (open: boolean): string | undefined => (open ? undefined : shutBy("pay"));
  return (
    <Page
      {...props} at="shop" picture="bg/room" title={STOPS.shop.name} says={<Left m={props.model} />} keys="cards"
      stands={artifacts.map((a) => <Standing key={a.id} id={a.id} at={`buy:${a.id}`} gone={a.gone} shut={late(a.open)} says={<Price n={a.price} sale={a.sale} late={!a.open} />} h={standsHigh(props.box.size, "cards", artifacts.length, phone)} />)}
      items={[
        ...(phone ? [] : [null]),
        ...cards.map((c, i) => cardKey({ id: c.id, level: c.level, at: `buy:${c.id}`, uid: 2000 + i, zone: "shop", gone: c.gone, shut: late(c.open), says: <Price n={c.price} sale={c.sale} late={!c.open} /> })),
        page.removal === null ? null : act({ at: "remove", control: TAKE_OUT.open, says: KEYS.out, tells: { title: KEYS.out, line: TELLS.out }, lip: <Price n={page.removal.price} />, why: page.removal.open ? undefined : shutBy(page.removal.price > (props.model.obs?.gold ?? 0) ? "pay" : "remove") }),
        act({ at: "leave", says: KEYS.on, tells: { title: KEYS.on, line: TELLS.on }, moveOn: "leave" }),
        ...(phone ? [] : [null]),
      ]}
    />
  );
}

/** How the keys lie where one is picked out: none so small that its words do not stand whole, equal ones once, the one pointed at beside them. */
const LISTED: ListSizes = { listed: { least: 176, most: 214 }, large: { least: 226, most: 290 }, tall: 304 / 226, apart: { x: 12, y: 16 }, between: 0, aside: 36 };

/** A card picked out of the deck. The way back is the run's own where it has one, and else takes back what asked for it. */
export function PickPage(props: Props) {
  const page = askOf(props.model, "pick");
  const { obs, legal } = props.model, phone = useForm() === "phone";
  if (page === null || obs === null) return null;
  /** Those that can be tuned: one that is tuned already has no better face to be shown beside its own. */
  const better = new Set(page.why === "upgrade" ? obs.deck.filter((c) => page.cards.includes(c.uid)).map((c) => `${c.id}+${c.level}`) : []);
  return (
    <>
      <Behind pale picture={page.why === "remove" ? "bg/room" : "bg/rest"} w={props.box.size.w} h={props.box.size.h} />
      <Bar {...props} />
      <TakeOut
        key={page.left}
        top={phone ? PHONE_BAR : BAR_H}
        zone={page.why}
        words={{ ...PICKS[page.why], ...(page.left > 1 ? { ask: PICKS[page.why].several(page.left) } : {}) }}
        price={page.price > 0 ? <Minutes n={page.price} /> : null}
        onBack={() => props.send(legal.has("back") ? { kind: "act", key: key("back") } : { kind: "undo" })}
        cards={obs.deck.map((c) => ({ uid: uidOf(c.uid), copy: `${c.id}+${c.level}`, face: faceOf(c.id, c.level, uidOf(c.uid)), key: page.cards.includes(c.uid) ? key(`pick:${c.uid}`) : null, why: page.why === "upgrade" ? "It is tuned already." : null }))}
        {...(phone ? {} : { list: { sizes: LISTED, tabLeast: 0, tab: () => null } })}
        draw={({ face }, at) => <Copies n={at.n ?? 1}><Key face={at.large && better.has(`${face.id}+${face.tier ?? 0}`) ? { ...faceOf(face.id!, face.tier! + 1, face.uid), was: face } : face} w={at.w} h={at.h} zone={at.zone} selected={at.selected} tips sight={phone && !at.large ? at.w : undefined} /></Copies>}
      />
      <Stays why={page.why} left={page.left} />
      <Flights {...props} />
    </>
  );
}
/** How far down the list of one's keys was, and when: whoever tunes a second key goes on there, and not from the top again (a stranger on a phone, twice, 12-24). */
const list = { why: "", top: 0, at: 0 };
function Stays({ why, left }: { readonly why: string; readonly left: number }) {
  useLayoutEffect(() => {
    const el = document.querySelector(`[data-region="take-out-deck"], [data-region="${why}-list"]`);
    if (el === null) return;
    // The list is given its room at the foot a frame after it stands there: put down once, it came to rest where it ended without that.
    const to = list.why === why && Date.now() - list.at < 60_000 ? list.top : 0;
    el.scrollTop = to;
    const again = requestAnimationFrame(() => requestAnimationFrame(() => void (to > 0 && (el.scrollTop = to))));
    const on = (): void => void Object.assign(list, { why, top: el.scrollTop, at: Date.now() });
    el.addEventListener("scroll", on, { passive: true });
    return () => { cancelAnimationFrame(again); el.removeEventListener("scroll", on); };
  }, [why, left]);
  return null;
}

type Uses = At<"event">["choices"][number]["pays"];
/** What a trade takes or gives, as a sign and how many; what that is stands under the pointer, or is said to a finger held on it: a tap is the key's it stands on. */
const SIGNS: Readonly<Record<string, { readonly glyph: string; readonly plus: 1 | -1; readonly line: string }>> = {
  heal: { glyph: "health", plus: 1, line: "So many broken rungs are whole again, his and hers. The rungs are your health." },
  hurt: { glyph: "health", plus: -1, line: "So many rungs break, the top ones of both ladders. The rungs are your health." },
  healthMax: { glyph: "ladder", plus: 1, line: "This one is not mended: the ladders are shorter from now on." },
  upgrade: { glyph: "upgrade", plus: 1, line: "Choose which. It is better for the rest of the run." },
  remove: { glyph: "remove", plus: -1, line: "Choose which. It is gone for the rest of the run." },
};
function Sign(props: { readonly use: Uses[number]; readonly glyph: string; readonly n: number; readonly line: string; readonly size: number }) {
  const tip = useTip({ title: words.words([props.use]).replace(/\.$/, ""), line: props.line }, { acts: true });
  return <span {...tip} data-sign={props.use.v} className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: Math.round(props.size * 1.3), lineHeight: 1 }}><Glyph name={props.glyph} size={Math.round(props.size * 1.35)} />{props.n > 0 ? `+${props.n}` : `\u2212${-props.n}`}</span>;
}
/** One side of a trade: signs, or the card or the thing it is about, with what that does. The minutes stand by their own sign. */
const Side = (props: { readonly of: Uses; readonly size: number }) => props.of.map((u, i) => {
  const id = String(u["id"]), n = Number(u["n"]), sign = SIGNS[u.v];
  if (u.v === "pay" || u.v === "gold") return <Minutes key={i} n={n} size={Math.round(props.size * 1.15)} pressed />;
  if (sign !== undefined) return <Sign key={i} use={u} glyph={sign.glyph} n={n * sign.plus} line={sign.line} size={props.size} />;
  const about = u.v === "gain" ? words.artifactWords(id) : u.v === "card" ? words.card(id, Number(u["up"] ?? 0)).text : null;
  return (
    <span key={i} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, textTransform: "none", letterSpacing: "normal" }}>
      {u.v === "gain" && <Art artKey={`relic/${id}`} w={72} h={72} style={{ width: props.size < 16 ? 40 : 72, height: props.size < 16 ? 40 : 72, flex: "none" }} fit="contain" />}
      <span style={{ textAlign: u.v === "gain" ? "left" : "center" }}>
        <span className="display" style={{ display: "block", fontSize: props.size, lineHeight: 1.2 }}>{words.words([u]).replace(/\.$/, "")}</span>
        {about !== null && <span data-words="rules" style={{ display: "block", fontFamily: "var(--font-body)", fontSize: Math.max(12, props.size - 3), lineHeight: 1.25 }}>{about}</span>}
      </span>
    </span>
  );
});

/** A trade on one wide key: what it takes on a black key at its back, what it is called, and what it gives. One that can't be made lies pressed down and says why. */
function trade(p: { readonly at: string; readonly word: string; readonly span: number; readonly pays: Uses; readonly gives: ReactNode; /** What it gives, in the verbs of the run. */ readonly does: Uses; /** How often it can still be made, where that is more than once. */ readonly times?: number; readonly shut: string | null; readonly size: number }): Item {
  const why = shutBy(p.shut);
  return act({
    at: p.at, span: p.span, why, tells: { title: p.word, line: [p.pays, p.does].filter((x) => x.length > 0).map((x) => words.words(x)).join(" ") },
    ...(p.times === undefined ? {} : { lip: <Times n={p.times} size={p.size} /> }),
    ...(p.pays.length === 0 ? {} : { cost: <Side of={p.pays} size={p.size + 2} /> }),
    says: <><span className="display" style={{ fontSize: Math.round(p.size * (p.size < 16 ? 1.35 : 1.5)), lineHeight: 1.05 }}>{p.word}</span>{p.gives}{why !== undefined && <span className="display" style={{ fontSize: p.size, color: INK.rust, textTransform: "none" }}>{why}</span>}</>,
  });
}
/** That a trade can be made more than once, and how often. */
function Times(props: { readonly n: number; readonly size: number }) {
  const tip = useTip(oftener(props.n), { acts: true });
  return <span {...tip} data-times={props.n} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: props.size, lineHeight: 1, color: INK.lacquer }}><Glyph name="round" size={props.size + 4} />{`×${props.n}`}</span>;
}
/** How large a trade is said: as the page is high. */
const saidAt = (h: number): number => (h < 500 ? (h < 350 ? 13 : 14) : Math.min(24, Math.round(h * 0.0265)));

export function RestPage(props: Props) {
  const page = placeOf(props.model, "rest"), phone = useForm() === "phone";
  if (page === null || !("offers" in page)) return null;
  const size = saidAt(props.box.size.h);
  const trades = page.offers.map((x) => {
    const does = book.rest?.find((r) => r.id === x.id)?.does ?? [];
    // What the last few minutes put right is what there is to put right, and no more.
    const gives = does.flatMap((u) => (u.v === "pay" ? [] : u.v === "heal" && x.mends > 0 ? [{ ...u, n: x.mends }] : [u]));
    // As often as the morning has time for it, and as there is something left to mend.
    const [takes, mends] = [does.find((u) => u.v === "pay")?.["n"], does.find((u) => u.v === "heal")?.["n"]], o = props.model.obs;
    const times = o === null || takes === undefined || !x.open ? 0 : Math.min(Math.floor((o.gold ?? 0) / Number(takes)), mends === undefined ? Infinity : Math.ceil((o.healthMax - o.health) / Number(mends)));
    return trade({ at: `rest:${x.id}`, word: RESTS[x.id] ?? x.id, span: 3, size, pays: does.filter((u) => u.v === "pay"), gives: <Side of={gives} size={size} />, does: gives, ...(times > 1 ? { times } : {}), shut: x.shut });
  });
  return <Page {...props} at="rest" picture="bg/rest" title={STOPS.rest.name} says={<Left m={props.model} />} keys="trades" items={(phone ? (all: readonly Item[]) => all : spread)([...trades, act({ at: "leave", says: KEYS.on, tells: { title: KEYS.on, line: TELLS.on }, moveOn: "leave", first: page.offers.every((x) => !x.open) })])} />;
}

export function EventPage(props: Props) {
  const page = placeOf(props.model, "event"), phone = useForm() === "phone";
  const story = page === null ? undefined : EVENTS[page.id];
  if (page === null || story === undefined) return null;
  const [span, size] = [page.choices.length > 2 ? 3 : 4, saidAt(props.box.size.h)];
  return (
    <Page
      {...props} at="event" picture={`stop/${page.id}`} title={words.name(page.id)} says={story.says} keys="trades" region="choices"
      items={(phone ? (all: readonly Item[]) => all : spread)([...page.choices.map((c) => trade({ at: `choose:${c.id}`, word: story.named[c.id] ?? c.id, span, size, pays: c.pays, gives: <Side of={c.gives} size={size} />, does: c.gives, shut: c.shut })), act({ at: "leave", says: KEYS.walk, tells: { title: KEYS.walk, line: TELLS.walk }, moveOn: "leave" })])}
    />
  );
}

/** Between two acts, once the Book has more than one. */
/** Between two acts: the lift as its last load left it, the man from up there over it, and the stairs go on (../under.md, "The three acts"). */
export function SeamPage(props: Props) {
  const page = placeOf(props.model, "seam"), phone = useForm() === "phone", { obs } = props.model;
  if (page === null || obs === null) return null;
  return (
    <Page
      {...props} at="seam" picture="bg/lost" scene={<Ends model={props.model} size={props.box.size} left={null} />} keys="end" title={wonAt(obs.act)}
      says={<span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 0 : 4, fontSize: phone ? 15 : 26 }}><span>{SEAM.says}</span><span style={{ fontSize: phone ? 13 : 20 }}>{SEAM.rested(page.mends > 0 ? rungs(page.mends) : null)}</span></span>}
      items={[act({ at: "on", says: KEYS.up, tells: { title: KEYS.up, line: TELLS.up }, moveOn: "leave", first: true })]}
    />
  );
}

// ---------------------------------------------------------------------------
// The end, and what a drawer holds.

/** Who has it now, and in a line of its own which end came down under how much. */
function Beaten(props: { readonly phone: boolean; readonly at: string | null }) {
  const name = useStore().ended()?.by?.name, it = useLastFight(props.at);
  const line = cameDown(it?.down == null || it.weighed === null ? null : { end: it.down, weight: it.weighed.heavy[it.down], held: it.weighed.held[it.down] });
  const tip = useTip({ title: name ?? "", line });
  return (
    <>
      {name !== undefined && <><span aria-hidden="true">·</span><span {...tip} data-region="beat-by">{name}</span></>}
      <span data-region="came-down" style={{ flexBasis: "100%", fontSize: props.phone ? 14 : 20, lineHeight: 1.2 }}>{line}</span>
    </>
  );
}

/** A run before this one: on which floor its piano stands, or that it went all the way up; the rest under the pointer, or to a finger held on it. `opens`: he kept it, and a press opens its page. */
function Ran({ run, phone, opens }: { readonly run: PastRun; readonly phone: boolean; readonly opens?: (() => void) | undefined }) {
  const said = pastRunWords(run), tip = useTip(said), floor = /\d+/.exec(run.where ?? "")?.[0];
  const names = { "aria-label": `${said.title}. ${said.line}`.trim(), "data-past-run": run.won ? "won" : "lost", className: "display" };
  const look: CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, minWidth: 44, minHeight: 0, height: phone ? 44 : 34, padding: 0, border: 0, background: "none", fontSize: phone ? 17 : 21, lineHeight: 1, color: run.won ? INK.rust : INK.lacquer };
  const drawn = <>{run.won ? <Glyph name="home" size={phone ? 20 : 24} /> : <img src={whole("map.grand") ?? undefined} alt="" draggable={false} style={{ height: phone ? 17 : 21 }} />}<span style={opens === undefined ? undefined : { textDecoration: "underline" }}>{floor}</span></>;
  return opens === undefined ? <span {...tip} {...names} role="img" style={look}>{drawn}</span> : <TipButton words={said} {...names} style={look} onClick={opens}>{drawn}</TipButton>;
}
/** The runs before this one, the newest first: how far up each came. They stood there as LAST RUNS and a cross, which said nothing until one pointed at the cross, and people pressed the words (12-24). */
export function Before({ phone, runs, opens }: { readonly phone: boolean; readonly runs: readonly PastRun[]; /** What opens the page of one he kept. */ readonly opens?: (run: PastRun) => (() => void) | undefined }) {
  return runs.length === 0 ? null : (
    <div role="group" aria-label="Your last runs, the newest first" data-region="last-runs" style={{ position: "absolute", left: phone ? 10 : 24, top: phone ? 8 : 20, padding: phone ? "0 10px" : "5px 16px", display: "flex", alignItems: "center", gap: phone ? 10 : 18, borderRadius: 6, background: INK.ivory }}>
      {/* Two new players took the floor of the run before for the one they had just won (12-28). */}
      <span style={{ fontSize: phone ? 14 : 17, color: INK.lacquer }}>{runs.length === 1 ? "Your last run" : "Your last runs"}</span>
      {runs.slice(0, phone ? 5 : 8).map((run, i) => <Ran key={`${run.at ?? ""}:${i}`} run={run} phone={phone} opens={opens?.(run)} />)}
    </div>
  );
}

/** Where it stays, or how far up it is. The one gold key goes up again. */
export function EndPage(props: Props) {
  const store = useStore(), kept = useSyncExternalStore(store.shelf.subscribe, store.shelf.runs, store.shelf.runs);
  const page = placeOf(props.model, "end"), phone = useForm() === "phone";
  const { obs } = props.model, left = useLastFight(obs?.chart.at)?.left;
  if (page === null || obs === null) return null;
  const difficulty = store.currentSession()?.runKept()?.difficulty ?? store.lastDifficulty, other = difficulty === "hard" ? "regular" : "hard";
  const send = sendOf(store);
  const floor = floorNow(obs);
  // `bg/lost` is the room of the man with his lunch: it is the last page where he alone was left, and where the page was loaded anew and nobody knows. With three others on the piano it looked as if only he had got it (12-28).
  const his = (left?.who ?? []).every((w) => isThing(w) || w.id === "sitter");
  const scene = page.won || !his ? <Ends model={props.model} size={props.box.size} left={page.won ? null : left!} /> : undefined;
  return (
    <Page
      {...props} bare corner={<KeepRun labels={{ keep: "Keep this run", open: phone ? "Look at it" : "Look at this run" }} style={{ height: 44, padding: phone ? "0 10px" : "0 16px", fontSize: phone ? 14 : 20 }} box={{ width: phone ? 220 : 380, textAlign: "center" }} />} at="ending" picture="bg/lost" {...(scene === undefined ? {} : { scene })} keys="end" title={page.won ? wonAt(obs.act) : ENDINGS.lost}
      says={<span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: phone ? "0 8px" : "2px 12px", fontSize: phone ? 17 : 28 }}>{page.won ? cleared(floor) : onFloor(floor)}{!page.won && <Beaten phone={phone} at={obs.chart.at} />}{!(phone && !page.won) && <EndLine style={{ flexBasis: "100%", fontSize: phone ? 14 : 20 }} />}</span>}
      items={[
        { id: "again", span: 2, first: true, says: <><span style={{ fontSize: phone ? 19 : 26 }}>{KEYS.again}</span><span>{difficulty}</span></>, button: (on, held) => <AgainButton key="again" label={KEYS.again} difficulty={difficulty} send={send} {...on}>{held}</AgainButton> },
        press({ control: `new-${other}`, tip: { title: DIFFICULTY_NAME[other], line: `Start a new run on ${DIFFICULTY_NAME[other]} now.` }, says: DIFFICULTY_NAME[other], go: () => send({ kind: "newRun", difficulty: other, variant: null, again: true }), moveOn: "new-run" }),
        press({ control: "to-title", tip: { title: "Title", line: "Back to the title." }, says: "Title", go: () => send({ kind: "title" }), moveOn: "title" }),
      ]}
    >
      {/* On a phone the corner has no ground of its own, and on the bright city nobody could read it. */}
      {phone && <div aria-hidden="true" style={{ position: "absolute", inset: "0 0 auto", height: 64, background: "linear-gradient(rgb(23 22 27 / 0.72), rgb(23 22 27 / 0.45) 60%, transparent)" }} />}
      <Before phone={phone} runs={store.past.last.filter((r) => r.at === null || r.at !== store.ended()?.end?.at)} opens={(run) => (kept.some((k) => k.runId === run.run) ? () => store.openKept(run.run!) : undefined)} />
    </Page>
  );
}

export const DeckDrawer = (props: Props) => <Pile cards={props.model.obs?.deck ?? []} zone="deck" />;
/** A pile of the fight, in no order. */
export const pileOf = (which: "draw" | "gone") => (props: Props) => {
  const f = props.model.view?.moment?.fight as Fight | undefined;
  return f === undefined ? null : <Pile cards={f.cards.filter((c) => f[which].includes(c.uid))} zone={which} />;
};
