// The city map (office-and-city.md §3): Harrow painted from over the lake, its five districts (a click looks into
// one), today's leads as pins at their cases' spots with the board's facts as symbols on a tag (a click turns up the
// lead's card with FOLLOW), the act's day-off buildings as their signs, the day strip and the day line; THE OFFICE goes
// back. A district that holds a lead today, or is under the pointer, is lit; the rest of Harrow is dusk.
//
// The same map lies over any other page of a run (MapOver.tsx): what it shows then comes with it (`over`), where he is
// stands on it, and it is only looked at: its cards have no FOLLOW, and nothing on it leads anywhere.
//
// The words build (BUILD-WORDS W8, 2026-12-09; first-run.new.md screen 19): the map draws its states. The first time a
// profile opens it, each district's name shows on it and each pin lifts once while the day strip's square for today
// glows; after that a name shows only under the pointer (or on focus). A pin ringed in red shows a relic among its pay; a
// lead's last day is a lit leaf and a curled corner on its tag; a red string joins two pins that lead to one case, or of which you can follow one.

import type { ActNo, AheadPerson, AheadView, BoardView, Content, JobView, LeadView, Observation } from "@yard/core";
import type { City, CityDistrict } from "@yard/content-noir";
import { DISTRICT_IDS, WALK_IN, centroid, inside, noirCity } from "@yard/content-noir";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { inputKind } from "../../shared/app/input.ts";
import type { Frame, Rect } from "../../shared/layout/screens.ts";
import { isPhone } from "../../shared/layout/screens.ts";
import { PHONE } from "../../shared/layout/phone.ts";
import { useTextFactor } from "../../shared/theme/text.ts";
import { useTapPad } from "../../shared/ui/TapPad.tsx";
import { isReal } from "../../shared/assets/resolve.ts";
import { Art } from "../../shared/ui/Art.tsx";
import { HisThings, useHis } from "../../shared/ui/His.tsx";
import { DAYS_PER_ACT } from "../../shared/ui/RunBar.tsx";
import { EnemyFace } from "../../shared/ui/Face.tsx";
import { Sym } from "../../shared/ui/Sym.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { undoPlace } from "../../shared/ui/Undo.tsx";
import type { DayNews } from "../account.ts";
import { dayLine, morning } from "../account.ts";
import { LeadCard, OpenDays, PushedOff, SOURED, daysOf, jobSays, useCardWords } from "../LeadCard.tsx";
import { dayWayOn, mustToday } from "./way-on.ts";
import { DayPlace } from "./WayPress.tsx";
import { Fact, PayCoin } from "../parts.tsx";
import { aheadSentence } from "../rule-ahead.ts";
import type { City as Looked, Where } from "../../shared/session/city.ts";
import { DayOffSign, DayOffThere, DaysOff } from "./dayoff.tsx";
import { Backdrop, Face, useEscape } from "./parts.tsx";
import type { Pin, Tag } from "./places.ts";
import { harrow } from "./city.ts";
import { busyDistricts, buildingsOf, coveredNames, onPicture, pinSpots, pinsOf, placeRect } from "./places.ts";
import { PieceMark } from "../../shared/ui/Piece.tsx";

const MAP_W = 3200;
const MAP_H = 2000;

/** How far the map is darkened under each act's lights (the lights layer is what the night lit, laid over the dusk map). */
const MAP_DARK: Readonly<Record<ActNo, number>> = { 1: 0.9, 2: 0.76, 3: 0.68, 4: 0.68 };

/** The painted city darkened under the act's lights, as the map and the walk home both show it. */
export function MapGround(props: { readonly act: ActNo }) {
  return (
    <>
      <Art assetKey={noirCity.map} act={props.act} fit="fill" style={{ filter: `brightness(${MAP_DARK[props.act]})` }} />
      <span style={{ position: "absolute", inset: 0 }}>
        <Art assetKey={noirCity.acts[props.act].lights} act={props.act} fit="fill" />
      </span>
    </>
  );
}

/** The id the profile keeps (`ClientProfile.taught`) once it has opened the map: its first visit names the districts. */
export const MAP_FIRST = "map-first";

/** The map's picture in the design box: the whole painting, or on a wide window the painting from edge to edge (`placeRect`). */
export const mapRect = (frame: Frame): Rect => placeRect(frame, MAP_W, MAP_H);

/** The hot tip's elite beside its days (rule 187): open today only, the lead card's own words (LeadCard.tsx). */
export function TipMark(props: { readonly size: number }) {
  return <Fact sym="tip" tone="spot" size={props.size} focusable={false} tip={{ title: "Hot tip, today only", line: "Follow it today, or it is gone for the rest of the act." }} data={{ "hot-tip": "true" }} />;
}

/** The symbol a case asks for most (rule 113), on a lead's pin and on whoever the act holds in store: one looks here for the card he takes. */
const CaseHint = (props: { readonly sym: LeadView["hints"][number]; readonly tone?: "paper" }) => <Fact sym={props.sym} size={14} tone={props.tone ?? "ink"} focusable={false} tip={{ title: `Hint: ${props.sym}`, line: "The symbol its case asks for most." }} />;

/** The kind of lead under its pin's marks, and what that changes under the pointer. */
function PinJob(props: { readonly lead: LeadView; readonly job: JobView }) {
  const { game } = useStore();
  const { name, id } = props.job;
  const tip = useTip({ page: "t:lead", title: name, line: jobSays(game, props.lead, props.job) }, { focusable: false });
  return (
    <span {...tip} className="pin-job" data-pin-job={id}>
      {name}
    </span>
  );
}

/** The pin's small tag: the hint, its last day, the hot tip, the pay, what going cold does (§3.3), as symbols, each with its words under the pointer. */
function PinTag(props: { readonly lead: LeadView; /** Which of its two routes this pin is, where it has two. */ readonly route: Pin["route"]; readonly day: number; readonly act: number; readonly who: string | null }) {
  const l = props.lead;
  const pay = l.routePays?.[props.route ?? 0]?.[0] ?? l.pays[0];
  // A walk-in is a case like any other and says nothing, here as on its card.
  const job = l.job === undefined || l.job.id === WALK_IN ? null : l.job;
  return (
    <span className="pin-tag" data-pin-tag={l.lead}>
      <span className="pin-marks">
        {l.routes.length === 0 && l.hints[0] !== undefined && <CaseHint sym={l.hints[0]} />}
        <OpenDays lead={l} day={props.day} focusable={false} />
        {l.tip === true && <TipMark size={14} />}
        {l.pushedOutNext && <PushedOff size={14} focusable={false} />}
        {pay !== undefined && <PayCoin pay={pay} size={14} focusable={false} />}
        {pay?.card === true && <Fact sym="pickOne" size={14} focusable={false} tip={{ title: "A card", line: "Pick a card when the case closes." }} />}
        {pay?.relic === true && <Fact sym="relic" size={14} focusable={false} tip={{ title: "A relic", line: "" }} />}
        {/* The piece its case would give today (rule 190; Her Mark 4c, K4): gone the day the kit would not take it. */}
        {l.find !== undefined && <PieceMark piece={l.find} size={16} act={props.act} focusable={false} data={{ "pin-find": l.find.kind }} />}
        {l.goesCold.cold === "sours" && <Fact sym="sour" tone="spot" size={14} focusable={false} tip={{ title: "Goes sour", line: daysOf(l, props.day).after }} />}
        {l.goesCold.cold === "consequence" && <Fact sym="consequence" size={14} focusable={false} tip={{ title: "If it goes cold", line: l.goesCold.says }} />}
      </span>
      {job !== null ? <PinJob lead={l} job={job} /> : props.who !== null && <span className="pin-job" data-pin-who="true">{props.who}</span>}
    </span>
  );
}

/**
 * One pin: the face its card's corner shows (who brought the lead, or what did) where it is painted, else the case's place, in a brass ring;
 * its card's speech on hover; a click turns up its card. One lead has one face on the pin, the card and a close's pin
 * (the words build's lookers, 2026-12-09: the Fire Bell's pin was Lottie and its card the landlady).
 */
function PinButton(props: { readonly pin: Pin; readonly at: { readonly x: number; readonly y: number }; readonly day: number; readonly act: number; /** Why it cannot be followed today, or null. */ readonly shut: string | null; /** It is the day's one way on. */ readonly way: boolean; /** Whom it leads to, where his face stood over the act's days till this lead came. */ readonly who: string | null; /** Which of the pins from the west it is, from 0. */ readonly nth: number; readonly arrived: boolean; readonly lift: number | null; readonly onOpen: () => void }) {
  const p = props.pin;
  const l = p.lead;
  const words = useCardWords(l.lead);
  const tip = useTip({ title: l.title, ...(props.shut === null ? { line: words.says.join(" "), story: true } : { line: props.shut }), page: l.redPencil ? "t:elite" : "t:lead" });
  const face = words.corner !== null && isReal(words.corner) ? words.corner : null;
  return (
    <button
      type="button"
      {...tip}
      className="pin"
      data-pin={l.lead}
      data-route={p.route ?? undefined}
      data-elite={l.redPencil ? "true" : undefined}
      data-soured={l.soured ? "true" : undefined}
      data-dim={props.shut === null ? undefined : "true"}
      data-way={props.way ? "true" : undefined}
      data-loose={l.pushedOutNext ? "true" : undefined}
      data-arrived={props.arrived ? "true" : undefined}
      data-last-day={daysOf(l, props.day).left <= 1 ? "true" : undefined}
      data-lift={props.lift === null ? undefined : "true"}
      aria-label={`Lead: ${l.title}`}
      style={{ left: props.at.x, top: props.at.y, ["--nth" as string]: props.nth, ...(props.lift === null ? {} : ({ "--lift-i": props.lift } as React.CSSProperties)) }}
      onClick={props.onOpen}
    >
      {face !== null ? (
        <Face art={face} act={props.act} />
      ) : (
        <span className="face">
          <CaseCrop caseId={p.caseId} act={props.act} />
        </span>
      )}
      {l.redPencil && (
        <svg className="pencil-ring" viewBox="0 0 68 68" aria-hidden="true" data-pencil="true">
          <path d="M14 10 C 40 -2, 66 12, 62 36 C 58 62, 18 66, 8 44 C 2 28, 10 14, 30 6" fill="none" stroke="var(--mark)" strokeWidth={4} strokeLinecap="round" />
        </svg>
      )}
      {l.soured && (
        <span className="sours">
          <Fact sym="sour" tone="spot" size={16} focusable={false} tip={{ title: "Soured", line: SOURED }} />
        </span>
      )}
      <PinTag lead={l} route={p.route} day={props.day} act={props.act} who={props.who} />
    </button>
  );
}

/**
 * One line of the morning's news on the map: a lead gone off the board struck through, a soured one (still on the board,
 * harder) marked with its wilted plant and not struck (hub look, defect 13); what happened in its tooltip.
 */
function News(props: { readonly news: DayNews }) {
  const n = props.news;
  const tip = useTip({ title: n.title, line: `It ${n.line}`, page: n.why === "sour" ? "t:sours" : "t:goes-cold" });
  return (
    <span {...tip} data-news={n.why} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      {n.why === "sour" ? (
        <>
          <Fact sym="sour" tone="spot" size={16} focusable={false} tip={{ title: n.title, line: `It ${n.line}` }} />
          {n.title}
        </>
      ) : (
        <s>{n.title}</s>
      )}
    </span>
  );
}

/** A case's place as a pin's face when its lead has no contact. */
export function CaseCrop(props: { readonly caseId: string; readonly act: number }) {
  const store = useStore();
  const plate = store.game.content.cases[props.caseId as keyof typeof store.game.content.cases]?.place.plate ?? `bg/act/${props.act}`;
  return <Art assetKey={plate} act={props.act} fit="cover" />;
}

/** The act's day strip at small size (§3.3): twelve cells, the days past struck, today lit, the boss's day marked. */
export function DayStrip(props: { readonly day: number; /** The days off he can still take in the act. */ readonly off: number; readonly style: React.CSSProperties; readonly glow?: boolean; readonly ahead?: AheadView }) {
  // The days a fight the rules fix takes for itself, ringed as on a wall calendar; the boss's, under his face, is red.
  const due = (props.ahead?.days ?? []).filter((d) => d.kind !== "boss");
  // Regression (a first player by thumb, 2026-12-25): the rings read as hard days, and a week was planned round a day off on one.
  const sooner = due.filter((d) => d.day > props.day && d.kind !== "late").length;
  const ringed = due.map((d) => (d.day <= props.day ? `today is “${d.name}”` : `day ${d.day} is “${d.name}”${d.kind === "late" || sooner > 1 ? "" : ", unless you follow it sooner"}`));
  const { game } = useStore(), { obs } = useSnap();
  const rules = due.map((d) => aheadSentence(game.content, d.case, obs?.run.difficulty)).join("");
  const says = ringed.length === 0 ? "" : ` No day off on a ringed day: ${ringed.join(sooner > 1 ? " and " : ", and ")}${sooner > 1 ? ", unless you follow them sooner" : ""}.${rules}`;
  const tip = useTip({ page: "t:day", title: `Day ${props.day} of ${DAYS_PER_ACT}`, line: `One lead or one day off a day. ${props.off === 0 ? "No days" : props.off === 1 ? "1 day" : `${props.off} days`} off left.${says}` });
  // On a phone the strip is pressed as a tap tall (verify r1); it is placed absolutely, so the pad needs no style.
  const pad = useTapPad(true);
  return (
    <div {...tip} className="day-strip" data-region="day-strip" data-days-off={props.off} role="img" aria-label={`Day ${props.day} of ${DAYS_PER_ACT}`} style={props.style}>
      {Array.from({ length: DAYS_PER_ACT }, (_, i) => (
        <span key={i} data-past={i + 1 < props.day ? "true" : undefined} data-today={i + 1 === props.day ? "true" : undefined} data-glow={props.glow === true && i + 1 === props.day ? "true" : undefined} data-boss={i + 1 === DAYS_PER_ACT ? "true" : undefined} data-due={due.some((d) => d.day === i + 1) ? "true" : undefined}>
          {i + 1}
        </span>
      ))}
      {pad.node}
    </div>
  );
}

/**
 * The two the act is about, over their days on the strip from its first morning: who comes on day 4 and who waits on day
 * 12 (core observe.ts `AheadView.people`), a face and its name each; the case's name is in the tip, since "The Eleventh Day of
 * the Dance" over a row of days was read as one of them. A run is dealt them, so two runs of an act differ here
 * first. Each goes once it stands on the map itself: the midpoint's lead as a pin, with his name on its tag, the boss on
 * his day (DayPlace). Regression (a stranger, 2026-12-24): the pin has the face of whoever brought the lead, so Major
 * Farrell's plate was gone one morning and nothing said where to.
 */
function AheadFaces(props: { readonly ahead: AheadView | undefined; readonly act: number; readonly stripW: number; /** How far the strip's end is from the screen's. */ readonly from: number; readonly phone: boolean }) {
  if (props.ahead === undefined) return null;
  const { boss, midpoint } = props.ahead.people;
  const day = props.ahead.day;
  return (
    <>
      {midpoint !== null && midpoint.day > day && <AheadFace p={midpoint} act={props.act} what="midpoint" stripW={props.stripW} from={props.from} phone={props.phone} />}
      {boss.day > day && <AheadFace p={boss} beside={midpoint !== null && midpoint.day > day ? midpoint : undefined} act={props.act} what="boss" stripW={props.stripW} from={props.from} phone={props.phone} />}
    </>
  );
}

function AheadFace(props: { readonly p: AheadPerson; /** Whose face stands at its left on the strip: its name keeps clear of it. */ readonly beside?: AheadPerson | undefined; readonly act: number; readonly what: "midpoint" | "boss"; readonly stripW: number; readonly from: number; readonly phone: boolean }) {
  const { p, phone } = props;
  const boss = props.what === "boss";
  const name = p.who?.name ?? p.title;
  const tip = useTip({ title: p.title, page: p.who === null ? (boss ? "t:boss" : "t:midpoint") : `e:${p.who.enemy}`, line: boss ? `${name}, on day ${p.day}. The last case of the act.` : `${name}. From day ${p.day} you can follow this lead.` });
  const sizeOf = (b: boolean) => (phone ? 34 : b ? 62 : 48);
  const size = sizeOf(boss);
  // The strip's cells share its width; a face stands over the middle of its day's, the last one flush with the strip's end.
  const cell = props.stripW / DAYS_PER_ACT;
  const rightOf = (d: number, s: number) => props.stripW - cell * (d - 0.5) - s / 2;
  const right = props.from + (boss ? 0 : rightOf(p.day, size));
  const room = props.beside === undefined ? undefined : rightOf(props.beside.day, sizeOf(false)) - size - 16;
  return (
    <div {...tip} className="ahead-face" data-ahead={props.what} data-ahead-case={p.case} role="img" aria-label={`Day ${p.day}: ${p.title}, ${name}${p.hint === null ? "" : `. Hint: ${p.hint}`}`} style={{ right, bottom: phone ? 56 : 60 }}>
      <span className="ahead-name" style={{ maxWidth: room }}>
        <span>{name}</span>
        {p.hint !== null && <CaseHint sym={p.hint} tone="paper" />}
      </span>
      {p.who === null ? <Sym name="folder" size={size * 0.7} /> : <EnemyFace enemy={p.who.enemy} act={props.act} size={size} ring={boss ? "var(--mark)" : "var(--paper)"} />}
    </div>
  );
}

/**
 * Harrow's light and weather over the painted map, all in the picture's own pixels: dusk everywhere but the lit
 * districts, the act's rain and fog, and the districts' shapes the pointer finds. A district's outline is a few straight
 * lines over a painted shore, so its edge fades: drawn hard, slivers of the next district showed along every border.
 */
function MapLight(props: { readonly pic: Rect; readonly town: City; readonly lit: ReadonlySet<CityDistrict>; readonly rain: ReadonlySet<CityDistrict>; readonly fog: readonly CityDistrict[]; readonly busy: ReadonlySet<CityDistrict>; readonly onPoint: (d: CityDistrict, on: boolean) => void; readonly onOpen: ((d: CityDistrict) => void) | null }) {
  const { w, h } = props.pic;
  const shape = (d: CityDistrict) => props.town.districts[d].poly.map(([x, y]) => `${x * w},${y * h}`).join(" ");
  const whole = { x: 0, y: 0, width: w, height: h } as const;
  const only = (id: string, of: Iterable<CityDistrict>, ground: string, fill: string) => (
    <mask id={id} maskUnits="userSpaceOnUse" {...whole}>
      <rect {...whole} fill={ground} />
      <g filter="url(#map-fade)">
        {[...of].map((d) => (
          <polygon key={d} points={shape(d)} fill={fill} />
        ))}
      </g>
    </mask>
  );
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <defs>
        <filter id="map-fade" filterUnits="userSpaceOnUse" x={-w * 0.1} y={-h * 0.1} width={w * 1.2} height={h * 1.2}>
          <feGaussianBlur stdDeviation={w * 0.011} />
        </filter>
        {only("map-unlit", props.lit, "white", "black")}
        {only("map-rain", props.rain, "black", "white")}
        {only("map-fog", props.fog, "black", "white")}
        <pattern id="rain-streaks" width={34} height={46} patternUnits="userSpaceOnUse" patternTransform="rotate(14)">
          <path className="rain-streak" d="M4 2v15M15 24v13M26 8v11" />
        </pattern>
      </defs>
      <rect className="map-dusk" {...whole} mask="url(#map-unlit)" />
      {props.fog.length > 0 && <rect className="map-fog" {...whole} mask="url(#map-fog)" />}
      {props.rain.size > 0 && <rect {...whole} fill="url(#rain-streaks)" mask="url(#map-rain)" />}
      {DISTRICT_IDS.map((d) => (
        <polygon key={d} className="map-district" points={shape(d)} data-district={d} data-busy={props.busy.has(d) ? "true" : undefined} data-rain={props.rain.has(d) ? "true" : undefined} onPointerEnter={() => props.onPoint(d, true)} onPointerLeave={() => props.onPoint(d, false)} {...(props.onOpen === null ? {} : { onClick: () => props.onOpen?.(d) })} />
      ))}
    </svg>
  );
}

/** Where he is, on a map that lies over a page: his face in a ring, and the place's name under the pointer. */
function HeIsHere(props: { readonly at: { readonly x: number; readonly y: number }; readonly place: string; readonly act: ActNo }) {
  const tip = useTip({ page: null, title: "You are here", line: props.place });
  return (
    <span {...tip} className="here" data-here={props.place} role="img" aria-label={`You are here: ${props.place}`} style={{ left: props.at.x, top: props.at.y }}>
      <Face art="bust/augie" act={props.act} />
    </span>
  );
}

/** `over`: what is on it where it lies over another page, to be looked at; without, the board he is at. */
export function CityMap(props: { readonly frame: Frame; readonly over?: Looked }) {
  const { over } = props;
  const store = useStore();
  const snap = useSnap();
  const [openLead, setOpenLead] = useState<{ readonly lead: string; readonly x: number; readonly y: number } | null>(null);
  // The profile's first map, read once as it opens so the names stay up for the whole visit (BUILD-WORDS W8).
  const [first] = useState(() => over === undefined && !snap.profile.taught.includes(MAP_FIRST));
  const [pointed, setPointed] = useState<CityDistrict | null>(null);
  useEffect(() => {
    if (first) store.markTaught(MAP_FIRST);
  }, [first, store]);
  const reading = openLead?.lead ?? (snap.hub.at === "map" ? (snap.hub.lead ?? null) : null);
  useEffect(() => {
    if (over === undefined) store.readLead(reading);
  }, [reading, store, over === undefined]);
  // The pins' tags and the faces of the days ahead are as wide as their words: measured as they are drawn, before anybody
  // sees them, and the pins part by that; so is how far down what he keeps reaches under his leaf. Regressions: a face with
  // its case's name lay on the pay of a pin at the map's foot (a player's log, 2026-12-22); three relics take two rows in a
  // window 1024 wide, and the second lay over a pin, which a press could not reach (2026-12-24; loops/page-run.ts asks it of every page).
  const map = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<{ readonly tags: readonly Tag[]; readonly faces: readonly { readonly x: number; readonly y: number; readonly w: number; readonly h: number }[]; readonly kept: number }>({ tags: [], faces: [], kept: 0 });
  useLayoutEffect(() => {
    if (map.current === null) return;
    const all = (sel: string) => [...map.current!.querySelectorAll<HTMLElement>(sel)];
    const under = map.current.querySelector<HTMLElement>(".his-under");
    const kept = Math.max(0, ...[...(under?.children ?? [])].map((e) => under!.offsetTop + (e as HTMLElement).offsetTop + (e as HTMLElement).offsetHeight));
    const now = { kept, tags: all("[data-pin-tag]").map((e) => ({ w: e.offsetWidth, h: e.offsetHeight, loose: e.closest("[data-loose]") !== null })), faces: all("[data-ahead]").map((e) => ({ x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight })) };
    if (JSON.stringify(now) !== JSON.stringify(drawn)) setDrawn(now);
  });
  const his = useHis();
  const obs = over?.obs ?? snap.shown;
  if (obs === null || obs.screen.view !== "board") return null;
  const board: BoardView = obs.screen;
  const act = obs.run.act as ActNo;
  const content = store.game.content;
  const pic = mapRect(props.frame);
  const town = harrow();
  const pins = pinsOf(board, content, town);
  const came = board.ahead?.people.midpoint;
  const city = noirCity.acts[act];
  const office = town.buildings.office;
  // A day with one way on has nothing to choose, and the map says so: the way on stands at its own place, lit, and what
  // cannot be done today (the days off, the other leads' facts, the news of what went cold) is not on it.
  const way = over === undefined ? dayWayOn(obs, content, snap.dayCase) : null;
  const own = way?.to === "own" && way.case !== null ? town.where[way.case] : undefined;
  const busy = new Set([...busyDistricts(pins), ...(own === undefined ? [] : [own.district])]);
  const arrived = over === undefined ? morning(snap.lastEvents).arrived : NONE;
  const must = board.mustFollow?.lead ?? null;
  const shut = mustToday(board);
  const here = over === undefined ? null : placeOf(over.where, act, content, town);
  const hereAt = here === null ? null : onPicture(pic, here.spot);
  // The buildings' signs and the districts' names stay put; the pins and their tags part round them (§3.3).
  const fixed = [
    ...buildingsOf(act).filter((b) => b.id !== "office" && over?.where.at !== "fence").map((b) => onPicture(pic, centroid(town.buildings[b.id].poly))),
    ...(over === undefined ? [onPicture(pic, centroid(town.buildings.office.poly))] : []),
  ].map((m) => ({ x: m.x - 70, y: m.y - 18, w: 140, h: 36 }));
  // On a phone his tabs hang over the picture's top: a district's name keeps under them.
  const phone = isPhone(props.frame);
  const ring = phone ? 50 : 72;
  if (hereAt !== null) fixed.push({ x: hereAt.x - ring / 2, y: hereAt.y - ring / 2, w: ring, h: ring });
  const nameSpot = (d: CityDistrict) => {
    const m = onPicture(pic, labelSpot(town, d));
    if (over !== undefined) return m;
    if (phone) return { x: m.x, y: m.x - 60 < his.column + 130 && m.y + 16 > his.block.y - 8 ? his.block.y - 26 : Math.max(m.y, PHONE.tap * 1.5 + 4) };
    // His block lies on the foot of the Narrows: its name stands above the block.
    return m.x - 60 < his.column && m.y + 20 > his.block.y ? { x: Math.max(m.x, 70), y: his.block.y - 24 } : m;
  };
  // After the first map, and over another page, a name shows only under the pointer.
  const names = !first ? [] : DISTRICT_IDS.map((d) => nameSpot(d)).map((m) => ({ x: m.x - 60, y: m.y - 16, w: 120, h: 32 }));
  const news = way === null && over === undefined ? dayLine(snap.journal, obs.run, content) : [];
  // The day line stands at the top left; the pins part round it as round a sign (hub look, defect 13: "Gone sour" covered the midpoint's pin).
  const newsBox = news.length === 0 ? [] : [{ x: his.column, y: 12, w: 24 + news.reduce((n, x) => n + 12 * x.title.length + 40, 0), h: 32 }];
  // So does the day strip at the bottom right, with the days off at its left hand and the boss's face over its end: on a
  // phone the picture runs under them.
  // His leaf, what he keeps under it, his block and THE OFFICE beside it, and his tabs.
  const { w: screenW, h: screenH } = props.frame.size;
  const things = over !== undefined ? [] : [{ x: 0, y: 0, w: his.column, h: Math.max(his.leaf.h + 76 * his.k, drawn.kept + 8) }, { x: 0, y: his.block.y - 8, w: his.column + 130, h: screenH - his.block.y + 8 }, { x: screenW - his.tabs, y: 0, w: his.tabs, h: his.head + 8 }];
  const stripW = Math.min(360, screenW * 0.3);
  // The days off left stand beside it on any day with something to choose.
  const offs = way === null && board.noDaysOff !== true;
  const daysW = 12 + stripW + (offs ? 88 : 0);
  // They end where UNDO's place begins; a map looked at over a page has none.
  const daysRight = over === undefined ? screenW - undoPlace(props.frame).x + 12 : 16;
  const daysTo = screenW - daysRight;
  const days = [{ x: daysTo - daysW, y: screenH - 58, w: daysW + daysRight, h: 58 }, { x: daysTo - 134, y: screenH - 100, w: 150, h: 42 }];
  const at = pinSpots(
    pins.map((p) => onPicture(pic, p.spot)),
    [...fixed, ...newsBox, ...days, ...things, ...drawn.faces],
    // Kept 12 px in from the picture's sides, and on the screen where the picture runs past its foot.
    { x: pic.x + 12, y: Math.max(pic.y, 8), w: pic.w - 24, h: Math.min(pic.y + pic.h, props.frame.size.h) - Math.max(pic.y, 8) - 4 },
    drawn.tags,
    names,
  );
  const covered = coveredNames(names, at, drawn.tags);
  const rainOn = new Set<CityDistrict>([...city.rain.districts, ...pins.filter((p) => city.rain.whileLead.includes(p.lead.lead)).map((p) => p.district)]);
  // A split lead's two routes, tied by a red string (§3.3); two leads to one case, too, and an act's two openings.
  const strings: { x1: number; y1: number; x2: number; y2: number }[] = [];
  pins.forEach((p, i) => {
    const j = pins.findIndex((q, k) => k > i && q.lead.lead === p.lead.lead);
    if (j > i) strings.push({ x1: at[i]!.x, y1: at[i]!.y, x2: at[j]!.x, y2: at[j]!.y });
    pins.forEach((q, k) => {
      if (k > i && q.lead.lead !== p.lead.lead && (q.caseId === p.caseId || q.lead.joined === p.lead.title)) strings.push({ x1: at[i]!.x, y1: at[i]!.y, x2: at[k]!.x, y2: at[k]!.y });
    });
  });
  // An arrival pressed in the office comes here with its lead: its card turns up at its pin.
  const asked = snap.hub.at === "map" ? (snap.hub.lead ?? null) : null;
  const askedAt = asked === null ? -1 : pins.findIndex((p) => p.lead.lead === asked);
  const shownLead = openLead ?? (askedAt < 0 ? null : { lead: asked!, x: at[askedAt]!.x, y: at[askedAt]!.y });
  const open = shownLead === null ? null : (board.leads.find((l) => l.lead === shownLead.lead) ?? null);
  return (
    <div ref={map} data-region={over === undefined ? "map" : "map-over"} data-hub={over === undefined ? "map" : undefined} data-act={act} className="hub">
      {pic.h < props.frame.size.h && <Backdrop assetKey={noirCity.map} act={act} />}
      <div className="hub-pic" data-region="map-picture" style={{ left: pic.x, top: pic.y, width: pic.w, height: pic.h }}>
        <MapGround act={act} />
        <MapLight
          pic={pic}
          town={town}
          lit={pointed === null ? busy : new Set([...busy, pointed])}
          rain={rainOn}
          fog={city.fog}
          busy={busy}
          onPoint={(d, on) => setPointed((was) => (on ? d : was === d ? null : was))}
          // The ground takes a mouse, over which its district is lit and named. Regression (somebody new by thumb,
          // 2026-12-25): a tap beside everything opened a page of the same leads.
          onOpen={over === undefined ? (d) => void (inputKind() !== "touch" && store.goHub({ at: "district", district: d })) : null}
        />
      </div>
      {DISTRICT_IDS.map((d, i) => {
        const c = town.districts[d];
        // A name sits at its district's middle, nudged off a pin under it; one a pin still lies on waits till it is pointed at.
        const mid = nameSpot(d);
        const named = first && !covered[i];
        return (
          <button key={d} type="button" className="d-name" data-district-name={d} data-dusk={busy.has(d) ? undefined : "true"} data-quiet={named ? undefined : "true"} data-shown={named || pointed === d ? "true" : undefined} style={{ left: mid.x, top: mid.y }} {...(over === undefined ? { onClick: () => store.goHub({ at: "district", district: d }) } : { tabIndex: -1 })}>
            {c.name}
          </button>
        );
      })}
      {strings.map((s, i) => (
        <svg key={i} className="red-string" data-red-string="true" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible" }}>
          <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="var(--mark)" strokeWidth={3} strokeDasharray="1 0" />
        </svg>
      ))}
      {buildingsOf(act)
        .filter((b) => b.id !== "office" || b.offs.length > 0)
        .map((b) => {
          const bd = town.buildings[b.id];
          const mid = onPicture(pic, centroid(bd.poly));
          return (
            <div key={b.id} className="building" data-building={b.id} style={{ left: mid.x, top: mid.y }}>
              {/* Where he stands at the shop's counter, his face has its place. */}
              {b.id === "office" || way !== null || over?.where.at === "fence" ? null : b.offs.map((o) => (over === undefined ? <DayOffSign key={o} off={o} /> : <DayOffThere key={o} off={o} obs={obs} />))}
            </div>
          );
        })}
      {pins.map((p, i) => (
        <PinButton
          key={`${p.lead.lead}:${p.route ?? 0}`}
          pin={p}
          who={came !== undefined && came !== null && came.day <= board.ahead!.day && came.case === p.caseId ? (came.who?.name ?? null) : null}
          at={at[i]!}
          nth={at.filter((o) => o.x < at[i]!.x).length}
          day={obs.run.day}
          act={act}
          shut={over?.spent === true && lastToday(p.lead, obs.run.day) ? "Today was its last day." : must === p.lead.lead ? null : shut}
          way={way?.to === "case" && way.lead === p.lead.lead}
          arrived={arrived.has(p.lead.lead)}
          lift={first ? i : null}
          onOpen={() => setOpenLead({ lead: p.lead.lead, x: at[i]!.x, y: at[i]!.y })}
        />
      ))}
      {here !== null && hereAt !== null && <HeIsHere at={hereAt} place={here.name} act={act} />}
      {way?.to === "walk" && <DayPlace way={way} act={act} at={onPicture(pic, centroid(office.poly))} size={phone ? 44 : 60} />}
      {way?.to === "own" && <DayPlace way={way} act={act} at={onPicture(pic, own?.spot ?? centroid(office.poly))} size={phone ? 60 : 104} />}
      {open !== null && shownLead !== null && (
        <LeadPop
          lead={open}
          obs={obs}
          x={shownLead.x}
          y={shownLead.y}
          w={LEAD_CARD.w}
          h={LEAD_CARD.h}
          frame={props.frame}
          must={must === open.lead}
          follow={over === undefined}
          onClose={() => {
            setOpenLead(null);
            if (asked !== null) store.goHub({ at: "map" });
          }}
        />
      )}
      {over === undefined && <HisThings />}
      {news.length > 0 && (
        <div className="day-line-map" data-region="day-line" style={{ left: "var(--his-column)", top: 12 }}>
          {news.map((n, i) => (
            <News key={i} news={n} />
          ))}
        </div>
      )}
      <DayStrip day={obs.run.day} off={board.offDutyUsable} glow={first} {...(board.ahead === undefined ? {} : { ahead: board.ahead })} style={{ right: daysRight, bottom: 16, width: stripW }} />
      <AheadFaces ahead={board.ahead} act={act} stripW={stripW} from={daysRight} phone={phone} />
      {offs && (
        <div data-region="off-duty" className="day-line-map days-off" style={{ right: daysRight + 12 + stripW, bottom: 18 }}>
          <DaysOff board={board} size={phone ? 22 : 26} ground="dark" />
        </div>
      )}
      {over === undefined && (
        <button type="button" className="back" data-control="back-office" data-move-on="back" style={{ left: "var(--his-column)", bottom: 16 }} onClick={() => store.goHub({ at: "office" })}>
          THE OFFICE
        </button>
      )}
    </div>
  );
}

const NONE: ReadonlySet<string> = new Set();

/** Whether a day already spent was the last this lead had: one that sours or never goes cold is there tomorrow too. */
const lastToday = (l: LeadView, day: number): boolean => l.lastDay <= day && l.goesCold.cold !== "sours" && l.goesCold.cold !== "never";

/** The spot he is at and what stands there. */
function placeOf(w: Where, act: ActNo, content: Content, town: City): { readonly spot: readonly [number, number]; readonly name: string } {
  const at = w.at === "case" ? town.where[w.case] : undefined;
  if (w.at === "case" && at !== undefined) return { spot: at.spot, name: content.cases[w.case]?.name ?? "" };
  const b = town.buildings[w.at === "fence" ? noirCity.acts[act].fence : "office"];
  return { spot: centroid(b.poly), name: b.name };
}

/** Where a district's name sits on the map: its middle, or for the Flats and the Hill a clear spot off their pins. */
function labelSpot(town: City, d: CityDistrict): readonly [number, number] {
  const spots: Readonly<Record<CityDistrict, readonly [number, number]>> = { flats: [0.27, 0.17], narrows: [0.13, 0.82], lantern_row: [0.5, 0.2], cut: [0.63, 0.47], crown_hill: [0.7, 0.1] };
  const s = spots[d];
  return inside(s, town.districts[d].poly) ? s : centroid(town.districts[d].poly);
}

/**
 * A lead's card turned up by itself: room for its picture with its bringer's face, the title and their speech, which a
 * lead-in lengthens (BUILD-WORDS W5); at 250 x 410 the picture shrank to a strip under a four-line speech.
 */
export const LEAD_CARD = { w: 264, h: 456 } as const;

/** The run bar's height, which the card stands under. */
const POP_TOP = 44;

/**
 * Where a lead's card stands beside its place on the page (`x`, `y`), clear of UNDO: raised over it, and where the window
 * has no room for that on its other side. On a phone it stands between the run bar and the foot, its words scrolling
 * inside it (run/style.ts), so its FOLLOW is on the screen (unit hermark-phone: a 456 tall card on a 390 window ran its
 * FOLLOW off the foot). Regression (a stranger, 2026-12-24): UNDO lay over FOLLOW and what the job pays.
 */
function leadPopAt(frame: Frame, by: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }): Rect {
  const { w: W, h: H } = frame.size;
  const { w } = by;
  const h = isPhone(frame) ? Math.min(by.h, H - 52) : by.h;
  const [right, left] = [by.x + 40, Math.max(8, by.x - 40 - w)];
  const y = Math.max(POP_TOP, Math.min(H - h - 8, by.y - h / 2));
  const undo = undoPlace(frame);
  const meets = (x: number, y: number): boolean => x < undo.x + undo.w + 8 && x + w > undo.x - 8 && y < undo.y + undo.h + 8 && y + h > undo.y - 8;
  const x = right + w > W - 8 ? left : right;
  if (!meets(x, y)) return { x, y, w, h };
  const over = undo.y - 8 - h;
  if (over >= POP_TOP) return { x, y: over, w, h };
  return { x: meets(left, y) ? Math.max(8, undo.x - 8 - w) : left, y, w, h };
}

/** A lead's card turned up beside its pin (§3.3) or what brought it, kept on screen. */
export function LeadPop(props: { readonly lead: LeadView; readonly obs: Observation; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly frame: Frame; readonly must: boolean; /** Whether it can be followed from here. */ readonly follow?: boolean; readonly onClose: () => void }) {
  const store = useStore();
  // The card grows with his words, as far as the page has room.
  const more = useTextFactor();
  const at = leadPopAt(props.frame, { ...props, w: props.w * more, h: Math.min(props.h * more, Math.max(props.h, props.frame.size.h - POP_TOP - 8)) });
  // Esc puts the card back, and the map stays. Regression (2026-12-24, somebody who opened the map over every page): it shut the map.
  useEscape(true, props.onClose, props.follow === false ? "map" : null);
  return (
    <>
      {/* A click anywhere off the card puts it back (§3.3). */}
      <button type="button" className="pop-shade" data-control="close-lead" aria-label="Put the lead back" onClick={props.onClose} />
      <div className="lead-pop" data-region="lead-pop" data-lead-pop={props.lead.lead} style={{ left: at.x, top: at.y, width: at.w, height: at.h }}>
        <LeadCard lead={props.lead} obs={props.obs} content={store.game.content} must={props.must} follow={props.follow !== false} shut={props.must || props.obs.screen.view !== "board" ? null : mustToday(props.obs.screen)} arrived={false} lifting={false} onFollow={() => undefined} style={{ position: "absolute", left: 0, top: 0, width: at.w, height: at.h }} />
      </div>
    </>
  );
}
