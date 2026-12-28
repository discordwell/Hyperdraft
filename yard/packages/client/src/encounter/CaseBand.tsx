// The case band (ui-v2 D9 to D11, ui-v2-additions sections 2 and 3; audit 5.3
// C2), one panel at the top left in place of the title block, the turn track
// and the row of worded step cards. The owner, 2026-12-04 (BRIEF 5.4): "there
// are way too many words", "I don't want a timer", and each case says whether
// its steps go "concurrently or ... in parallel". The beats go left to right
// with a chevron between them; a beat of several steps is one tray, its tiles
// joined by "+"; a tile is its symbols and pips, named only while it is open; a
// Defeat is a man on the floor with its enemy's face; a filled step is stamped yellow.
// After the beats: the optional step, dashed; the rival's meter; and the fist, once
// the last wave is in. A press on a step that takes symbols puts it first with
// everything that comes, and a card dropped on one lies there (`pressed`). Every
// word a step used to print is its tooltip (hover, long-press, focus) and its accessible name.
// The words build (BUILD-WORDS W7, 2026-12-09): the optional step is a dotted
// frame with its pay drawn inside it, and the rival's track is drawn red, with
// the runner's face on it and what it costs at its end.

import type { CardSymbol, CardUid, EndTurnPlan, Game, StepKey } from "@yard/core";
import { EVERYTHING, SYMBOLS } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { Fragment, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Store } from "../shared/app/store.ts";
import { firstKey } from "../shared/session/first.ts";
import type { Spot } from "./places.ts";
import { nowKey, stepAt, useInHand } from "./places.ts";
import { tearsAhead, tearsOf } from "./asked.ts";
import { CARD_SYMBOL, words } from "../shared/theme/symbols.ts";
import { EnemyFace, PersonFace } from "../shared/ui/Face.tsx";
import { Drawing, Fist, Pips, Sym } from "../shared/ui/Sym.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { tapScale, useTapPad } from "../shared/ui/TapPad.tsx";
import { PHONE, useForm } from "../shared/layout/phone.ts";
import { useTextPx } from "../shared/theme/text.ts";
import { closedAt } from "../shared/layout/closed.ts";
import { BAND } from "../shared/layout/encounter.ts";
import { Art } from "../shared/ui/Art.tsx";
import { Plus } from "../shared/ui/card/Name.tsx";
import { CAST } from "../assets/cast.ts";
import type { Band, ComingRewrite, TabPart, Tile, Way } from "./band.ts";
import { stepsOf } from "./beats.ts";
import { bandOf } from "./band.ts";
import { signed } from "./chips.ts";
import { STANDS, fxOf } from "./fx/fx.ts";
import type { EncounterModel } from "./model.ts";
import { ruleDrawing } from "./rule-things.ts";
import type { LaidThen } from "./laid.ts";
import { useLaid } from "./laid.ts";
import { CostsTomorrow } from "./Slept.tsx";
import { COSTS_TOMORROW, wakesHim } from "./twice.ts";
import { UnderFile } from "./Says.tsx";
import { at } from "./place.ts";
import { CoinSlot } from "./CoinSlot.tsx";
import { FoundSlip, foundSoFar, strip } from "./Found.tsx";
import { chipBox } from "./LineBubble.tsx";

/**
 * `rewrites`: the steps a coming move rewrites, each with how many more symbols it will take (its tile wears a dashed
 * pencil and the count; screen look 3, defect 9) and the symbol that stops him who does it; next turn's in grey.
 */
export function CaseBand(props: { readonly m: EncounterModel; readonly preview: EndTurnPlan | null; /** What the page would make of him any symbol goes on (laid.ts). */ readonly laidThen?: LaidThen | null; /** The next press closes the case with its optional step not filled (targeting.ts `leftBehind`). */ readonly leaves?: boolean; readonly reduced?: boolean; readonly rewrites?: ReadonlyMap<string, ComingRewrite> }) {
  const store = useStore();
  const fx = fxOf(store);
  useSyncExternalStore(fx.subscribe, fx.getVersion, fx.getVersion);
  const { enc, pv, layout, obs } = props.m;
  const laid = useLaid(props.m, props.laidThen ?? null);
  const band = bandOf(enc, { laid, shown: pv.beats, meter: pv.meter, landing: (k) => fx.incoming(k), ahead: fx.optionalAhead(), preview: props.preview?.landing ?? null, ...(enc.given === undefined ? {} : { given: new Set(store.currentSession()?.plan([], false, {})?.landing.steps.map((x) => x.step)) }), ...(props.laidThen == null ? {} : { put: props.laidThen.put, owes: props.laidThen.owes }), meterNext: props.preview?.meter ?? null, leaves: props.leaves === true, meanings: obs.run.flagMeanings, title: store.currentSession()?.caseTitle(obs) ?? null });
  return (
    <>
      {/* The strip the panel and its tabs stand in: no drawing of its own (the band stands on the picture). */}
      <div data-region="case-band" style={at(layout.caseBand, { pointerEvents: "none" })} />
      <BandPanel m={props.m} band={band} reduced={props.reduced === true} rewrites={props.rewrites ?? new Map()} />
    </>
  );
}

/** How large a step's name is set at u = 1, at the normal size of the words. */
const NAME = 16;

function BandPanel(props: { readonly m: EncounterModel; readonly band: Band; readonly reduced: boolean; readonly rewrites: ReadonlyMap<string, ComingRewrite> }) {
  const { m, band, reduced } = props;
  const store = useStore();
  const snap = useSnap();
  const fx = fxOf(store);
  const u = m.layout.u;
  const box = m.layout.band;
  const ref = useRef<HTMLDivElement>(null);
  // A band wider than the screen allows is drawn smaller, never taller (as a row of intent chips is).
  const [fit, setFit] = useState(1);
  // On a phone a band drawn so small that its open steps' names would be under the text floor draws them nameless (a
  // name is its step's words' title, read by a hold), and fits its width again. Kept for the band's shape, so the
  // wider fit never brings the names back to shrink it again (unit hermark-phone, verify r1: names at 6.4 to 9.5 px).
  const phone = useForm() === "phone";
  const shape = `${band.beats.map((b) => b.tiles.map((t) => `${t.key}${t.name === null ? "" : "n"}`).join("+")).join(">")}|${band.optional?.key ?? ""}`;
  const [nameless, setNameless] = useState<string | null>(null);
  const named = !(phone && nameless === shape);
  // The steps' names as large as he has the words, and a pixel less each time while they alone make the band too wide:
  // larger words never draw its signs smaller.
  const most = useTextPx()(NAME), asked = `${shape}@${most}@${box.w}`;
  const [less, setLess] = useState<{ readonly asked: string; readonly px: number } | null>(null);
  const px = less?.asked === asked ? less.px : most;
  // Before anything on it is drawn smaller there are fewer things on it: a step that waits says how many it takes with a
  // number and not with a ring for each, and those that open together stand close. Regression (a first player's evening,
  // 2026-12-24): the last case's eight signs were drawn at half their size, the names of the open steps 9 px high.
  const [close, setClose] = useState<string | null>(null);
  const folded = close === asked;
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return;
    const names = named && el.querySelector(".enc-tile-name") !== null;
    const k = Math.min(1, box.w / Math.max(1, el.offsetWidth));
    if (k < 1 && !folded && band.beats.some((b) => b.state === "locked")) {
      setClose(asked);
      return;
    }
    if (names && k < 1 && px > NAME) {
      setLess({ asked, px: Math.max(NAME, px - 1) });
      return;
    }
    if (names && phone && (px - 0.5) * u * k < PHONE.text - 0.01) {
      setNameless(shape);
      return;
    }
    if (Math.abs(k - fit) > 0.001) setFit(k);
  });
  const tip = useTip(band.tip, { reduced });
  const hand = useInHand(m);
  // Held over the man it is thrown at, the card that tears the case up shows what could come off it, and no step says that it goes there.
  const ahead = tearsAhead(store.currentSession(), m, hand?.held ?? null);
  const tears = tearsOf(m) ?? ahead;
  // With one step left there is nothing to put first, and no step says that a press does.
  const more = [...stepsOf(m.enc.beats), ...(m.enc.optional === null ? [] : [m.enc.optional])].filter((x) => store.isLegal(firstKey(x.key))).length > 1;
  const tile = (t: Tile, joins: readonly Join[]) => {
    const spot = ahead !== null ? undefined : hand?.places.get(stepAt(t.key));
    const n = tears?.from.find((x) => x.step === t.key)?.n ?? 0;
    return <TileView key={t.key} t={t} folded={folded && t.state === "locked"} joins={joins} m={m} reduced={reduced} stamp={fx.stampOf(t.key)} takes={fx.takes(t.key)} spot={spot} hot={(hand?.held?.zone === "spend" || hand?.held?.zone === "now") && (hand.held.step ?? hand.held.deed) === t.key} marks={n === 0 && spot === undefined && more && store.isLegal(firstKey(t.key))} wakes={wakesHim(m.enc, snap.staging.spend)} tears={n} rewritten={fx.seen.rewritten.has(t.key)} coming={props.rewrites.get(t.key)} named={named} press={pressed(store, hand?.uid ?? null, t.key, spot, n)} />;
  };
  // The case closing: this is its file, and it slides out of its corner to the middle of the table.
  const out = fx.closed()?.file ?? 0;
  const file = closedAt(m.layout.backdrop, store.getSnapshot().mode === "guided").file;
  const [wide, high] = [ref.current?.offsetWidth ?? 1, ref.current?.offsetHeight ?? 1];
  const large = fit + (Math.min(file.w / wide, file.h / high) - fit) * out;
  const moved = { x: (file.x + (file.w - wide * large) / 2 - box.x) * out, y: (file.y + (file.h - high * large) / 2 - box.y) * out + fx.given() };
  /** The join before this beat. */
  const then = (beat: number): Join => (band.beats[beat]?.waits === true ? "turn" : "chevron");
  const told = foundSoFar(band, store.currentSession()?.filled(m.enc.case.id) ?? []);
  return (
    <>
    {/* It hangs under the band in its corner, and is gone with it. */}
    {out === 0 && <FoundSlip told={told} since={(k) => fx.sinceStamp(k)} panel={ref} room={strip(m)} health={m.layout.health} signs={m.layout.chips.map((c) => chipBox(c, u))} fit={fit} u={u} phone={phone} reduced={reduced} />}
    <div
      ref={ref}
      data-band="true"
      className="enc-case"
      role="group"
      aria-label={band.name}
      {...tip}
      // Its own tooltip (the case's name and its beats in words) opens only on the panel's own edge, not over a tile: a
      // pointer entering or a finger pressing a tile is the tile's.
      onPointerEnter={(e) => e.target === e.currentTarget && tip.onPointerEnter(e)}
      // On a phone a join between steps takes no press of its own: a hold there reads the panel (verify r1, WebKit: a hold
      // at the band's middle, on a join, opened nothing).
      onPointerDown={(e) => (e.target === e.currentTarget || (phone && e.target instanceof Element && e.target.closest(".enc-join") !== null)) && tip.onPointerDown(e)}
      // On a phone the panel, its words read by a hold on its edge, is drawn a tap tall however small it is fitted (mend r1:
      // the last act's band beside the kit's bar at 750 by 340 drew 42 tall).
      style={{ ...({ "--u": `${u}px`, "--name": px, "--over": `${box.y + BAND.pad * u}px` } as CSSProperties), ...tapScale(fit), position: "absolute", left: box.x, top: box.y, translate: moved.x === 0 && moved.y === 0 ? undefined : `${moved.x}px ${moved.y}px`, transform: large !== 1 ? `scale(${large})` : undefined, transformOrigin: "0 0", zIndex: out > 0 ? "var(--z-flight)" : "var(--z-live)", ...(phone ? { minHeight: PHONE.tap / fit } : {}) }}
    >
      {band.beats.map((b, bi) => (
        <Fragment key={bi}>
          {bi > 0 && <Joiner sym={then(bi)} done={band.beats[bi - 1]!.state === "done"} u={u} reduced={reduced} />}
          {b.tiles.length === 1 ? (
            <div className="enc-beat" data-beat={bi} data-beat-state={b.state} data-folded={folded && b.state === "locked" ? "true" : undefined}>
              {tile(b.tiles[0]!, bi < band.beats.length - 1 ? [then(bi + 1)] : [])}
            </div>
          ) : (
            <div className="enc-beat enc-tray" data-beat={bi} data-beat-state={b.state} data-tray="true" data-folded={folded && b.state === "locked" ? "true" : undefined}>
              {b.tiles.map((t, ti) => (
                <Fragment key={t.key}>
                  {ti > 0 && <Joiner sym={b.any ? "or" : "plus"} done={false} u={u} reduced={reduced} />}
                  {tile(t, [b.any ? "or" : "plus", ...(bi < band.beats.length - 1 ? [then(bi + 1)] : [])])}
                </Fragment>
              ))}
            </div>
          )}
        </Fragment>
      ))}
      {band.optional !== null && (
        <>
          <span className="enc-gap" aria-hidden="true" />
          {band.optional.state === "done" ? (
            <div className="enc-beat enc-optional" data-optional-beat="true" data-done="true">
              <TileView t={band.optional} m={m} reduced={reduced} stamp={fx.stampOf(band.optional.key)} takes={false} rewritten={false} optional named={named} press={pressed(store, null, band.optional.key, undefined, 0)} />
            </div>
          ) : (
            <OpenOptional t={band.optional} m={m} reduced={reduced} named={named} />
          )}
        </>
      )}
      <UnderFile key={m.enc.case.id} m={m} tabs={band.beats.some((b) => b.tiles.some((t) => t.tab.length > 0))} fit={fit} reduced={reduced} />
      {band.meter !== null && (
        <>
          <span className="enc-or" aria-hidden="true" />
          <Meter meter={band.meter} act={m.act} u={u} reduced={reduced} />
        </>
      )}
      {band.fist !== null && (
        <>
          <span className="enc-or" aria-hidden="true" />
          <FistTile fist={band.fist} u={u} reduced={reduced} />
        </>
      )}
    </div>
    </>
  );
}

/**
 * What a press on a step does. A symbol comes off it, or a card an open choice asks for goes on it, while one of those is
 * asked; a card he has raised goes there, or home where the step has no use for it, which then shakes its head; and with
 * nothing raised the step goes first with all that comes, or, pressed again, no more. One that takes no symbols has only
 * its panel to show.
 */
function pressed(store: Store, uid: CardUid | null, key: Tile["key"], spot: Spot | undefined, tears: number): () => void {
  if (tears > 0) return () => void store.press(`chooseStep:${key}`);
  if (spot?.goes.zone === "now") return () => void store.press(nowKey(uid!, key));
  if (store.getSnapshot().selected !== null)
    return () => {
      if (spot !== undefined) return store.stage(uid!, spot.goes.step ?? null);
      store.refuse(null);
      store.select(null);
    };
  return () => (store.isLegal(firstKey(key)) ? store.markFirst(key) : store.inspect({ kind: "step", key }));
}

/** What a step's words say of that press, and its key: once it is first, the sign on it says so. */
const puts = (first: boolean): Partial<TipWords> => ({ key: "O", ...(first ? {} : { press: "Press it and it goes first." }) });

/** A join between steps: "then" between beats ("turn": to one that opens as a turn starts), "together" inside a tray, "or" where any one of them is enough. */
type Join = "chevron" | "turn" | "plus" | "or";

const joinWords = (j: Join): TipWords =>
  j === "or" ? { title: "Any one", line: "Any one of these is enough." } : j === "turn" ? { title: words("chevron").title, line: "The next step opens the turn after this one is done." } : words(j);

/**
 * A join's words, which on a phone its steps carry: a join is drawn a glyph's size between two steps, and a press of
 * a tap's size there would take the steps' own (DESIGN 1.1 sizes). Each step says the joins it stands in.
 */
function joinLines(joins: readonly Join[]): string {
  return joins.map(joinWords).map((w) => `${w.title}: ${w.line}`).join(" ");
}

/** A chevron between beats (yellow once the beat before it is done), a "+" between a tray's tiles, or the word "or", its words on hover. */
function Joiner(props: { readonly sym: Join; readonly done: boolean; readonly u: number; readonly reduced: boolean }) {
  const tip = useTip(joinWords(props.sym), { reduced: props.reduced, focusable: false });
  const phone = useForm() === "phone";
  return (
    <span className="enc-join" data-join={props.sym} data-done={props.done ? "true" : undefined} {...(phone ? { "aria-hidden": true } : tip)}>
      {props.sym === "or" ? <span className="display" style={{ fontSize: 19 * props.u }}>or</span> : <Sym name={props.sym === "turn" ? "chevron" : props.sym} size={16 * props.u} />}
    </span>
  );
}

/**
 * Under a step's pointer, after its words (Her Mark 4c, K4): the kit's piece it is worked with, by its picture and name,
 * and what gave it its start, each by its name (the exhibits on Serve the papers; BUILD-WORDS C8: no case card lists
 * them).
 */
function tileExtra(t: Tile, act: number): { readonly key: string; readonly node: ReactNode } | undefined {
  if (t.piece === null && t.startedBy.length === 0) return undefined;
  return {
    key: `${t.key}:${t.piece?.kind ?? ""}:${t.startedBy.join("|")}`,
    node: (
      <span className="tile-extra" data-tile-extra={t.key}>
        {t.piece !== null && (
          <span className="tile-extra-piece" data-tip-piece={t.piece.kind}>
            <span style={{ display: "inline-block", width: 28, height: 28 }}>
              <Art assetKey={t.piece.picture} act={act} fit="contain" />
            </span>
            {t.piece.name}
          </span>
        )}
        {t.startedBy.map((n) => (
          <span key={n} className="tile-extra-start" data-started-by={n}>
            From {n}
          </span>
        ))}
      </span>
    ),
  };
}

/** What a step was before somebody rewrote it: the pencil on it says so. Regression (a newcomer, 2026-12-28): he found another step where the next one had been, and nothing told him that it was that one. */
function wasBefore(game: Game, m: EncounterModel, key: StepKey): string {
  const def = game.content.cases[m.enc.case.id]?.beats.flatMap((b) => b.steps).find((s) => s.key === key);
  const goal = def?.goals.find((g) => g.goal === "symbols");
  if (def === undefined || goal === undefined) return "";
  const of = goal.accepts.length === SYMBOLS.length ? "any symbol" : goal.accepts.join(" or ");
  return `It has been rewritten. It was “${def.name}”: ${goal.count} of ${of}.`;
}

function TileView(props: { readonly t: Tile; /** It waits on a crowded band: a number for its rings. */ readonly folded?: boolean; readonly joins?: readonly Join[]; readonly m: EncounterModel; readonly reduced: boolean; readonly stamp: number; /** Symbols are on their way to it. */ readonly takes: boolean; /** It takes the card he has in hand. */ readonly spot?: Spot | undefined; /** A card held over it goes there when let go. */ readonly hot?: boolean; /** You mean to sleep on it, and a card spent now costs you that. */ readonly wakes?: boolean; /** A press puts it first. */ readonly marks?: boolean; /** So many symbols can be taken off it now, one a press. */ readonly tears?: number; readonly rewritten: boolean; readonly coming?: ComingRewrite | undefined; readonly optional?: boolean; readonly named?: boolean; /** What a press on it does; null where its frame takes the press. */ readonly press: (() => void) | null }) {
  const { t, m } = props;
  const { game } = useStore();
  const u = m.layout.u;
  const extra = tileExtra(t, m.act);
  // On a phone a step says the joins it stands in (`joinLines`).
  const joins = useForm() === "phone" && props.joins !== undefined && props.joins.length > 0 ? joinLines(props.joins) : "";
  const comes = t.state === "done" ? null : (props.coming?.says ?? null);
  // What goes of it as this turn ends: a step that fills first keeps all of it.
  const taken = props.coming?.later === true ? undefined : props.coming?.empties;
  const goes = t.state !== "open" || t.ghostDone ? 0 : taken === "all" ? EVERYTHING : (taken ?? 0) + t.ebbs;
  // While he means to sleep on it, the first card on the case costs him that, and a step that would take it says so.
  const wakes = props.wakes === true && props.spot !== undefined && props.spot.goes.zone !== "now";
  const line = [wakes ? COSTS_TOMORROW : "", t.tip.line, props.rewritten && t.state !== "done" ? wasBefore(game, m, t.key) : "", comes, joins].filter((x) => x !== null && x !== "").join(" ");
  const said = { ...t.tip, line, ...(props.marks === true ? puts(m.enc.first === t.key) : {}) };
  // A tile opens its panel when tapped; its words open on a hold (DESIGN 1.1 rule 2).
  const tip = useTip(extra === undefined ? said : { ...said, extra }, { reduced: props.reduced, acts: true });
  const { press } = props;
  const first = m.enc.first === t.key;
  const optional = props.optional === true;
  const lost = t.life?.lost === true;
  const tone = lost ? "lost" : t.over ? "over" : t.state === "done" ? "done" : t.state === "open" ? "now" : "wait";
  // A step drawn under a tap's height (a crowded band fits its width) is pressed as a tap on a phone (.enc-tile is positioned).
  const pad = useTapPad(true);
  // Where steps are paid for by a press on them, one that fills keeps the width it had: the steps after it, and their
  // presses, stay where the hand is.
  const el = useRef<HTMLDivElement>(null);
  const sold = (m.enc.mech?.["case"] as CaseView | undefined)?.sale !== undefined;
  const [wide, setWide] = useState(0);
  useLayoutEffect(() => {
    if (sold && t.state !== "done" && el.current !== null && el.current.offsetWidth > wide) setWide(el.current.offsetWidth);
  });
  return (
    <div
      ref={el}
      className="enc-tile"
      data-step-key={t.key}
      data-optional={optional ? "true" : undefined}
      data-current={t.state === "open" ? "true" : undefined}
      data-filled={t.state === "done" ? "true" : undefined}
      data-tone={optional && t.state !== "done" ? "optional" : tone}
      data-takes={props.takes ? "true" : undefined}
      data-lit={props.spot === undefined ? undefined : "true"}
      data-strong={props.spot?.strong === true ? "true" : undefined}
      data-hot={props.hot === true ? "true" : undefined}
      data-tears={props.tears !== undefined && props.tears > 0 ? props.tears : undefined}
      data-ghost-done={t.ghostDone ? "true" : undefined}
      data-step-piece={t.piece?.kind}
      data-started={t.startedBy.length > 0 ? t.startedBy.length : undefined}
      data-first={first ? "true" : undefined}
      {...(press === null
        ? {}
        : {
            role: "button",
            "aria-pressed": first,
            "aria-label": t.label,
            ...tip,
            onClick: press,
            onKeyDown: (e: KeyboardEvent) => {
              if (e.key !== "Enter") return;
              e.stopPropagation();
              press();
            },
          })}
      style={{ ...(props.takes ? { scale: String(STANDS), zIndex: 2 } : {}), ...(t.state === "done" && props.stamp !== 1 ? { transform: `scale(${props.stamp})`, zIndex: 2 } : {}), ...(t.state === "done" && wide > 0 ? { minWidth: wide } : {}) }}
    >
      {lost ? (
        <EnemyFace enemy={t.life!.rises} act={m.act} size={34 * u} />
      ) : t.state === "done" && !t.over ? (
        <Sym name="tick" size={26 * u} />
      ) : (
        <>
          {t.name !== null && props.named !== false && <div className="enc-tile-name display">{t.name}</div>}
          <div className="enc-ways">
            {t.ways.map((w, i) => (
              <Fragment key={i}>
                {i > 0 && <span className="enc-way-or" aria-hidden="true" />}
                <WayView w={w} m={m} step={t.key} goes={goes} folded={props.folded === true} reduced={props.reduced} />
              </Fragment>
            ))}
          </div>
        </>
      )}
      {wakes && <CostsTomorrow u={u} step />}
      {t.asks && <span className="enc-tile-asks" data-asks="true" aria-hidden="true" />}
      {/* Rule 193: the step wears the kit's piece it is worked with, in its corner, filled or not (K4). */}
      {t.piece !== null && (
        <span className="enc-tile-piece" data-tile-piece={t.piece.kind} aria-hidden="true" style={{ width: 22 * u, height: 22 * u }}>
          <Art assetKey={t.piece.picture} act={m.act} fit="contain" />
        </span>
      )}
      {/* The relic of yours whose symbols stand on it as the case opens, or are penciled in there, while it is news. */}
      {t.piece === null && t.startRelic !== null && m.enc.turn <= 1 && t.state !== "done" && (
        <span className="enc-tile-piece" data-tile-relic={t.startRelic} aria-hidden="true" style={{ width: 24 * u, height: 24 * u }}>
          <Art assetKey={`relic/${t.startRelic}`} act={m.act} fit="contain" />
        </span>
      )}
      {props.coming !== undefined && t.state !== "done" ? (
        // What somebody does to it as this turn ends, or in grey the turn after: how many of its circles he empties, or the
        // dashed pencil and how many more the step will take, and the card to give him for it.
        <span className="enc-tile-mark enc-tile-coming" data-rewrite-coming={props.coming.n === null ? "" : signed(props.coming.n)} data-empties={props.coming.empties} data-against={props.coming.against ? "true" : undefined} data-later={props.coming.later ? "true" : undefined} data-stop={props.coming.stop ?? undefined} aria-hidden="true">
          {props.coming.empties !== undefined && (
            <>
              <Sym name="emptied" size={16 * u} />
              <span className="num">{props.coming.empties}</span>
            </>
          )}
          {(props.coming.n !== null || props.coming.empties === undefined) && <Sym name="rewrite" size={16 * u} />}
          {props.coming.n !== null && <span className="num">{signed(props.coming.n)}</span>}
          {props.coming.stop !== null && (
            <span className="enc-tile-stop">
              <Sym name={CARD_SYMBOL[props.coming.stop]} size={14 * u} />
            </span>
          )}
        </span>
      ) : (
        props.rewritten && (
          <span className="enc-tile-mark" data-rewritten="true" aria-hidden="true">
            <Sym name="rewrite" size={14 * u} />
          </span>
        )
      )}
      {/* What hangs under it, side by side: the cards put on it, then its tab. */}
      <span className="enc-foot">
        <PutHere step={t.key} m={m} u={u} />
        {!lost && t.state !== "done" && !t.over && t.tab.length > 0 && <Tab parts={t.tab} act={m.act} u={u} />}
        {!lost && t.state === "open" && typeof t.life?.left === "number" && (
          // The next to go, and what can still be dealt him before that.
          <span className="enc-tab enc-tab-life" data-life-left={t.life.left}>
            <Sym name="ko" size={18 * u} />
            <span className="num">{t.life.left}</span>
          </span>
        )}
      </span>
      {first && (
        <span className="enc-first" aria-hidden="true">
          <Sym name="first" size={18 * u} />
        </span>
      )}
      {press !== null && pad.node}
    </div>
  );
}

/**
 * The optional step while it is open: its tile and its pay are one button, which does what a press on any step does
 * (`pressed`). Not marked, it gets only what the case has no use for (rule 42) and the cards put on it by hand.
 */
function OpenOptional(props: { readonly t: Tile; readonly m: EncounterModel; readonly reduced: boolean; readonly named: boolean }) {
  const { t, m } = props;
  const store = useStore();
  const snap = useSnap();
  const first = m.enc.first === t.key;
  const hand = useInHand(m);
  const ahead = tearsAhead(store.currentSession(), m, hand?.held ?? null);
  const spot = ahead !== null ? undefined : hand?.places.get(stepAt(t.key));
  const u = m.layout.u;
  const wakes = wakesHim(m.enc, snap.staging.spend) && spot !== undefined && spot.goes.zone !== "now";
  const tip = useTip({ ...t.tip, ...(wakes ? { line: `${COSTS_TOMORROW} ${t.tip.line}` } : {}), ...puts(first) }, { reduced: props.reduced, acts: true });
  const pad = useTapPad(true);
  const torn = (tearsOf(m) ?? ahead)?.from.find((x) => x.step === t.key)?.n ?? 0;
  const press = pressed(store, hand?.uid ?? null, t.key, spot, torn);
  return (
    <div
      className="enc-beat enc-optional"
      role="button"
      data-optional-beat="true"
      data-control="optional-first"
      data-selected={first ? "true" : undefined}
      data-lit={spot === undefined ? undefined : "true"}
      data-strong={spot?.strong === true ? "true" : undefined}
      data-hot={(hand?.held?.step ?? hand?.held?.deed) === t.key ? "true" : undefined}
      data-fills={t.ghostDone ? "true" : undefined}
      data-leaves={t.leaves ? "true" : undefined}
      aria-pressed={first}
      aria-label={t.label}
      {...tip}
      onClick={press}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        e.stopPropagation();
        press();
      }}
      style={pad.style}
    >
      <TileView t={t} m={m} reduced={props.reduced} stamp={1} takes={fxOf(store).takes(t.key)} tears={torn} rewritten={false} optional named={props.named} press={null} />
      {wakes && <CostsTomorrow u={u} step />}
      {t.reward.length > 0 && (
        <span className="enc-pay" data-optional-pay="true">
          {t.reward.map((r, i) => (
            <Reward key={i} reward={r} u={u} />
          ))}
        </span>
      )}
      {pad.node}
    </div>
  );
}

/** The cards put on a step by hand, each a small picture at its foot until the turn ends. */
function PutHere(props: { readonly step: Tile["key"]; readonly m: EncounterModel; readonly u: number }) {
  const { spend, sent } = useSnap().staging;
  const here = spend.flatMap((uid) => (sent[uid] === props.step ? (props.m.faceOf(uid) ?? []) : []));
  if (here.length === 0) return null;
  return (
    <span className="enc-put" data-put={here.length} aria-hidden="true">
      {here.map((face, i) => (
        <span key={i}>
          <Art assetKey={`card/${face.card}`} act={props.m.act} />
          <Plus face={face} corner />
        </span>
      ))}
    </span>
  );
}

function WayView(props: { readonly w: Way; readonly m: EncounterModel; readonly step: string; /** So many of its circles are empty again once this turn is over. */ readonly goes: number; readonly folded: boolean; readonly reduced: boolean }) {
  const { w, m } = props;
  const u = m.layout.u;
  if (w.way === "defeat") {
    const person = w.cast === null ? null : (CAST[w.cast] ?? null);
    return (
      <span className="enc-ko" data-defeat={w.enemy} data-done={w.done ? "true" : undefined}>
        <Sym name="ko" size={46 * u} />
        <span className="enc-ko-face">{person !== null ? <PersonFace person={person} act={m.act} size={28 * u} /> : <EnemyFace enemy={w.enemy} act={m.act} size={28 * u} />}</span>
        {w.done && (
          <span className="enc-ko-done">
            <Sym name="tick" size={22 * u} />
          </span>
        )}
      </span>
    );
  }
  if (w.way === "laid") {
    const n = w.toGo ?? w.then;
    return (
      <span className="enc-way enc-laid" data-laid-to-go={w.toGo ?? ""} data-laid-then={w.then ?? undefined}>
        <Sym name="wild" size={24 * u} />
        <span className="display num" data-preview={w.toGo === null ? "true" : undefined}>{n}</span>
        {w.toGo !== null && w.then !== null && w.then !== w.toGo && (
          <span className="display num" data-preview="true">→ {w.then}</span>
        )}
      </span>
    );
  }
  if (w.way === "deed")
    return (
      <span className="enc-way enc-deed" data-deed={w.mark} data-missed={w.missed ? "true" : undefined}>
        <span className="enc-syms">
          {w.enemy !== null && <EnemyFace enemy={w.enemy} act={m.act} size={26 * u} />}
          {w.pic === undefined ? <span className="display" style={{ fontSize: `max(1em, ${16 * u}px)` }}>{w.mark}</span> : <Drawing svg={ruleDrawing(w.pic.pic)} size={24 * u} name={w.pic.pic} />}
          {w.pic?.n !== undefined && <span className="display num" style={{ fontSize: `max(1em, ${16 * u}px)` }}>{w.pic.n}</span>}
        </span>
        {w.count > 1 && <Pips count={w.count} placed={w.placed} ghost={w.ghost} label={`${w.placed} of ${w.count}${w.ghost > 0 ? `, ${w.ghost} more if you end now` : ""}`} scale={u} />}
      </span>
    );
  // Where a room's rule turns every card into wilds (its `now` says so), a step that takes anything shows the one they show.
  const wild = w.accepts.length === SYMBOLS.length && ((m.enc.mech?.["case"] as CaseView | undefined)?.now as { readonly wild?: true } | null | undefined)?.wild === true;
  return (
    <span className="enc-way">
      <span className="enc-syms">
        <Accepts accepts={wild ? ["wild"] : w.accepts} u={u} />
        <CoinSlot m={m} step={props.step} reduced={props.reduced} />
      </span>
      {props.folded ? (
        <span className="display num" data-pips={`${w.placed}/${w.count}`} role="img" aria-label={`${w.placed} of ${w.count}`} style={{ fontSize: `max(1em, ${18 * u}px)`, lineHeight: 1 }}>
          {w.count - w.placed}
        </span>
      ) : (
        <Pips count={w.count} placed={w.placed} ghost={w.ghost} owed={w.owed} goes={Math.min(props.goes, w.placed + w.ghost)} label={`${w.placed} of ${w.count}${w.ghost > 0 ? `, ${w.ghost} more if you end now` : ""}${w.owed > 0 ? `, ${w.owed} more when whoever you pinned it on falls` : ""}`} scale={u} />
      )}
    </span>
  );
}

/** The symbols a step takes, a thin slash between two it takes either of. */
function Accepts(props: { readonly accepts: readonly CardSymbol[]; readonly u: number }) {
  return (
    <span className="enc-syms" data-accepts={props.accepts.join(" ")}>
      {props.accepts.map((a, i) => (
        <Fragment key={a}>
          {i > 0 && <span className="enc-slash" aria-hidden="true" />}
          <Sym name={CARD_SYMBOL[a]} size={22 * props.u} />
        </Fragment>
      ))}
    </span>
  );
}

/** A step's on-fill as a paper tab of glyphs under its tile (ui-v2 D9): who leaves, who comes, what changes. */
function Tab(props: { readonly parts: readonly TabPart[]; readonly act: number; readonly u: number }) {
  const out: ReactNode[] = [];
  props.parts.forEach((p, i) => {
    out.push(<Sym key={`s${i}`} name={p.sym} size={18 * props.u} />);
    if (p.n !== undefined) out.push(<span key={`n${i}`} className="num enc-tab-n">{p.n}</span>);
    // Faces at a size that reads at 1024 by 768 (19 px; screen look 1, defect 10: at 16 they were blobs).
    for (const f of p.faces) out.push(<EnemyFace key={`f${i}${f}`} enemy={f} act={props.act} size={24 * props.u} />);
  });
  return (
    <span className="enc-tab" data-tab={props.parts.map((p) => p.sym).join(" ")}>
      {out}
    </span>
  );
}

/**
 * The rival's meter (ui-v2-additions section 3): the face of whoever fills it (`meter.by`), its boxes, filled, open,
 * and dashed for those the Advance shown now fills; a chevron to the glyph of what a full meter does (`resultParts`).
 */
function Meter(props: { readonly meter: NonNullable<Band["meter"]>; readonly act: number; readonly u: number; readonly reduced: boolean }) {
  const { meter: mt, u } = props;
  const tip = useTip(mt.tip, { reduced: props.reduced });
  const pad = useTapPad(true);
  return (
    <div className="enc-meter" data-region="rival" data-meter={`${mt.filled}/${mt.size}`} data-meter-next={mt.next} data-meter-face={mt.face ?? undefined} data-meter-end={mt.end ?? undefined} role="group" aria-label={`${mt.tip.title}. ${mt.tip.line}`} {...tip} style={pad.style}>
      {mt.face !== null && <EnemyFace enemy={mt.face} act={props.act} size={30 * u} ring="var(--chip-case-rim)" />}
      <span className="enc-boxes">
        {Array.from({ length: mt.size }, (_, i) => (
          <span key={i} className="enc-box" data-box={i < mt.filled ? "filled" : i < mt.filled + mt.next ? "next" : "empty"} />
        ))}
      </span>
      <Sym name="chevron" size={16 * u} />
      {mt.end !== null && <Sym name={mt.end} size={22 * u} />}
      {pad.node}
    </div>
  );
}

/** The optional step's reward after its tile (ui-v2 D9, mock r-rain): the coin and "+10", the clue, the heart and "+4". */
function Reward(props: { readonly reward: Tile["reward"][number]; readonly u: number }) {
  const { reward, u } = props;
  return (
    <span className="enc-reward" data-reward={reward.sym} data-reward-n={reward.n ?? undefined} aria-hidden="true">
      <Sym name={reward.sym} size={20 * u} />
      {reward.n !== null && <span className="display">{reward.n}</span>}
    </span>
  );
}

function FistTile(props: { readonly fist: NonNullable<Band["fist"]>; readonly u: number; readonly reduced: boolean }) {
  const tip = useTip(props.fist.tip, { reduced: props.reduced });
  return <Fist barred={props.fist.waits} standing={props.fist.standing} sets={props.fist.sets.length > 0} label={`${props.fist.tip.title}. ${props.fist.tip.line}`} scale={props.u} attrs={tip} />;
}
