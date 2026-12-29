// The pages between the fights. Each draws `observe(s).page` and sends the run's own keys; a control whose key can't be
// sent now is drawn and can't be pressed. A lead replaces them one at a time.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { IntroDrawn, MapFacts } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { EndingParts } from "../../../packages/shell/src/app/Ending.tsx";
import { Title } from "../../../packages/shell/src/app/Title.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { fullDrawer } from "../../../packages/shell/src/ui/Drawer.tsx";
import { useOpenedByPress } from "../../../packages/shell/src/ui/click.ts";
import { useEscape } from "../../../packages/shell/src/ui/escape.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { WAY_BACK } from "../../../packages/shell/src/page.ts";
import type { Page as RunPage } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { FRIDGE } from "../content/index.ts";
import { EVENTS } from "../content/events.ts";
import { CITIES, DAYS, HOURS, cityOf, moreOf } from "../content/cities.ts";
import { GEAR, slotOf, wornOf } from "../content/gear.ts";
import { ENDINGS, FIRST_RIDE, GROUP_NAMES,  LAST_NIGHT, MENTORS, PICKS, QUIET, RARE, RARITIES, RESTS, RIDES, SALES, SHUT, SLOT_NAMES, STOPS, WAY, farOf, homeRide, postOf, wonBy, words } from "../content/words.ts";
import { HERO as NAME, PARTNER } from "../content/who.ts";
import { CARDS } from "../fight/cards.ts";
import { BUILDINGS, GROUPS, PEOPLE, inSentence, readWho } from "../fight/people.ts";
import type { Fight } from "../fight/door.ts";
import { useCarry } from "./carry.ts";
import { CityPlan } from "./city.tsx";
import { wareUid } from "./cues.ts";
import type { Looks } from "./figure/index.tsx";
import { dotOf, useSharp } from "./figure/canvas.tsx";
import { Bedroom, BusHome, BusWindow, Elevator, FIRST_DAY, Face, GivenIn, Hanging, Him, Kitchen, Mower, Neighbour, Opens, Room, RoomWon, Shift, Striver, Tag, hasOpening } from "./figure/index.tsx";
import type { Model } from "./engine.ts";
import { Foot, TheList } from "./list.tsx";
import type { Props } from "./parts.tsx";
import { lastNight, metAt, signedAt, townOf, turnOf } from "./town.ts";
import { Bar, CORNER, CardButton, Fitted, GoOn, Gold, PLATE, Page, Pile, barOf, faceOf, key, looksOf, meaning, thingOf, uidOf, useAdds } from "./parts.tsx";

/** The page the run is on, when it is the one asked for. */
type At<K> = Extract<RunPage<Mine>, { readonly at: K }>;
type Ask<K> = Extract<RunPage<Mine>, { readonly ask: K }>;
const placeOf = <K extends string>(m: Model, at: K): At<K> | null => ((p) => (p !== undefined && "at" in p && p.at === at ? (p as At<K>) : null))(m.obs?.page);
const askOf = <K extends string>(m: Model, ask: K): Ask<K> | null => ((p) => (p !== undefined && "ask" in p && p.ask === ask ? (p as Ask<K>) : null))(m.obs?.page);

// ---------------------------------------------------------------------------
// Before a run, and the map.

/** Of the first picture beside the title: from his bed to the window she looks out of, and on a desk up to the foot of the bed. */
const BESIDE_TITLE = { desk: { x1: 308 }, phone: { x1: 200 }, /** From his shoulder to the first who mow: they are the news in it. */ asleep: { x0: 66, x1: 268 } } as const;
/** All of it, up to the other curtain and the sign, where it stands beside the title at the same size of dot. */
const WHOLE = 434;
const besideTitle = (room: number, sharp: number): { readonly x1: number } => ((dot) => ({ x1: dot(WHOLE) === dot(BESIDE_TITLE.desk.x1) ? WHOLE : BESIDE_TITLE.desk.x1 }))((x1: number) => dotOf(sharp, room / x1 + 0.001, Math.floor));
/**
 * The first page: his room, a Saturday at seven in the morning, and one mower outside. The owner's agent, 2026-12-28, of
 * whoever has won on Hard: "from then on the title shows Saturday, 11:40, he asleep and the strivers mowing, and not the
 * street of the first morning. Whoever won on Regular sees the street with one lawn mown. No word about it anywhere."
 */
export function TitlePage({ box: { size: { w, h } } }: Props) {
  // The shell's title is a column of 440 on a desk, and on a phone two of them, its name and what can be pressed.
  const phone = useForm() === "phone", sharp = useSharp(), room = phone ? Math.min(w * 0.36, w - 540) : w - 500;
  const { hard, regular } = useStore().past.streaks, won = hard.wins > 0 ? "hard" : regular.wins > 0 ? "regular" : null;
  const box = { w: room, h, part: phone ? BESIDE_TITLE[won === "hard" ? "asleep" : "phone"] : besideTitle(room, sharp) };
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0 }}>{won === null ? <Room at="7:00" {...box} him={FIRST_DAY} mows={[]} /> : <RoomWon on={won} {...box} />}</div>
      <div style={{ position: "absolute", left: room, right: 0, top: 0, bottom: 0, background: "var(--ground)" }}><Title /></div>
    </>
  );
}

/** A picture over the whole width, and under it a band with what is said and what can be pressed: `left` and `right` of the words, so that neither ever moves. */
function Told(props: { readonly w: number; readonly h: number; /** Where the picture begins. */ readonly top?: number; readonly picture: (w: number, h: number) => ReactNode; readonly left?: ReactNode; readonly right: ReactNode; readonly children: ReactNode }) {
  const { w, h, top = 0 } = props, phone = useForm() === "phone", foot = phone ? 92 : 190, beside = { flex: "0 0 auto", minWidth: phone ? 104 : 200, display: "flex" } as const;
  return (
    <div style={{ position: "absolute", inset: 0, background: "var(--ground)" }}>
      <div style={{ position: "absolute", left: 0, top }}>{props.picture(w, h - top - foot)}</div>
      <div data-region="told" className="row" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: foot, boxSizing: "border-box", padding: phone ? "0 10px" : "0 40px", alignItems: "center", justifyContent: "space-between", gap: phone ? 10 : 40, flexWrap: "nowrap" }}>
        {(!phone || props.left !== undefined) && <span style={beside}>{props.left}</span>}
        <div className="col" data-words="story" style={{ flex: "0 1 820px", gap: phone ? 2 : 10, alignItems: "center", textAlign: "center", fontSize: phone ? 14 : 20, lineHeight: 1.25 }}>{props.children}</div>
        <span style={{ ...beside, justifyContent: "flex-end", ...(props.left === undefined ? { position: "absolute", ...CORNER[phone ? "phone" : "desk"] } : {}) }}>{props.right}</span>
        {props.left === undefined && <span aria-hidden="true" style={{ ...beside, minWidth: phone ? 170 : 200 }} />}
      </div>
    </div>
  );
}
/** The way on from such a page, and UNDO beside it: it is at the bottom right of every page. */
const Way = ({ at }: { readonly at: string }) => <span className="row" style={{ gap: useForm() === "phone" ? 8 : 16, flexWrap: "nowrap", alignItems: "flex-end" }}><GoOn at={at} word="GO ON" /><UndoButton /></span>;
/** On a phone a picture may lose a little of its ceiling and its floor, to be larger. */
const LOW_ROOM = { y0: 8, y1: 195 } as const, LOW_KITCHEN = { y0: 14, y1: 200 } as const, LOW_BUS = { x0: -142, x1: 419, y0: 22, y1: 180 } as const, LOW_NIGHT = { y0: 46, y1: 212 } as const, LOW_SHIFT = { y0: 34, y1: 214 } as const;

/** The first two screens of a run: the same morning and what it means, and the list on his fridge (letter 699). */
export function FirstMorning({ screen, box: { size: { w, h } }, skip, dots, go }: IntroDrawn) {
  const phone = useForm() === "phone";
  return (
    <Told w={w} h={h} left={skip} right={go} picture={(w, h) => (screen.lines === FRIDGE ? <Kitchen w={w} h={h} part={phone ? LOW_KITCHEN : undefined} /> : <Room at="7:00" w={w} h={h} him={FIRST_DAY} mows={[]} part={phone ? LOW_ROOM : undefined} />)}>
      {screen.lines.map((x) => ((text) => <p key={text} style={{ margin: 0 }}>{text}</p>)(typeof x === "string" ? x : x.text))}
      {dots}
    </Told>
  );
}

/** The act's map as the shell draws it, and what a harness reads of it. */
export const mapOf = (m: Model): MapFacts | undefined => (m.obs === null ? undefined : mapIn(m.obs));
export function mapIn(o: NonNullable<Model["obs"]>): MapFacts {
  const whoIn = (group: string): string => (GROUPS[group]?.foes ?? []).map((id) => PEOPLE[id]!.name).join(", ");
  const says = (s: (typeof o.chart.stops)[number]): string => `${s.kind === "boss" ? ((b) => `${PEOPLE[readWho(b.top[0])[0]]!.name} at the top, and ${b.who.flat().length} more on the way there.${o.act < DAYS.length ? " After that he sleeps on the night bus, and all his patience is back." : ""}`)(BUILDINGS[o.chart.boss]!) : s.group !== undefined ? `${whoIn(s.group)}.` : STOPS[s.kind as keyof typeof STOPS].says}${moreOf(s)?.bus === true ? ` ${PARTNER} from next door fights beside you.` : ""}${s.pays === null ? "" : ` Pays $${s.pays.gold.join(" to $")}${s.pays.cards > 0 ? " and a card" : ""}.`}`;
  return {
    at: o.chart.at,
    kinds: Object.fromEntries(Object.entries(STOPS).map(([k, s]) => [k, s.name])),
    paths: o.chart.stops.flatMap((s) => s.next.map((n) => [s.id, n] as const)),
    next: o.chart.stops.filter((s) => s.open).map((s) => s.id),
    stops: o.chart.stops.map((s) => ({ id: s.id, kind: s.kind, row: s.row, col: s.col, says: says(s),  ...(s.been === "ahead" ? {} : { been: s.been }), ...(s.pays === null ? {} : { pays: { gold: s.pays.gold[1], relic: s.pays.artifact, card: s.pays.cards > 0, takes: [] } }) })),
  };
}

/** Where he stands large beside the plan, with the way to the mirror. */
type Signs = Parameters<typeof CityPlan>[0]["signs"];
/** What stands at each stop: its hour, and who or what it is. */
const signsOf = (o: NonNullable<Model["obs"]>): Signs => (id) => {
  const s = o.chart.stops.find((x) => x.id === id)!, group = s.kind === "boss" ? o.chart.boss : s.group;
  return { hour: HOURS[o.act - 1]?.[s.row] ?? "", what: group === undefined ? STOPS[s.kind as keyof typeof STOPS].name : (GROUP_NAMES[group] ?? ""), bus: moreOf(s)?.bus === true };
};
/** The stops with a lawn that is mown. */
const mownOf = (o: NonNullable<Model["obs"]>): readonly string[] => signedAt(o).map((s) => s.id);
const cityName = (id: string): string => CITIES[id]?.name ?? "";
/** The column beside the plan, and in it, before a desk, whoever's day it is: he is not Doug, whose picture stands under theirs. */
const BESIDE = { desk: 176, phone: 92, boss: 100 } as const;

/** The calendars that have been opened since the page was: each act begins once. */
const begun = new Set<string>();
/** An act begins: he stands before what he has to take on, over the whole page, and then its calendar opens (pictures.md, 2 to 5). */
export function ActBegins(props: Props & { readonly him: Looks; readonly on: () => void }) {
  const { model: { obs }, box: { size: { w, h } }, him, on } = props, phone = useForm() === "phone", top = barOf(phone);
  if (obs === null) return null;
  const city = cityOf(obs.chart);
  return (
    <div data-region="begins" style={{ position: "absolute", inset: 0, background: "var(--ink)" }}>
      <div style={{ position: "absolute", left: 0, top }}><Opens act={obs.act} city={city} him={him} w={w} h={h - top} /></div>
      <div style={{ position: "absolute", left: phone ? 12 : 28, bottom: phone ? 10 : 24, padding: phone ? "6px 12px" : "10px 20px", background: "var(--ink)", color: "var(--paper)", borderRadius: 4 }}>
        <h1 className="display" style={{ margin: 0, fontSize: phone ? 18 : 30, lineHeight: 1.1 }}>{DAYS[obs.act - 1]}, {HOURS[obs.act - 1]?.[0]}</h1>
        <p style={{ margin: 0, fontSize: phone ? 14 : 20, lineHeight: 1.25 }}>{cityName(city)}</p>
      </div>
      <UiButton control="home" onClick={on} style={{ position: "absolute", right: phone ? 12 : 28, bottom: phone ? 10 : 24, minWidth: phone ? 104 : 160, minHeight: phone ? 44 : 52 }}>GO ON</UiButton>
      <Bar {...props} />
    </div>
  );
}

export function MapPage(props: Props) {
  const { model: m, box: { size: { w, h } } } = props, phone = useForm() === "phone", side = BESIDE[phone ? "phone" : "desk"];
  const map = mapOf(m), him = looksOf(m), [, goOn] = useState(0);
  if (map === undefined || m.obs === null || him === null) return null;
  const city = cityOf(m.obs.chart), owns = GROUPS[m.obs.chart.boss]?.foes[0] ?? "";
  const now = `${m.obs.act} ${m.obs.chart.stops.map((s) => s.group ?? s.kind).join()}`;
  if (map.at === null && m.shell.coached === null && hasOpening(m.obs.act, city) && !begun.has(now)) return <ActBegins {...props} him={him} on={() => (begun.add(now), goOn((n) => n + 1))} />;
  return (
    <div data-region="run" style={{ position: "absolute", inset: 0, background: "var(--ground)" }}>
      <div style={{ position: "absolute", left: side, top: barOf(phone) }}>
        <CityPlan map={map} city={city} open={Object.fromEntries((map.next ?? []).map((id) => [id, key(`go:${id}`)]))} w={w - side} h={h - barOf(phone)} him={him} signs={signsOf(m.obs)} mown={mownOf(m.obs)} act={m.obs.act} />
      </div>
      <Bar {...props} />
      <div data-tip-clear="" style={{ position: "absolute", left: 0, width: side, top: barOf(phone) + (phone ? 6 : 42), padding: phone ? "0 8px" : "0 12px", boxSizing: "border-box", textAlign: "center" }}>
        <h1 className="display" style={{ margin: phone ? 0 : "0 -4px 10px", fontSize: Math.min(phone ? 15 : 24, (side - 16) / (0.78 * Math.max(...cityName(city).split(/\s/).map((x) => x.length)))), lineHeight: 1.1, textWrap: "balance" }}>{cityName(city)}</h1>
        {phone && <span style={{ fontSize: 14 }}>{DAYS[m.obs.act - 1]}</span>}
        {!phone && (
          <div data-words="story" style={{ fontSize: 16, lineHeight: 1.25, textWrap: "pretty" }}>
            {CITIES[city]?.sight}
            <span style={{ display: "grid", placeItems: "center", margin: "12px 0 4px" }}><Striver id={owns} free={1} seed={1} w={side - 24} h={BESIDE.boss} /></span>
            {DAYS[m.obs.act - 1]} in the calendar of {inSentence(owns).replace(/^The /, "the ")}.
          </div>
        )}
      </div>
      <div className="col" style={{ position: "absolute", left: 0, width: side, bottom: phone ? 8 : 20, alignItems: "center", gap: phone ? 4 : 12 }}>
        <ActionButton actionKey="dress" control="dress" style={{ padding: phone ? 4 : 10, width: side - (phone ? 10 : 24), display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 2 : 8, textTransform: "none", fontSize: phone ? 13 : 16 }}>
          <Him {...him} sign={false} h={phone ? 118 : h < 880 ? 190 : 230} dot={phone ? 1.5 : 2} />
          {m.obs.own.bag.length === 0 ? "Look at yourself" : <>Change<span style={{ whiteSpace: "nowrap", fontSize: phone ? 11.5 : undefined }}>{m.obs.own.bag.length} in your bag</span></>}
        </ActionButton>
        {m.obs.own.along.length > 0 && <ActionButton actionKey="chairs" control="chairs" reason="Only one comes along with you so far." style={{ padding: phone ? "2px 4px" : "6px 8px", width: side - (phone ? 10 : 24), minHeight: phone ? 40 : 60, display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 2 : 6, textTransform: "none" }}>{m.obs.own.along.map((who, i) => <Face key={i} who={who} h={phone ? 26 : 46} dot={1} />)}</ActionButton>}
        <UndoButton />
      </div>
    </div>
  );
}

export const MapDrawer = (props: Props) => ((map, him, o) => (map === undefined || him === null || o === null ? null : <CityPlan map={map} city={cityOf(o.chart)} open={{}} {...fullDrawer(props.box.size, props.box.size.h < 500)} him={him} signs={signsOf(o)} mown={mownOf(o)} act={o.act} />))(mapOf(props.model), looksOf(props.model), props.model.obs);

// ---------------------------------------------------------------------------
// What a fight or a find leaves.

/** The page after a fight looks down on the lawns, so that the green ones are under what one takes. */
const LAWNS = { desk: { y0: -60, y1: 140 }, phone: { y0: -34, y1: 166 } } as const;
/** On the page of a list held out of a window: how wide the window and his own list are, and what the three cards take between them. */
const QUIET_PAGE = { desk: { window: 280, list: 262, h: 330 }, phone: { window: 150, list: 250, h: 296 } } as const, CARDS_TAKE = 3 * 210 + 2 * 24, GAPS = 2 * 32 + 40;
/** Whoever has just signed stands on the lawn: no more than so many, so high at most, and what the cards leave them on the page. */
const ON_LAWN = { most: 5, high: 330, cards: 548, foot: 30, apart: 0.62, paces: 5, says: 310, beside: 0.56, passer: 0.66 } as const;
/** Everybody who signed in the fight that is just won, whoever sat at the top first. */
const cameHome = (o: NonNullable<Model["obs"]>): readonly string[] => ((s) => o.own.signed.slice(-Math.min(ON_LAWN.most, Math.max(1, s === undefined ? 1 : metAt(o, s).length))).reverse())(o.chart.stops.find((s) => s.id === o.chart.at));

/** Whoever has the whole act was in the building he is at. */
const atTop = (o: NonNullable<Model["obs"]>): boolean => o.chart.stops.find((s) => s.id === o.chart.at)?.kind === "boss";
/** The room is left as it was won, and the same people come along with mowers, in the light of the evening. The first of them has something to say about it, and stops where that hides nobody who stands in the street. */
function OnTheLawn({ who, says, h, w, still, sweeps }: { readonly who: readonly string[]; readonly says: string; readonly h: number; readonly w: number; readonly still: boolean; /** The first of them has a broom: it is the front step. */ readonly sweeps: boolean }) {
  const tall = h - ON_LAWN.foot, room = Math.min(w - 900, w * ON_LAWN.passer - 40 - tall * ON_LAWN.beside - ON_LAWN.says), step = Math.min(tall * ON_LAWN.apart, room / Math.max(1, who.length - 1));
  return (
    <div data-region="lawn" style={{ position: "absolute", left: 40, bottom: ON_LAWN.foot, height: tall }}>
      {who.map((id, i) => (
        <div key={`${id}${i}`} style={{ position: "absolute", left: room - i * step, bottom: 0 }}>
          <Mower id={id} h={tall} paces={ON_LAWN.paces + i * 0.4} seed={i} still={still} broom={sweeps && i === 0}>
            {i === 0 && (
              <p data-words="story" style={{ position: "absolute", left: tall * ON_LAWN.beside, bottom: tall * 0.66, width: "max-content", maxWidth: ON_LAWN.says, boxSizing: "border-box", margin: 0, padding: "10px 14px", borderRadius: "12px 12px 12px 0", background: "var(--paper)", color: "var(--ink)", fontSize: 20, lineHeight: 1.2 }}>
                {says}<b style={{ display: "block", fontSize: 16, marginTop: 4 }}>{PEOPLE[id]?.name}</b>
              </p>
            )}
          </Mower>
        </div>
      ))}
    </div>
  );
}
/** How long it takes to get dark enough to go home, ms. */
const DUSK_MS = 1800;
function Evening({ still }: { readonly still: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => void (still || box.current!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DUSK_MS, easing: "ease-out" })), []);
  return <div ref={box} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "linear-gradient(#2b2f4a99, #6b4f5c55 45%, #c98a5533 68%, transparent 80%)" }} />;
}

/** The patience that a won fight gives back; `all`: he has all of it again, whatever it came to. */
const Back = ({ n, all }: { readonly n: number; readonly all: boolean }) => <span className="display" aria-label={all ? "All your patience is back" : `${n} patience back`} style={{ marginLeft: 14, display: "inline-flex", alignItems: "baseline", gap: 6, fontSize: "var(--fs-lg)" }}><span style={{ alignSelf: "center", display: "inline-flex" }}><Glyph name="health" size={20} /></span>{all ? "all of it back" : `+${n}`}</span>;

/** What a piece he wears does for a page, said where it does it: `n` for each piece that does it. */
type Does = { readonly v: string; readonly n?: number; readonly by?: number };
const wearing = (on: readonly { readonly id: string }[], v: string): readonly { readonly id: string; readonly n: number }[] =>
  on.flatMap(({ id }) => ((g): readonly Does[] => [...(g?.always ?? []), ...(g?.when ?? []).flatMap((w) => (w.on === "fightWon" ? w.does : []))])(GEAR[id]).flatMap((u) => (u.v === v ? [{ id, n: u.n ?? u.by ?? 0 }] : [])));
/** `of`: what it did is in the sum beside it already, and stands in brackets. */
const Worn = ({ id, text, of = false }: { readonly id: string; readonly text: string; readonly of?: boolean }) => (
  <span style={{ marginLeft: of ? 8 : 12, whiteSpace: "nowrap" }}>{of ? `(${words.name(id)} ${text})` : <>{words.name(id)} <b className="display" style={{ fontSize: "var(--fs-lg)" }}>{text}</b></>}</span>
);

export function OfferPage(props: Props) {
  const page = askOf(props.model, "offer"), phone = useForm() === "phone", { obs } = props.model, still = levelOf(useSnap().shell.settings.motion) === "off";
  const [near, setNear] = useState<{ readonly id: string; readonly level: number } | null>(null), [taken, setTaken] = useState<string | null>(null), list = useRef<HTMLDivElement>(null), adds = useAdds();
  const { held, takes } = useCarry(list, { round: 40, can: (id) => props.model.legal.has(`card:${id}`), give: (id) => (setTaken(id), props.send({ kind: "act", key: key(`card:${id}`) })) });
  if (page === null || obs === null) return null;
  const { cards, artifacts, gold, mended } = page, { crossed } = obs.own, z = QUIET_PAGE[phone ? "phone" : "desk"], { w, h } = props.box.size;
  // The window gives way where there is no room for it beside the cards. A phone's page is drawn smaller as a whole, and nobody stands on its lawn.
  const beside = phone ? (w < 780 ? 0 : z.window) : Math.min(z.window, w - CARDS_TAKE - z.list - GAPS), foot = phone || cards === null ? 0 : Math.min(ON_LAWN.high, h - barOf(false) - ON_LAWN.cards);
  const none = <GoOn at="pass" word="NONE OF THEM" />;
  // What his clothes have paid is in the sum, and they hang beside it.
  // What the clothes give comes after the fight's own, and what is too much is lost: with all of it back it was that much at the most.
  const pays = wearing(obs.artifacts, "gold"), heals = wearing(obs.artifacts, "heal"), brim = heals.length > 0 && obs.health >= obs.healthMax;
  if (cards === null)
    return (
      <Page {...props} region="reward" at="closet" title="Before you go out" says="Take one thing to wear.">
        <Things ids={(artifacts ?? []).map((id) => ({ id }))} at="artifact" model={props.model} />
        <GoOn at="decline" word="LEAVE IT" />
      </Page>
    );
  // Over the list the card is small and above the hand, so that its name is seen written there.
  // The card whose name stands on the list: the one just taken, or carried, or pointed at.
  const next = cards.find((c) => c.id === (taken ?? held?.id)) ?? near, up = held === null ? undefined : cards.find((c) => c.id === held.id), wide = held?.over === true ? 84 : phone ? 130 : 210;
  return (
    <>
    <Page
      {...props} region="reward" at="street" {...(phone ? { clear: true } : {})} part={LAWNS[phone ? "phone" : "desk"]} title={QUIET.title} says={<>{obs.act === 1 && signedAt(obs).length < 2 && QUIET.first}{gold > 0 && <span style={{ marginLeft: 14 }}><Gold n={`+$${gold + pays.reduce((n, x) => n + x.n, 0)}`} /></span>}{pays.map((x) => <Worn key={x.id} id={x.id} text={`$${x.n}`} of />)}{(mended > 0 || (heals.length > 0 && !brim)) && <Back n={mended + heals.reduce((n, x) => n + x.n, 0)} all={obs.health >= obs.healthMax} />}{heals.map((x) => <Worn key={x.id} id={x.id} text={`${brim ? "up to " : ""}${x.n}`} of />)}</>} over={<Evening still={still} />}
      foot={foot < 120 ? null : { h: foot, holds: <><OnTheLawn who={cameHome(obs)} says={postOf(turnOf(obs), atTop(obs))} h={foot} w={w} still={still} sweeps={atTop(obs) && obs.act === 1} /><div style={{ position: "absolute", right: 150, bottom: 20 }}>{none}</div></> }}
    >
      <div className="row" style={{ gap: phone ? 18 : 32, justifyContent: "center", alignItems: phone ? "flex-start" : "center", flexWrap: "nowrap" }}>
        {beside >= 150 && <Neighbour w={beside} h={z.h} nth={((x) => x.run + x.act * 5 + x.nth)(turnOf(obs))} tall={obs.act > 1} taken={taken !== null} />}
        <div className="row" data-region="options" style={{ gap: 24, justifyContent: "center", flexWrap: "nowrap" }}>
          {cards.map((c, i) => (
            <span key={c.id} className="col" {...takes(c.id)} onClick={() => props.model.legal.has(`card:${c.id}`) && setTaken(c.id)} onPointerEnter={() => setNear(c)} onPointerLeave={() => setNear(null)} onFocus={() => setNear(c)} onBlur={() => setNear(null)} style={{ alignItems: "center", gap: 8, touchAction: "none", cursor: "grab", opacity: held?.id === c.id || (taken !== null && taken !== c.id) ? 0.3 : 1 }}><CardButton id={c.id} level={c.level} at={`card:${c.id}`} uid={1000 + i} zone="reward" /><Rung id={c.id} /></span>
          ))}
        </div>
        <Foot deck={obs.deck} crossed={crossed} next={next} w={z.list} h={z.h} large={phone} at={list} takes={held === null ? undefined : held.over} />
      </div>
      {foot < 120 && none}
    </Page>
    {held !== null && up !== undefined && <div aria-hidden="true" style={{ position: "absolute", left: held.x - wide / 2, top: held.y - wide * (held.over ? 1.5 : 0.7), width: 210, transformOrigin: "0 0", transform: `scale(${wide / 210})`, pointerEvents: "none", zIndex: 50 }}><Card face={faceOf(up.id, up.level, 0, adds)} w={210} h={292} zone="carried" kindWord={false} /></div>}
    </>
  );
}

/** What a card is, in the owner's three words. */
function Rung(props: { readonly id: string }) {
  const rung = RARITIES[CARDS[props.id]!.rarity]!, tip = useTip({ title: rung, line: RARE });
  return <span {...tip} style={{ ...PLATE, fontSize: 16 }}>{rung}</span>;
}

/** `gone`: it was bought, and its place stands empty. */
function Things(props: { readonly ids: readonly { readonly id: string; readonly price?: number; readonly sale?: boolean; readonly gone?: boolean }[]; readonly at: string; readonly model: Model }) {
  const w = offerWidth(props.ids.length), worn = wornOf(props.model.obs?.artifacts ?? []);
  const says = (id: string): string => ((has) => (has === undefined ? `${NAME} wears nothing there yet.` : `${NAME} puts it on, and what he wears there now goes into his bag: ${words.name(has)}.`))(worn[slotOf(id)]);
  return (
    <div className="row" style={{ gap: 18, justifyContent: "center" }}>
      {props.ids.map(({ id, price, sale, gone }) => (
        <span key={id} className="col" style={{ alignItems: "center", gap: 8, width: w, visibility: gone ? "hidden" : undefined }}>
          <ThingOffer thing={thingOf(id)} actionKey={key(`${props.at}:${id}`)} width={w} take={{ title: words.name(id), line: [meaning(words.artifactWords(id)), says(id)].filter(Boolean).join("\n") }} style={{ width: "100%", flex: "none" }} />
          {price !== undefined && <Price n={price} sale={sale === true} />}
        </span>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The stops.

/** `short`: he has not got so much. */
const Price = ({ n, sale, short = false }: { readonly n: number; readonly sale: boolean; readonly short?: boolean }) => {
  const half = useForm() === "phone" ? "half" : "half price";
  return <span style={{ ...PLATE, whiteSpace: "nowrap", ...(short ? { background: "var(--paper)", color: "var(--game-red)" } : sale ? { color: "var(--focus)" } : {}) }}><Gold n={sale ? `$${n}, ${half}` : n} /></span>;
};

/** What lay on the shelves of the last sale: whoever comes back from crossing a line off finds them as they were. */
const shelf: Record<string, { readonly at: string; readonly laid: readonly { readonly id: string }[] }> = {};
/** The wares as they were laid out: what is bought leaves its place empty, and no other moves under the hand. */
function useLaid<T extends { readonly id: string }>(what: string, at: string, now: readonly T[]): readonly (T & { readonly gone: boolean })[] {
  const laid = useRef(shelf[what]?.at === at ? (shelf[what].laid as readonly T[]) : now);
  if (now.some((x) => !laid.current.some((y) => y.id === x.id))) laid.current = now;
  shelf[what] = { at, laid: laid.current };
  return laid.current.map((x) => ((here) => ({ ...(here ?? x), gone: here === undefined }))(now.find((y) => y.id === x.id)));
}

export function ShopPage(props: Props) {
  const page = placeOf(props.model, "shop"), phone = useForm() === "phone";
  const at = `${props.model.obs?.act} ${props.model.obs?.chart.at}`, cards = useLaid("cards", at, page?.cards ?? []), artifacts = useLaid("artifacts", at, page?.artifacts ?? []);
  if (page === null) return null;
  const short = (price: number): boolean => price > (props.model.obs?.gold ?? 0), says = SALES[(props.model.obs?.act ?? 1) - 1], cheaper = wearing(props.model.obs?.artifacts ?? [], "price");
  return (
    <Page {...props} region="shop" at="shop" title={STOPS.shop.name} says={says === undefined && cheaper.length === 0 ? undefined : <>{says}{cheaper.map((x) => <Worn key={x.id} id={x.id} text={`−${Math.round(-x.n * 100)}%`} />)}</>}>
      <div className="row" style={{ gap: phone ? 10 : 24, flexWrap: phone ? "nowrap" : undefined, justifyContent: "center", alignItems: "flex-start" }}>
        {cards.map((c) => <span key={c.id} className="col" style={{ alignItems: "center", gap: phone ? 2 : 8, visibility: c.gone ? "hidden" : undefined }}><CardButton id={c.id} level={c.level} at={`buy:${c.id}`} uid={wareUid(c.id)} zone="shop" short={short(c.price)} /><Rung id={c.id} /><Price n={c.price} sale={c.sale} short={short(c.price)} /></span>)}
        {artifacts.length > 0 && <Things ids={artifacts} at="buy" model={props.model} />}
      </div>
      <div className="row" style={{ gap: 16, justifyContent: "center" }}>
        {page.removal !== null && <ActionButton actionKey="remove" reason={SHUT["pay"]} control={TAKE_OUT.open} style={{ minHeight: 52 }}><span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}><Glyph name="fire" size={22} />CROSS A LINE OFF <Gold n={page.removal.price} /></span></ActionButton>}
        <GoOn at="leave" word="GO ON" />
      </div>
    </Page>
  );
}

/** A line picked on his list. The way back is the run's own where it has one, and else takes back what asked for it. */
export function PickPage(props: Props) {
  const adds = useAdds(), page = askOf(props.model, "pick"), phone = useForm() === "phone", { obs, legal } = props.model;
  const back = (): void => props.send(legal.has("back") ? { kind: "act", key: key("back") } : { kind: "undo" });
  const tip = useTip({ title: "Back", line: "The list stays as it is, and nothing is paid." });
  useOpenedByPress();
  useEscape(back);
  if (page === null || obs === null) return null;
  const top = barOf(phone);
  return (
    <>
      <Bar {...props} />
      <div data-region="take-out" role="dialog" aria-label={PICKS[page.why].ask} style={{ position: "absolute", left: 0, right: 0, top, bottom: 0, display: "flex", boxSizing: "border-box", padding: phone ? 8 : "24px 32px", background: "var(--ground)" }}>
        <TheList
          key={`${page.why} ${page.left}`} deck={obs.deck} crossed={obs.own.crossed} zone={page.why}
          deed={{ why: page.why, words: PICKS[page.why], price: page.price > 0 ? <Gold n={page.price} {...(phone ? { size: 14 } : {})} /> : null, keyOf: (uid) => (page.cards.includes(uid) ? `pick:${uid}` : null), stays: page.why === "upgrade" ? "It is underlined already." : "It stays on your list.", ...(page.why === "upgrade" ? { becomes: (l) => faceOf(l.id, l.level + 1, uidOf(l.uid), adds) } : {}) }}
          back={<UiButton control={WAY_BACK} tip={tip} onClick={back} style={{ minHeight: phone ? 44 : 48, minWidth: 72, ...(phone && page.why !== "upgrade" ? { marginRight: 56 } : {}) }}>Back</UiButton>}
        />
        <UndoButton style={{ position: "absolute", ...CORNER[phone ? "phone" : "desk"] }} />
      </div>
    </>
  );
}

/** A thing to choose: what it is called, and under it what it does. `shut`: the verb of it that can't be done now. */
function Choice(props: { readonly at: string; readonly word: string; readonly shut: string | null; readonly faint: boolean; readonly onTake: () => void; readonly children: ReactNode }) {
  const phone = useForm() === "phone";
  return (
    <span onClickCapture={() => void (props.shut === null && props.onTake())} style={{ flex: "0 1 380px", minWidth: 0, display: "flex", opacity: props.faint ? 0.35 : 1 }}>
    <ActionButton actionKey={props.at} {...(props.shut === null ? { tip: null } : { reason: SHUT[props.shut] ?? "You can't do it now." })} style={{ flex: 1, minWidth: 0, minHeight: phone ? 110 : 150, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", gap: phone ? 6 : 14, padding: phone ? 10 : 20, textTransform: "none", whiteSpace: "normal" }}>
      <span className="display" style={{ fontSize: phone ? 18 : "var(--fs-xl)" }}>{props.word}</span>
      {props.children}
    </ActionButton>
    </span>
  );
}

export function RestPage(props: Props) {
  const { box: { size: { w, h } } } = props, page = placeOf(props.model, "rest"), him = looksOf(props.model), phone = useForm() === "phone", [lies, lie] = useState(false);
  if (page === null || him === null) return null;
  const last = lastNight(props.model.obs!), town = townOf(props.model.obs!);
  return (
    <div data-region="rest" onClickCapture={(e) => void ((e.target as Element).closest(`[data-rest="lie"]`) !== null && lie(true))}>
      <Told w={w} h={h} top={barOf(phone)} right={<Way at="leave" />} picture={(w, h) => ((part) => (last ? <Shift w={w} h={h} him={him} hour={town.hour ?? ""} part={part} /> : <Bedroom town={town} w={w} h={h} him={him} lies={lies} part={part} />))(phone ? (last ? LOW_SHIFT : LOW_NIGHT) : undefined)}>
        <div className="row" data-region="choices" style={{ gap: phone ? 10 : 18, justifyContent: "center", alignItems: "stretch", flexWrap: "nowrap" }}>
          {page.offers.map((x) => (
            <ActionButton key={x.id} actionKey={`rest:${x.id}`} attrs={{ "data-rest": x.shut === null ? x.id : "" }} reason={x.shut === null ? undefined : (SHUT[x.shut] ?? "You can't do it now.")} style={{ width: phone ? Math.min(250, (w - 266) / 2) : 370, minHeight: phone ? 76 : 138, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: phone ? 2 : 10, padding: phone ? 6 : 14, textTransform: "none", whiteSpace: "normal" }}>
              <span className="display" style={{ fontSize: phone ? 18 : "var(--fs-xl)" }}>{(last ? LAST_NIGHT.rests[x.id] : undefined) ?? RESTS[x.id] ?? x.id}</span>
              {x.mends > 0 ? <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: phone ? 20 : "var(--fs-title)" }}><Glyph name="health" size={phone ? 20 : 34} />+{x.mends}</span> : <span data-words="rules" style={{ fontSize: phone ? 14 : 18 }}>{x.words}</span>}
            </ActionButton>
          ))}
        </div>
      </Told>
      {last && <p data-words="story" style={{ position: "absolute", left: 0, right: 0, bottom: phone ? 94 : 206, margin: 0, textAlign: "center", fontSize: phone ? 15 : 22, lineHeight: 1.6 }}><span style={PLATE}>{LAST_NIGHT.says}</span></p>}
      <Bar {...props} />
    </div>
  );
}

type Uses = At<"event">["choices"][number]["pays"];
/** What is counted, large over its words. */
const SUMS: Readonly<Record<string, { readonly glyph: "gold" | "health"; readonly sign: "+" | "−" }>> = { pay: { glyph: "gold", sign: "−" }, gold: { glyph: "gold", sign: "+" }, hurt: { glyph: "health", sign: "−" }, heal: { glyph: "health", sign: "+" } };
/** His list, small: a line of it is underlined, or crossed off. */
const Listed = ({ by, h }: { readonly by: "upgrade" | "remove"; readonly h: number }) => (
  <svg aria-hidden="true" width={h * 0.8} height={h} viewBox="0 0 16 20" shapeRendering="crispEdges"><path d="M0 0H16V20H0Z" fill="var(--ink)" /><path d="M1 1H15V19H1Z" fill="var(--game-list)" /><path d="M3 4H12M3 7H10M3 16H11" stroke="var(--game-kerb)" /><path d="M3 11H12" stroke="var(--game-kerb)" strokeWidth="2" />{by === "upgrade" ? <path d="M2 13.500H14" stroke="var(--game-red)" /> : <path d="M2 11H14" stroke="var(--game-red)" />}</svg>
);
/** One side of a trade in its words, with the card or the artifact it is about under them. */
const Side = (props: { readonly of: Uses; readonly small: boolean }) => props.of.map((u, i) => {
  const id = String(u["id"]);
  return (
    <span key={i} className="col" style={{ alignItems: "center", gap: 8, flex: 1 }}>
      {SUMS[u.v] !== undefined && <span className="display" aria-label={words.words([u])} style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", fontSize: props.small ? 24 : 40, lineHeight: 1.1, ...(SUMS[u.v]!.sign === "−" ? { color: "var(--focus)" } : {}) }}><Glyph name={SUMS[u.v]!.glyph} size={props.small ? 20 : 32} />{SUMS[u.v]!.sign}{SUMS[u.v]!.glyph === "gold" ? "$" : ""}{String(u["n"])}</span>}
      {(u.v === "upgrade" || u.v === "remove") && <Listed by={u.v} h={props.small ? 52 : 84} />}
      {SUMS[u.v] === undefined && !(props.small && u.v === "card") && <span style={{ fontSize: props.small ? 15 : "var(--fs-lg)" }}>{words.words([u])}</span>}
      {u.v === "card" && <Card face={faceOf(id, Number(u["up"] ?? 0), 3000 + i)} w={props.small ? 112 : 150} h={props.small ? 144 : 210} zone="event" tips kindWord={false} />}
      {u.v === "piece" && <><Art artKey={`relic/${id}`} w={props.small ? 64 : 96} h={props.small ? 64 : 96} style={{ width: props.small ? 64 : 96, height: props.small ? 64 : 96 }} fit="contain" /><span data-words="rules" style={{ fontSize: props.small ? 14 : 18 }}>{words.artifactWords(id)}</span></>}
    </span>
  );
});

/** Beside what can be done in an elevator: he, and whoever is in it; and how wide that is. */
const INSIDE = { x0: 104, x1: 264 } as const, LIFT = { desk: 0.42, phone: 0.3 } as const;
export function EventPage(props: Props) {
  const { box: { size: { w, h } } } = props, page = placeOf(props.model, "event"), him = looksOf(props.model), phone = useForm() === "phone", [chosen, choose] = useState<string | null>(null);
  const story = page === null ? undefined : EVENTS[page.id];
  if (page === null || story === undefined || him === null) return null;
  const top = barOf(phone), wide = Math.round(w * LIFT[phone ? "phone" : "desk"]), pad = phone ? 12 : 32;
  return (
    <div style={{ position: "absolute", inset: 0, background: "var(--ground)" }}>
      <div style={{ position: "absolute", left: 0, top }}><Elevator holds={page.id} chosen={chosen} him={him} w={wide} h={h - top} part={INSIDE} /></div>
      <Bar {...props} />
      <div data-region="event" className="col" style={{ position: "absolute", left: wide, right: 0, top, bottom: 0, padding: `0 ${pad}px`, boxSizing: "border-box", alignItems: "center", justifyContent: "center" }}>
        <Fitted room={h - top - (phone ? 12 : 48)} gap={phone ? 8 : 24}>
          <div style={{ textAlign: "center" }}>
            <h1 className="display" style={{ fontSize: phone ? 24 : "var(--fs-title)", lineHeight: 1.1, margin: 0 }}>{words.name(page.id)}</h1>
            <p data-words="story" style={{ margin: phone ? "2px 0 0" : "14px auto 0", maxWidth: 640, fontSize: phone ? 15 : "var(--fs-lg)", lineHeight: 1.3 }}><span style={{ display: "grid", placeItems: "center" }}><span style={{ gridArea: "1 / 1", visibility: chosen === null ? undefined : "hidden" }}>{story.says}</span>{chosen !== null && <span role="status" style={{ gridArea: "1 / 1" }}>{story.then[chosen]}</span>}</span></p>
          </div>
          <div data-region="choices" className="row" style={{ width: w - wide - 2 * pad, gap: phone ? 10 : 18, justifyContent: "center", alignItems: "stretch", flexWrap: "nowrap" }}>
            {page.choices.map((c) => <Choice key={c.id} at={`choose:${c.id}`} word={story.named[c.id] ?? c.id} shut={c.shut} faint={chosen !== null && chosen !== c.id} onTake={() => choose(c.id)}><span className={phone ? "row" : "col"} style={{ alignSelf: "stretch", alignItems: phone ? "flex-start" : "center", gap: phone ? 16 : 8, flexWrap: "nowrap" }}><Side of={c.pays} small={phone} /><Side of={c.gives} small={phone} /></span></Choice>)}
          </div>
          <span style={{ visibility: chosen === null ? undefined : "hidden" }}><GoOn at="leave" word="WAIT IT OUT" /></span>
        </Fitted>
      </div>
      <UndoButton style={{ position: "absolute", ...CORNER[phone ? "phone" : "desk"] }} />
    </div>
  );
}

/** Between two cities: the bus at night, and he in its window. */
export function SeamPage(props: Props) {
  const { box: { size: { w, h } } } = props, page = placeOf(props.model, "seam"), him = looksOf(props.model), phone = useForm() === "phone";
  if (page === null || him === null) return null;
  const owner = GROUPS[props.model.obs?.chart.boss ?? ""]?.foes[0] ?? "";
  return (
    <div data-region="seam">
      <Told w={w} h={h} top={barOf(phone)} right={<Way at="on" />} picture={(w, h) => <BusWindow w={w} h={h} him={him} along={props.model.obs?.own.along ?? []} speaks={owner} part={phone ? LOW_BUS : undefined} />}>
        <h1 className="display" style={{ margin: 0, fontSize: phone ? 17 : "var(--fs-xl)", lineHeight: 1.1 }}>{WAY.seam} to {DAYS[props.model.obs?.act ?? 1]}</h1>
        <p style={{ margin: 0 }}>{PEOPLE[owner]?.name}: "{MENTORS[(props.model.obs?.act ?? 1) - 1]}"{him.slippers === true && <><br />{FIRST_RIDE[him.gear.feet === undefined ? "slippers" : "shoes"]}</>}{RIDES[props.model.obs?.act ?? 0] !== undefined && <><br />{RIDES[props.model.obs!.act]}</>}</p>
        {page.mends > 0 && <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: phone ? 16 : "var(--fs-lg)" }}><Glyph name="health" size={phone ? 18 : 24} />The ride gives you {page.mends} patience back</span>}
      </Told>
      <Bar {...props} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// The end, and what a drawer holds.

/** How wide what is told of the end is, beside the last picture. */
const TOLD = { desk: 430, phone: 318 } as const;
/** So many of them are told by name under the picture; the others are round the back. */
const NAMED = { desk: 10, phone: 4 } as const;

export function EndPage(props: Props) {
  const { model: m, box: { size: { w, h } } } = props, phone = useForm() === "phone", form = phone ? "phone" : "desk", [home, goHome] = useState(false);
  const page = placeOf(m, "end"), him = looksOf(m);
  if (page === null || m.obs === null || him === null) return null;
  const end = ENDINGS[page.won ? "won" : "lost"];
  const mows = page.won ? m.obs.own.signed.toReversed() : [];
  // Whoever one remembers is told first: the last one at the top, the first one, and those who came along to the end.
  const top = GROUPS[m.obs.chart.boss]?.foes[0], first = m.obs.own.signed.find((who) => PEOPLE[who]?.rung === "owner");
  const named = [...new Set([...[top, first].filter((x) => x !== undefined), ...m.obs.own.along, ...mows])].filter((x) => mows.includes(x)).slice(0, NAMED[form]), more = mows.length - named.length;
  const wide = w - TOLD[form], under = !page.won ? 0 : phone ? 54 : 96;
  // From the last city to his own bed there is one more ride (letter 714, 2026-12-27). Who drives has signed, and is no owner.
  const { drives, says } = homeRide([...new Set(m.obs.own.signed)].filter((who) => PEOPLE[who]?.rung !== "owner" && !m.obs!.own.along.includes(who)), turnOf(m.obs));
  if (page.won && !home && drives !== undefined)
    return (
      <div data-region="ending" style={{ position: "absolute", inset: 0, background: "var(--ground)" }}>
        <Told w={w} h={h} right={<UiButton control="home" onClick={() => goHome(true)} style={{ minHeight: phone ? 44 : 52 }}>GO ON</UiButton>} picture={(w, h) => <BusHome w={w} h={h} him={him} drives={drives} others={[...new Set([...m.obs!.own.along, ...m.obs!.own.signed.toReversed()])].filter((who) => who !== drives).slice(0, 3)} part={phone ? LOW_BUS : undefined} />}>
          <h1 className="display" style={{ margin: 0, fontSize: phone ? 17 : "var(--fs-xl)", lineHeight: 1.1 }}>{WAY.home}</h1>
          <p style={{ margin: 0 }}>{inSentence(drives)} drives. "{says}"</p>
        </Told>
      </div>
    );
  const lostTo = m.obs.act > 1 ? metAt(m.obs, m.obs.chart.stops.find((s) => s.id === m.obs!.chart.at) ?? m.obs.chart.stops[0]!)[0] : undefined;
  return (
    <div data-region="ending" style={{ position: "absolute", inset: 0, background: "var(--ground)" }}>
      <div style={{ position: "absolute", left: 0, top: 0 }}>{page.won ? <LastPicture w={wide} h={h - under} him={him} mows={mows} /> : lostTo !== undefined ? <GivenIn town={townOf(m.obs)} beaten={lostTo} w={wide} h={h} him={him} part={GIVEN_IN} /> : <Room at="5:00" w={wide} h={h} him={him} mows={[]} part={ENDS} />}</div>
      {under > 0 && <p data-region="mows" data-words="story" style={{ position: "absolute", left: 0, bottom: 0, width: wide, height: under, margin: 0, boxSizing: "border-box", padding: phone ? "0 10px" : "0 32px", display: "grid", alignContent: "center", textAlign: "center", textWrap: "balance", fontSize: phone ? 15 : 20, lineHeight: 1.3 }}><span><b>On the lawn:</b> {named.map((id) => PEOPLE[id]?.name).join(", ")}{more > 0 && `, and ${more} more round the back`}.</span></p>}
      <div className="col" style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: TOLD[form], boxSizing: "border-box", padding: phone ? "50px 8px 8px" : 24, alignItems: "center", justifyContent: "center", gap: phone ? 6 : 16, overflowY: "auto" }}>
        <p data-words="story" style={{ margin: 0, textAlign: "center", textWrap: "balance", fontSize: phone ? 14 : "var(--fs-lg)" }}>{page.won ? wonBy(mows.length, m.obs.difficulty === "hard", m.obs.own.biggest) : farOf(m.obs.act, cityName(cityOf(m.obs.chart)), m.obs.own.signed.length)}<br />{"father" in end && top === "father" ? end.father : end.says}</p>
        <EndingParts title={end.title} />
      </div>
      {m.shell.undoDepth > 0 && <UndoButton style={{ position: "absolute", ...CORNER[phone ? "phone" : "desk"] }} />}
    </div>
  );
}

/** Both sides of the last pictures are bare wall by a few dots, which may go to make them larger. */
const ENDS = { x0: 3, x1: 372 } as const, GIVEN_IN = { x0: 88, x1: 368, y0: 0, y1: 226 } as const;
/** How long the two of them laugh before she picks up the tag, and how long the two photographs' faces are side by side, ms. */
const LAUGHS = 6500, LOOKS = 9500;
/**
 * The last picture, and once in it the tag she picks up from the night table: the one place where the first day's face
 * and today's are seen together (letter 692). Then it is Saturday again for as long as he likes.
 */
function LastPicture(props: { readonly w: number; readonly h: number; readonly him: Looks; readonly mows: readonly string[] }) {
  const [tag, setTag] = useState(false);
  useEffect(() => {
    const waits = [setTimeout(() => setTag(true), LAUGHS), setTimeout(() => setTag(false), LAUGHS + LOOKS)];
    return () => waits.forEach(clearTimeout);
  }, []);
  return tag ? <Tag {...props} /> : <Room at="11:40" {...props} part={ENDS} />;
}

export const DeckDrawer = ({ model: { obs } }: Props) => (obs === null ? null : <TheList deck={obs.deck} crossed={obs.own.crossed} zone="deck" />);
/** A pile of the fight, in no order. */
export const pileOf = (which: "draw" | "gone") => (props: Props) => {
  const f = props.model.view?.moment?.fight as Fight | undefined;
  return f === undefined ? null : <Pile cards={f.cards.filter((c) => f[which === "gone" ? "used" : which].includes(c.uid))} zone={which} />;
};
