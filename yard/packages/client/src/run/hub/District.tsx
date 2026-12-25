// A district (office-and-city.md §3.4): "Oh you go down to the docks, and then it'll show you what is happening
// there." Its own plate full width, its name and tag (and the owner's word for it), and on its floor a station for
// each lead whose case stands there, a doorway onto the case's place with the lead's contact beside it and a tag of
// the hook and the facts; a click turns up the lead's card with FOLLOW. The act's day-off buildings in it stand as
// stations too. A district closed this act shows its plate dimmed and its teaser.

import type { ActNo } from "@yard/core";
import type { BuildingId, CityDistrict } from "@yard/content-noir";
import { leadHooks, noirCity } from "@yard/content-noir";
import type { ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import type { Frame } from "../../shared/layout/screens.ts";
import { WIDE, isPhone } from "../../shared/layout/screens.ts";
import { Art } from "../../shared/ui/Art.tsx";
import { useTextFactor } from "../../shared/theme/text.ts";
import { HisThings, useHis } from "../../shared/ui/His.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { morning } from "../account.ts";
import { CasePicture, OpenDays, SOURED } from "../LeadCard.tsx";
import { Fact, PayCoin } from "../parts.tsx";
import { LeadPop, TipMark } from "./CityMap.tsx";
import { DayOffSign } from "./dayoff.tsx";
import { figureOf } from "./parts.tsx";
import { dayWayOn } from "./way-on.ts";
import { WayPress } from "./WayPress.tsx";
import type { Pin } from "./places.ts";
import { harrow } from "./city.ts";
import { buildingsOf, pinsOf } from "./places.ts";
import { PieceMark } from "../../shared/ui/Piece.tsx";

/** The stations' x on the floor (§3.4): the city's six slots, or for fewer stations an even spread across them. */
export function stationXs(n: number): number[] {
  const slots = noirCity.stations.x;
  if (n >= slots.length) return Array.from({ length: n }, (_, i) => slots[0]! + ((slots[slots.length - 1]! - slots[0]!) * i) / Math.max(1, n - 1));
  const lo = 0.5 - (n - 1) * 0.08;
  return Array.from({ length: n }, (_, i) => lo + i * 0.16);
}

/** A contact's figure's height over its doorway's (sketch 05-district: the figure stands a head over the door). */
const FIGURE_OVER_DOOR = 1.15;
/** A lead's arched doorway's height over its width. */
const DOOR_ASPECT = 1.25;
/** How far a station with a figure moves off its slot, as a share of its doorway's width, to centre the pair. */
const FIGURE_SHIFT = 0.3;
/** A station's doorway and figure together, as a share of the doorway's width (the figure overlaps the frame by 0.12). */
const STATION_SPAN = 1.6;

/**
 * A doorway with a person standing beside it on the side they face it from (§3.4), moved over so the pair is centred on
 * the station's slot while its tag stays under the slot; with no one, the doorway alone.
 */
function Doorway(props: { readonly figure: ReturnType<typeof figureOf>; readonly bust?: string | null; readonly w: number; readonly h: number; readonly act: number; readonly children: ReactNode }) {
  const f = props.figure;
  // Everyone stands at one height: a head over a lead's arched doorway, whatever the frame beside them.
  const fh = props.w * DOOR_ASPECT * FIGURE_OVER_DOOR;
  // A contact with no painted figure stands as their bust in a round frame beside the doorway, at a figure's head
  // height (hub look, defect 11: a coin-sized bust stuck on the doorway's corner).
  if (f === null && props.bust != null) {
    const bw = props.w * 0.62;
    return (
      <span className="door-wrap" style={{ position: "relative", width: props.w, height: props.h, transform: `translateX(${-props.w * FIGURE_SHIFT}px)` }}>
        {props.children}
        <span className="figure figure-bust" data-figure={props.bust} style={{ width: bw, height: bw, left: `calc(100% - ${props.w * 0.08}px)`, bottom: props.h * 0.18 }}>
          <Art assetKey={props.bust} act={props.act} fit="cover" />
        </span>
      </span>
    );
  }
  return (
    <span className="door-wrap" style={{ position: "relative", width: props.w, height: props.h, transform: f === null ? undefined : `translateX(${(f.facing === "left" ? -1 : 1) * props.w * FIGURE_SHIFT}px)` }}>
      {props.children}
      {f !== null && (
        <span className="figure" data-figure={f.key} style={{ height: fh, width: fh * 0.5, [f.facing === "left" ? "left" : "right"]: `calc(100% - ${props.w * 0.12}px)` }}>
          <Art assetKey={f.key} act={props.act} fit="contain" style={{ objectPosition: f.facing === "left" ? "0% 100%" : "100% 100%" }} />
        </span>
      )}
    </span>
  );
}

/** Who keeps a building and stands at its door (§5): Doc at the morgue, Sorkin at his counter, Rosa at the Bell. */
export const KEEPER: Readonly<Partial<Record<BuildingId, string>>> = { morgue: "bust/doc", pawnshop: "bust/sorkin", gilded_bell: "bust/rosa" };

function Station(props: { readonly pin: Pin; readonly x: number; readonly feet: number; readonly w: number; readonly tagW: number; readonly act: number; readonly day: number; readonly arrived: boolean; readonly onOpen: (x: number, y: number) => void }) {
  const l = props.pin.lead;
  const hook = leadHooks[l.lead] ?? l.title;
  const store = useStore();
  const tip = useTip({ title: l.title, line: hook, story: true, page: l.redPencil ? "t:elite" : "t:lead" });
  const pay = l.routePays?.[props.pin.route ?? 0]?.[0] ?? l.pays[0];
  const doorH = props.w * DOOR_ASPECT;
  const figure = figureOf(props.pin.contact);
  return (
    <button
      type="button"
      {...tip}
      className="station"
      data-station={l.lead}
      data-route={props.pin.route ?? undefined}
      data-elite={l.redPencil ? "true" : undefined}
      data-arrived={props.arrived ? "true" : undefined}
      aria-label={`Lead: ${l.title}`}
      style={{ left: props.x, top: props.feet - doorH }}
      onClick={() => props.onOpen(props.x, props.feet - doorH / 2)}
    >
      <Doorway figure={figure} bust={props.pin.contact} w={props.w} h={doorH} act={props.act}>
        <span className="door" style={{ width: props.w, height: doorH }}>
          <CasePicture content={store.game.content} caseId={props.pin.caseId} act={props.act} />
          {l.redPencil && (
            <svg className="pencil-ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-pencil="true">
              <path d="M12 6 C 50 -4, 96 6, 94 40 C 92 92, 20 98, 6 60 C 0 34, 10 14, 40 4" fill="none" stroke="var(--mark)" strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
          )}
        </span>
      </Doorway>
      <span className="tag" style={{ width: props.tagW }}>
        <span data-hook="true">{hook}</span>
        <span className="facts">
          {l.routes.length === 0 && l.hints[0] !== undefined && <Fact sym={l.hints[0]} size={16} focusable={false} tip={{ title: `Hint: ${l.hints[0]}`, line: "The symbol its case asks for most." }} />}
          <OpenDays lead={l} day={props.day} />
          {l.tip === true && <TipMark size={16} />}
          {pay !== undefined && <PayCoin pay={pay} size={16} focusable={false} />}
          {pay?.card === true && <Fact sym="pickOne" size={16} focusable={false} tip={{ title: "A card", line: "Pick a card when the case closes." }} />}
          {pay?.relic === true && <Fact sym="relic" size={16} focusable={false} tip={{ title: "A relic", line: "" }} />}
          {/* The piece its case would give today (rule 190; Her Mark 4c, K4), beside its pay. */}
          {l.find !== undefined && <PieceMark piece={l.find} size={18} act={props.act} focusable={false} data={{ "pin-find": l.find.kind }} />}
          {l.soured && <Fact sym="sour" tone="spot" size={16} focusable={false} tip={{ title: "Soured", line: SOURED }} />}
        </span>
      </span>
    </button>
  );
}

/** A day-off building standing in its district (§3.4): its scene's picture in a square frame, its sign. */
function BuildingStation(props: { readonly id: keyof typeof noirCity.buildings; readonly offs: readonly ("rest" | "study" | "fence")[]; readonly x: number; readonly feet: number; readonly w: number; readonly act: number; readonly keeperAway: boolean }) {
  const b = noirCity.buildings[props.id];
  return (
    <div className="station" data-building-station={props.id} style={{ left: props.x, top: props.feet - props.w, cursor: "default" }}>
      <Doorway figure={props.keeperAway ? null : figureOf(KEEPER[props.id] ?? null)} w={props.w} h={props.w} act={props.act}>
        <span className="door" data-square="true" style={{ width: props.w, height: props.w }}>
          <Art assetKey={b.scene} act={props.act} fit="cover" />
        </span>
      </Doorway>
      <span className="building" style={{ position: "static", transform: "none" }}>
        {props.offs.map((o) => (
          <DayOffSign key={o} off={o} />
        ))}
      </span>
    </div>
  );
}

export function District(props: { readonly frame: Frame; readonly district: CityDistrict }) {
  const store = useStore();
  const snap = useSnap();
  const [openLead, setOpenLead] = useState<{ readonly lead: string; readonly x: number; readonly y: number } | null>(null);
  const more = useTextFactor();
  /** How far under its doorway the tallest tag reaches. */
  const [tags, setTags] = useState(0);
  const hub = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const to = Math.max(0, ...[...(hub.current?.querySelectorAll<HTMLElement>("[data-station] > .tag") ?? [])].map((t) => t.offsetTop + t.offsetHeight - (t.parentElement!.querySelector<HTMLElement>(".door-wrap")?.offsetHeight ?? 0)));
    if (to !== tags) setTags(to);
  });
  const obs = snap.shown;
  if (obs === null || obs.screen.view !== "board") return null;
  const act = obs.run.act as ActNo;
  const d = noirCity.districts[props.district];
  const W = props.frame.size.w;
  const H = props.frame.size.h;
  const pins = pinsOf(obs.screen, store.game.content, harrow()).filter((p) => p.district === props.district);
  const buildings = buildingsOf(act).filter((b) => snap.dayCase === null && b.id !== "office" && noirCity.buildings[b.id].district === props.district);
  // The case the calendar has for today stands in its own district, the one door there is to go through.
  const way = dayWayOn(obs, store.game.content, snap.dayCase);
  const own = way?.to === "own" && way.case !== null && harrow().where[way.case]?.district === props.district ? way : null;
  const n = pins.length + buildings.length + (own === null ? 0 : 1);
  // The doorways stand right of his leaf and his block.
  const { column } = useHis();
  const xs = stationXs(n).map((x) => (column + x * (W - column)) / W);
  // The doorways stand on one line a little above the plate's floor line, their tags hung under them; on a phone high
  // enough that a tag (its words cut to two lines, hub/style.ts) ends over THE MAP (verify r1: a tag's facts ran past
  // the foot of a 390 window).
  // The tallest tag as it is drawn, larger words and all, ends on the page.
  const phone = isPhone(props.frame);
  const feet = Math.min(H * noirCity.stations.feet - 40, H - (phone ? 54 : 14) - tags, phone ? H - 132 : H);
  // Each station's doorway and figure fit their slot's spacing with a gap.
  const spacing = n > 1 ? (xs[1]! - xs[0]!) * W : W * 0.3;
  const w = Math.min(150 * Math.max(1, W / WIDE.w), (spacing - 18) / STATION_SPAN, H * 0.2);
  const { arrived } = morning(snap.lastEvents);
  const quiet = n === 0;
  const open = openLead === null ? null : (obs.screen.leads.find((l) => l.lead === openLead.lead) ?? null);
  return (
    <div ref={hub} data-region="district" data-hub="district" data-district={props.district} data-quiet={quiet ? "true" : undefined} className="hub">
      <div className="hub-pic" style={{ inset: 0, filter: quiet ? "brightness(0.6)" : undefined }}>
        <Art assetKey={d.plate} act={act} fit="cover" />
      </div>
      <HisThings />
      <div className="district-head" data-region="district-head" style={{ left: "var(--his-column)", top: 16 }}>
        <h1>{d.name}</h1>
        {d.owner !== null && <span className="owner">{d.owner.toUpperCase()}</span>}
      </div>
      {pins.map((p, i) => (
        <Station key={`${p.lead.lead}:${p.route ?? 0}`} pin={p} x={xs[i]! * W} feet={feet} w={w} tagW={Math.min(Math.max(w + 30, 160) * more, spacing - 12)} act={act} day={obs.run.day} arrived={arrived.has(p.lead.lead)} onOpen={(x, y) => setOpenLead({ lead: p.lead.lead, x, y })} />
      ))}
      {buildings.map((b, i) => (
        // A keeper who stands at a lead's doorway here already does not stand at their shop too (hub look, defect 11: Sorkin twice side by side).
        <BuildingStation key={b.id} id={b.id} offs={b.offs} x={xs[pins.length + i]! * W} feet={feet} w={w} act={act} keeperAway={pins.some((p) => p.contact !== null && p.contact === KEEPER[b.id])} />
      ))}
      {own !== null && (
        <WayPress way={own} className="station" style={{ left: xs[0]! * W, top: feet - w * DOOR_ASPECT }}>
          <Doorway figure={null} w={w} h={w * DOOR_ASPECT} act={act}>
            <span className="door" style={{ width: w, height: w * DOOR_ASPECT }}>
              <CasePicture content={store.game.content} caseId={own.case!} act={act} />
            </span>
          </Doorway>
          <span className="day-place-name">{own.name}</span>
        </WayPress>
      )}
      {quiet && (
        <div className="teaser" data-region="quiet">
          <Fact sym="folder" n={0} tone="paper" size={30} tip={{ page: "t:lead", title: "No leads here today", line: "" }} />
        </div>
      )}
      {open !== null && openLead !== null && <LeadPop lead={open} obs={obs} x={openLead.x} y={openLead.y} w={250} h={410} frame={props.frame} must={obs.screen.mustFollow?.lead === open.lead} onClose={() => setOpenLead(null)} />}
      <button type="button" className="back" data-control="back-map" data-move-on="back" style={{ left: "var(--his-column)", bottom: 16 }} onClick={() => store.goHub({ at: "map" })}>
        THE MAP
      </button>
    </div>
  );
}
