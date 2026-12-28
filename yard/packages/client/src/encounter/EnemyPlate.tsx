// Each enemy's plate under its feet and its intent chips over its head
// (ui-v2 D1, D6, D8; audit 5.3 C1). The plate carries no name (D8: "The
// picture says who it is"): HP as numbers and a bar with a play preview's
// cut, Block's shield, the status row, and a cast enemy's face, a picture and
// not a name (ui-v2-additions section 4, rule 146). Its name, numbered as the
// log numbers it, is its tooltip. While aiming, a legal target's plate is a
// numbered button that plays the card on it (SPEC §6.2). `data-enemy-uid`
// marks the plate alone, the one element per enemy. The plate comes before its
// chips, so Tab reaches an enemy and then what it will do (ui-v2 section 8).
// The words build (BUILD-WORDS W7 and W9, 2026-12-09): a cast person's name
// shows under the plate's face the first time a profile meets them, and a kind
// painted with a portrait under its period name (the Yard Bull's badge and
// lantern, the Mack's razor) shows that portrait, so the picture says what the
// name means and no line has to.

import type { ReactNode } from "react";
import type { EnemyId, EnemyUid, IfClearedView, Statuses } from "@yard/core";
import { Fragment } from "react";
import { CAST } from "../assets/cast.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { KnownEnemy } from "../shared/app/store.ts";
import { isReal } from "../shared/assets/resolve.ts";
import { ENEMY_PRESS } from "../shared/session/profile.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { EnemyFace, KindFace, PersonFace, hasKindFace, plateFigure } from "../shared/ui/Face.tsx";
import { NameLabel, isProperName, useNamedOnce } from "../shared/ui/NameUnder.tsx";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { guideMarks } from "./guide.ts";
import type { IntentContext } from "./chips.ts";
import { aimChip, clearedFlags, halfStops, swapChip, waitsInLine } from "./chips.ts";
import { Drawing, Sym, TRAIT_GLYPH } from "../shared/ui/Sym.tsx";
import { Holds } from "./Holds.tsx";
import { stepsOf } from "./beats.ts";
import { patternTip } from "./Pattern.tsx";
import { IntentChip, IntentRow } from "./IntentChips.tsx";
import { whoComes } from "./WayChips.tsx";
import type { EncounterModel } from "./model.ts";
import type { Lying } from "../stage/scene.ts";
import { at, marksRoom, plateAt } from "./place.ts";
import { along } from "./Along.tsx";
import type { Laid, LaidThen } from "./laid.ts";
import { useLaid } from "./laid.ts";
import { BlockShield, HpBar, HpNumbers, Lock, RowChip, StatusRow, bare, lockOf } from "./PlateParts.tsx";
import type { Aim } from "./targeting.ts";
import { raisedPlayOn } from "./targeting.ts";
import type { ScreenPlan } from "./plan.ts";
import { firstOf } from "./plan.ts";

type PlatesProps = {
  readonly m: EncounterModel;
  readonly aim: Aim;
  /** A card that goes for somebody is held out: whoever it cannot reach refuses it. */
  readonly held: boolean;
  readonly cut: ReadonlyMap<number, number>;
  /** The card held out is for one of them, and over none yet: what it would do to each stands as a choice, and nobody's health falls. */
  readonly either: boolean;
  /** What the previewed card would have each worth to the case (targeting.ts pinnedOn). */
  readonly pins: ReadonlyMap<number, number>;
  /** Who the previewed card sends off (targeting.ts sentOff). */
  readonly off: ReadonlySet<number>;
  readonly ghostChips: ReadonlyMap<number, Partial<Statuses>>;
  /** The aim preview (ui-v2 D13): the target whose blow clears the room, and what that brings. */
  readonly clears: ReadonlyMap<number, IfClearedView>;
  /** The plan the chips draw once the screen is settled (plan.ts). */
  readonly plan: ScreenPlan | null;
  /** What the page would make of him any symbol goes on (laid.ts). */
  readonly laidThen: LaidThen | null;
  readonly reduced: boolean;
};

/**
 * The aim preview's tag at the end of the target's bar (ui-v2-additions section 1): who comes in, or "passed". It
 * wears the aim's own rim (skin `symbol.aim.tag`), which no tell wears, beside the solid ring under the target and the
 * line from the card (AimLayer), so a killing blow never reads as one more tell (screen look 1, defect 6).
 */
function ClearTag(props: { readonly m: EncounterModel; readonly then: IfClearedView; readonly plate: { readonly x: number; readonly w: number }; readonly reduced: boolean }) {
  const { m } = props;
  const u = m.layout.u;
  const w = 128 * u;
  // At the bar's end, beside the plate; against the screen's right edge it hangs before the plate instead.
  const right = props.plate.x + props.plate.w + 6 * u + w <= m.layout.backdrop.w - 8;
  return (
    <span data-clear-tag={props.then.then} data-door-brings={props.then.comes.length === 0 ? undefined : whoComes(props.then.comes)} style={{ position: "absolute", top: -5 * u, ...(right ? { left: props.plate.w + 6 * u } : { right: props.plate.w + 6 * u }), zIndex: 1, display: "inline-flex", padding: 3 * u, borderRadius: 8 * u, background: "var(--aim-tag)", boxShadow: "var(--shadow-hard)" }}>
      <IntentChip chip={aimChip(props.then)} u={u * 0.82} m={m} reduced={props.reduced} />
      {/* act1-tuned: the blow passes the case and sets a flag (IfClearedView.text); the clue beside it, the chip's tooltip says it. */}
      {clearedFlags(props.then).length > 0 && (
        <span data-clear-flag="true" style={{ display: "inline-flex", alignSelf: "center", color: "var(--on-plate)" }}>
          <Sym name="clue" size={20 * u} />
        </span>
      )}
    </span>
  );
}

/** What a SwapTag takes of the row under his bar, its gap with it, at scale 1. */
const SWAP_W = 76;

/**
 * On the turn he and you change places: the health he has after it, first in the row under his bar. Not at the bar's end,
 * where yours says what you get: on a phone the next man's numbers stand there and covered it.
 */
function SwapTag(props: { readonly m: EncounterModel; readonly had: number; readonly reduced: boolean }) {
  return (
    <span data-swap-tag={props.had} style={{ display: "inline-flex", flex: "none" }}>
      <IntentChip chip={swapChip(props.had)} u={props.m.layout.u * 0.82} m={props.m} reduced={props.reduced} />
    </span>
  );
}

export function Enemies(props: PlatesProps) {
  const { pv, layout } = props.m;
  return (
    <>
      {/* The lane the chips of upright figures stand in: no drawing of its own, the anchor of an untargeted MISS (cues.ts). */}
      <div data-region="intent-lane" aria-hidden="true" style={at(layout.intentLane, { pointerEvents: "none" })} />
      {pv.enemies.map((e, i) => (
        <Fragment key={e.uid}>
          <EnemyPlate {...props} uid={e.uid} i={i} />
          {layout.chips[i] !== undefined && <IntentRow m={props.m} aim={props.aim} uid={e.uid} slot={layout.chips[i]!} plan={props.plan} pin={props.pins.get(e.uid)} reduced={props.reduced} />}
        </Fragment>
      ))}
      {props.m.lying.map((d) => (
        <LyingPlate key={d.uid} m={props.m} d={d} aim={props.aim} plan={props.plan} swap={swapOf(props.plan, d.uid)} reduced={props.reduced} />
      ))}
    </>
  );
}

/** What he has after changing places with you as this turn ends, or null when it is not him, or not this turn. */
const swapOf = (plan: ScreenPlan | null, uid: number): number | null => (plan?.plan.trade?.foe === uid ? plan.plan.trade.had : null);

/** The plate of one lying beaten (core engine/down.ts), where his stood: his face, when he gets up and with how much health. A change of places gets him up as this turn ends, with yours (`swap`). */
function LyingPlate(props: { readonly m: EncounterModel; readonly d: Lying; readonly aim: Aim; readonly plan: ScreenPlan | null; readonly swap: number | null; readonly reduced: boolean }) {
  const { m, d } = props;
  const store = useStore();
  // Only somebody who takes a person away can be thrown at one lying down.
  const key = props.aim.keys.get(d.uid);
  const snap = useSnap();
  const u = m.layout.u;
  const who = m.enc.down?.find((x) => x.uid === d.uid);
  const known = who ?? snap.knownEnemies.get(d.uid) ?? null;
  const figure = plateFigure(snap.knownEnemies.get(d.uid));
  const person = known?.cast == null ? null : (CAST[known.cast] ?? null);
  // Whoever has him up so soon may be gone as this turn ends (the sons, with the register laid out): then he does not stand with your next one, and the plate has his own time.
  const soon = who?.soon;
  const lies = soon?.now === true && props.plan !== null && props.plan.plan.foes[d.uid as EnemyUid] === undefined;
  const turns = props.swap !== null ? 1 : (lies ? soon.else : (who?.up ?? d.up)) - m.pv.turn;
  const hp = props.swap ?? who?.hp;
  const when = turns <= 1 ? "Up next turn" : `Up in ${turns} turns`;
  const tip = useTip({ title: m.enemyName(d.uid), line: `Down. Gets up ${turns <= 1 ? "as your next turn starts" : `in ${turns} turns`}${hp === undefined ? "" : `, with ${hp} health`}${soon === undefined || props.swap !== null ? "" : turns <= 1 ? (soon.now ? `, ${soon.when}` : "") : `, or as your next turn starts ${soon.when}`}.` }, { reduced: props.reduced });
  return (
    <div data-lying-uid={d.uid} data-up={d.up} role="group" aria-label={`${m.enemyName(d.uid)}. ${when}.`} {...tip} {...(key === undefined ? {} : { onClick: () => store.press(key), onPointerEnter: () => store.setAimAt(d.uid) })} style={plateAt(m.layout, d.plate, { ...(key === undefined ? {} : { cursor: "crosshair", outline: "3px dashed var(--aim-ring)", outlineOffset: 3 }), display: "flex", alignItems: "center", gap: 6 * u, zIndex: "var(--z-live)" })}>
      {/* A phone has no room beside his neighbour's health for the face too. */}
      {!(m.layout.phone === true && props.swap !== null) && <span style={{ display: "inline-flex", filter: "grayscale(1) brightness(0.75)" }}>
        {person !== null ? <PersonFace person={person} act={m.act} size={34 * u} ring="var(--paper)" /> : figure !== null ? <EnemyFace enemy={figure} act={m.act} size={34 * u} ring="var(--paper)" /> : known !== null && hasKindFace(known.enemy) && <KindFace enemy={known.enemy} act={m.act} size={34 * u} ring="var(--paper)" />}
      </span>}
      <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4 * u, padding: `${2 * u}px ${7 * u}px`, borderRadius: 5 * u, background: "var(--plate)", color: "var(--on-plate)", fontSize: Math.max(12, 20 * u), whiteSpace: "nowrap" }}>
        <Drawing svg={TRAIT_GLYPH["gets_up"]!} size={Math.max(14, 20 * u)} name="gets_up" />
        {turns}
      </span>
      {props.swap !== null && <IntentChip chip={swapChip(props.swap)} u={u * 0.82} m={m} reduced={props.reduced} />}
    </div>
  );
}

/** The face by somebody's health, which says who is meant wherever it stands: beside who comes in, the fist, a step. */
function Whose(props: { readonly name: string; readonly reduced: boolean; readonly children: ReactNode }) {
  const tip = useTip({ title: props.name, line: `Wherever this face stands, it means ${props.name}.` }, { reduced: props.reduced });
  return <span {...tip} data-whose={props.name} style={{ display: "inline-flex", flex: "none" }}>{props.children}</span>;
}

/**
 * What a card for one man would leave of him were he the one, while it is over nobody: on his bar, which stays whole, in the
 * dashes of the ring at his feet, which mean that he can be picked. Regression (a phone at the Molly B., 2026-12-24): with a
 * card raised both men's health fell at once, as if it hit both.
 */
function Could(props: { readonly n: number | "flees"; readonly u: number }) {
  const { n, u } = props;
  return (
    <span data-hp-could={n} aria-hidden="true" className="display foe-could" style={{ fontSize: Math.max(12, 17 * u), padding: `${1 * u}px ${5 * u}px`, borderRadius: 5 * u }}>
      → {n === "flees" ? <Sym name="flee" size={17 * u} /> : n}
    </span>
  );
}

/** What his health takes of a phone's plate: the numbers, two figures and two, and the bar at its least. */
const HP_LEAST = 84;

/** How many symbols more put him down, as his tile has it, among his marks: any symbol, and the number. */
function LaidSign(props: { readonly laid: Laid; readonly u: number; readonly reduced: boolean }) {
  const { hp, placed, toGo, then, worth } = props.laid;
  const after = then !== null && then.toGo !== toGo ? then.toGo : null;
  // Regression (a newcomer on Hard, 2026-12-25): his bar said 73 health where 2 symbols were to go, and it was read as a mistake.
  const on = placed === 0 ? "" : `${placed === 1 ? "The symbol" : `The ${placed} symbols`} on him ${placed === 1 ? "counts" : "count"} for ${Math.min(hp, placed * worth)} of his ${hp} health, the white of his bar. `;
  const tip = { title: `${toGo} ${toGo === 1 ? "symbol" : "symbols"} to go`, line: `${on}Every ${worth} health you take off him is one less.` };
  return (
    <RowChip sym="wild" n={toGo} kind="board" tip={tip} u={props.u} reduced={props.reduced} attrs={{ "data-laid-sign": toGo }}>
      {after !== null && <span data-preview="true" data-laid-sign-then={after} className="num" style={{ outline: "none", fontSize: 17 * props.u, marginLeft: 3 * props.u }}>→ {after}</span>}
    </RowChip>
  );
}

/** Whether a picture of his own stands by his health: his person's, that of the figure he is drawn as, or his trade's. */
const hasFace = (k: KnownEnemy | undefined): boolean => k !== undefined && ((k.cast !== null && CAST[k.cast] !== undefined) || plateFigure(k) !== null || hasKindFace(k.enemy));

function EnemyPlate(props: PlatesProps & { readonly uid: number; readonly i: number }) {
  const store = useStore();
  const snap = useSnap();
  const marks = guideMarks(snap);
  const { m, uid } = props;
  const { pv, layout } = m;
  const u = layout.u;
  const e = pv.enemies[props.i]!;
  const r = layout.enemyPlates[props.i];
  const known = m.enc.enemies.find((x) => x.uid === uid) ?? snap.knownEnemies.get(uid) ?? null;
  const max = m.maxHpOf(uid) ?? e.hp;
  const aim = props.aim.keys.get(uid);
  const focus = aim !== undefined && props.aim.focus === uid;
  const could = !props.either ? null : props.off.has(uid) ? "flees" : (props.cut.get(uid) ?? null);
  const cut = props.either ? undefined : props.cut.get(uid);
  const off = !props.either && props.off.has(uid);
  // Whoever you keep shows what this turn's end leaves him, as you do: your Block on him raises it.
  const kept = known !== null && store.game.content.enemies[known.enemy as EnemyId]?.healthShows === true;
  // So does whoever is hurt as it ends, by a step you fill or by the room. Regression (a first half hour, 2026-12-24): with the wheel about to
  // fill, your own bar showed the 18 it would cost you and nobody else's did, and what it does to one who is Exposed was a guess.
  // Behind his glasses, where one of them may strike another, nobody's is known. Regression (Both Sides of the Street, 2026-12-25): the
  // truck's 10 stood on each striker's bar for sure, and the Specials had 10 more off him, or the truck never came.
  const unsure = props.plan?.plan.unknown.some((x) => x.why === "hiddenIntents" && x.less === true) === true;
  const ends = off || unsure ? undefined : kept ? props.plan?.plan.foes[uid as EnemyUid]?.hp : props.plan?.plan.struck?.[uid as EnemyUid];
  // Under a card held out to him both stand, what the card leaves him and then what the turn's end does. Regression (Crates
  // Off the Molly B., 2026-12-24): a Haymaker over the man under the hook put its 35 where the crate's 35 had stood, and he had 23 coming.
  // And while it is over nobody his bar says that alone.
  const last = could === null && ends !== undefined && ends < (cut ?? e.hp) ? ends : undefined;
  const to = cut ?? last;
  const then = cut === undefined ? undefined : last;
  const after = off ? ", flees after this card" : to === undefined ? "" : `, ${to} ${cut === undefined ? "as this turn ends" : "after this card"}${then === undefined ? "" : `, then ${then} as this turn ends`}`;
  const were = could === null ? "" : could === "flees" ? ", flees if you pick this one" : `, ${could} if you pick this one`;
  const no = aim !== undefined ? props.aim.order.indexOf(uid) + 1 : null;
  const name = m.enemyName(uid);
  const on = useLaid(m, props.laidThen);
  const laid = on?.uid === uid ? on : null;
  const cast = known?.cast ?? null;
  // Not yours to hit: no health to watch, and a trait of theirs says why.
  const untouchable = m.enc.enemies.find((x) => x.uid === uid)?.untouchable === true;
  const person = cast === null ? null : (CAST[cast] ?? null);
  const figure = plateFigure(snap.knownEnemies.get(uid));
  const title = cast === null || known === null ? name : `${name} · ${known.name}`;
  const named = useNamedOnce(person !== null && cast !== null && isProperName(cast) ? person : null);
  const phone = layout.phone === true;
  // The plate acts on a press (its panel, or a card played on it), so by a finger its words open on a hold.
  const first = goesFirst(props.plan, uid);
  const tip = useTip(useEnemyTip(m, uid, title, `${untouchable ? "" : `${e.hp} of ${max}${after}.`}${first ? ` ${GOES_FIRST}` : ""}`.trim()), { reduced: props.reduced, acts: true });
  // The mark that says a tap acts is the raised card's alone (below): without one a tap on a chip inside reads the chip.
  const { "data-tip-acts": _, onFocus, ...said } = tip;
  // A plate drawn narrower than a finger (eight foes on a small phone) still takes one where it stands. Its pad is its
  // first part, so the chips over it stay over it; and none while aiming, when its button takes the tap (mend r1: the
  // pad lay over PLAY ON and the guided cellar's tap on the rat played nothing in WebKit).
  const pad = useTapPad(phone && aim === undefined);
  if (r === undefined) return null;
  const raised = raisedPlayOn(m, snap, uid);
  const inspect = () => store.inspect({ kind: "enemy", uid });
  const press = () => (raised !== null ? store.press(raised) : inspect());
  const label = named && person !== null && cast !== null ? <NameLabel who={person} name={cast} size={13 * Math.max(1, u)} style={{ alignSelf: phone ? "center" : "flex-start" }} /> : null;
  const foe = m.enc.enemies.find((x) => x.uid === uid);
  const lock = lockOf(foe?.traits ?? []);
  const face =
    person !== null ? (
      <PersonFace person={person} act={m.act} size={34 * u} ring="var(--paper)" />
    ) : figure !== null ? (
      <EnemyFace enemy={figure} act={m.act} size={34 * u} ring="var(--paper)" />
    ) : known !== null && hasKindFace(known.enemy) ? (
      <KindFace enemy={known.enemy} act={m.act} size={34 * u} ring="var(--paper)" />
    ) : known !== null && m.enc.enemies.some((x) => hasFace(snap.knownEnemies.get(x.uid))) && isReal(`char/${known.enemy}/idle`) ? (
      // Where one of them has his face by his health, they all have. Regression (a stranger on a phone, 2026-12-28): of six men
      // two had none, and which numbers were theirs could not be told.
      <EnemyFace enemy={known.enemy} act={m.act} size={34 * u} ring="var(--paper)" />
    ) : null;
  const badges = (
    <>
      {face !== null && <Whose name={cast ?? name} reduced={props.reduced}>{face}</Whose>}
      <BlockShield who={uid} m={m} n={e.block} u={u} attr="data-enemy-block" reduced={props.reduced} />
    </>
  );
  // With six of them on a phone a plate has room for the numbers and the bar alone: his face and his Block go down beside
  // his statuses, or they push the bar under the next man's numbers.
  const tight = phone && (face !== null || e.block > 0) && r.w < ((face === null ? 0 : 40) + (e.block > 0 ? 34 : 0)) * u + HP_LEAST;
  // What the turn leaves him stands in the place of his most there, which his bar shows as well. Regression (2026-12-28, a
  // new player): with both in it, his bar ended under the next man's numbers.
  const most = phone && (off || to !== undefined) ? null : max;
  // Everybody's marks have the same room, the least from a plate to the next man's, so no man's are drawn larger than another's.
  // One who lies beaten has his plate in the row too. Regression (a phone at 667 by 375, 2026-12-24): a deputy's face and the
  // turns till he stands lay over two of Rooke's marks and their numbers.
  const swap = props.clears.get(uid) === undefined ? swapOf(props.plan, uid) : null;
  const beside = (swap !== null ? SWAP_W * u : 0) + (phone && label !== null ? 90 : 0) + (tight ? ((face === null ? 0 : 40) + (e.block > 0 ? 34 : 0)) * u : 0);
  const room = Math.max(40, marksRoom([...layout.enemyPlates, ...m.lying.map((d) => d.plate)], layout.backdrop.w, u) - beside);
  const statuses = <StatusRow statuses={e.statuses} ghost={props.ghostChips.get(uid) ?? null} u={u} room={room} reduced={props.reduced} exposedFresh={foe?.exposedFresh === true} justIn={foe?.justIn === true} traits={(foe?.traits ?? []).filter((t) => t !== lock)} {...(laid?.open === true ? { extra: <LaidSign laid={laid} u={u} reduced={props.reduced} />, extras: `${laid.toGo}>${laid.then?.toGo ?? ""}` } : {})} />;
  const body = (
    <span style={{ display: "flex", flexDirection: "column", gap: 5 * u, width: "100%", textAlign: "left" }}>
      <span
        style={{ display: "flex", alignItems: "center", gap: 6 * u }}
      >
        {/* The number is a key's, and a phone has none. */}
        {no !== null && !phone && (
          <span className="enc-badge" data-aim-no={no} style={{ flex: "none", ...(focus ? { background: "var(--on-plate)", color: "var(--plate)" } : {}) }}>
            {no}
          </span>
        )}
        {!tight && badges}
        {lock !== undefined && <Lock trait={lock} refuses={props.held} u={u} reduced={props.reduced} />}
        {!untouchable && <HpNumbers hp={e.hp} max={most} u={u} attr="data-enemy-hp">
          {(off || to !== undefined) && (
            <span data-preview="true" data-hp-cut={off ? "flees" : to} data-hp-then={then} style={{ outline: "none", fontSize: 16 * u, whiteSpace: "nowrap" }}>
              {" "}
              → {off ? <Sym name="flee" size={18 * u} /> : to}
              {then === undefined ? "" : ` → ${then}`}
            </span>
          )}
        </HpNumbers>}
        {!untouchable && (
          <span style={{ flex: 1, minWidth: 36, display: "flex", alignItems: "center", position: "relative" }}>
            <HpBar hp={e.hp} max={max} cutTo={off ? 0 : (then ?? to ?? null)} {...(laid === null ? {} : { laid: { now: laid.placed * laid.worth, then: (laid.then?.placed ?? laid.placed) * laid.worth } })} height={12 * u} label={`${name} HP ${e.hp} of ${max}${after}${were}`} />
            {could !== null && <Could n={could} u={u} />}
          </span>
        )}
      </span>
      {/* On a phone the plate stands on the hand and grows upward, where a rule's line lies: a first meeting's name shares the statuses' row. */}
      {(phone && (label !== null || tight)) || swap !== null ? (
        <span style={{ display: "flex", alignItems: "center", gap: 5 * u }}>
          {swap !== null && <SwapTag m={m} had={swap} reduced={props.reduced} />}
          {tight && badges}
          {label}
          {statuses}
        </span>
      ) : (
        <>
          {label}
          {statuses}
        </>
      )}
    </span>
  );
  const clears = props.clears.get(uid);
  const intent = known !== null && "intent" in known ? (known.intent?.text ?? null) : null;
  return (
    <div
      data-enemy-uid={uid}
      {...along(uid)}
      data-aim-target={aim !== undefined ? "true" : undefined}
      data-aim-focus={focus ? "true" : undefined}
      data-guide={marks?.target === uid ? "target" : undefined}
      data-goes-first={first ? "true" : undefined}
      // With a card raised that plays on this foe, a tap anywhere on the plate plays it: the chips inside take no tap,
      // their words open on a hold (Tip.tsx actsOf). Regression (LN503; unit hermark-phone, verify r2): with Sweet Talk
      // raised, a tap on a plate's middle met its preview chip "Shaken 2", opened its words, and played nothing.
      data-tip-acts={raised !== null ? "true" : undefined}
      className={bare ? undefined : "plate"}
      // Its words are read anywhere on it, by the mouse over it, a right click or a finger's hold; a part inside with words
      // of its own (a status, its Block) says those.
      {...said}
      // Not aiming, the plate is a stop on Tab's way (SPEC §6.12) whose tooltip says who it is; Enter or a click opens its panel.
      tabIndex={aim === undefined ? 0 : undefined}
      onFocus={aim === undefined ? onFocus : undefined}
      role={aim === undefined ? "group" : undefined}
      aria-label={aim === undefined ? `${title}${untouchable ? "" : `, HP ${e.hp} of ${max}`}${intent === null ? "" : `, intends ${intent}`}` : undefined}
      onKeyDown={(ev) => {
        if (aim === undefined && ev.key === "Enter") {
          ev.stopPropagation();
          inspect();
        }
      }}
      onClick={() => aim === undefined && press()}
      onPointerEnter={(ev) => {
        if (snap.aiming !== null && aim !== undefined) store.setAimAt(uid);
        tip.onPointerEnter(ev);
      }}
      style={plateAt(layout, r, {
        display: "flex",
        alignItems: "flex-start",
        padding: bare ? 0 : 3,
        zIndex: "var(--z-live)",
        cursor: aim === undefined ? "pointer" : undefined,
        outline: aim === undefined ? undefined : focus ? "var(--stroke-heavy) solid var(--spot)" : "var(--stroke) dashed var(--spot)",
        outlineOffset: focus ? 3 : 0,
      })}
    >
      {pad.node}
      {aim !== undefined ? (
        <ActionButton actionKey={aim} onFocus={() => store.setAimAt(uid)} style={{ flex: 1, width: "100%", padding: 2, textTransform: "none", background: bare ? "transparent" : "var(--plate)", color: "var(--on-plate)", border: "none", minHeight: 0 }}>
          {body}
        </ActionButton>
      ) : (
        body
      )}
      <Holds m={m} uid={uid} />
      {clears !== undefined && <ClearTag m={m} then={clears} plate={r} reduced={props.reduced} />}
    </div>
  );
}

/**
 * Each enemy's sprite as something to press (SPEC §6.2, §6.11): while aiming, pressing an enemy plays the card on
 * it and pointing at it moves the aim there; a right click holds its words. The canvas stays aria-hidden; the plate is
 * the button that carries the action's key, so these areas carry none. Regression (2026-12-03, VERIFY-client
 * defect 9): a click or right-click on a sprite did nothing.
 */
export function EnemyHits(props: { readonly m: EncounterModel; readonly aim: Aim; readonly plan: ScreenPlan | null; readonly reduced: boolean }) {
  const { pv, layout } = props.m;
  return (
    <>
      {pv.enemies.map((e, i) => {
        const r = layout.enemySlots[i];
        return r === undefined ? null : <EnemyHit key={e.uid} m={props.m} aim={props.aim} uid={e.uid} hp={e.hp} first={goesFirst(props.plan, e.uid)} r={r} reduced={props.reduced} />;
      })}
    </>
  );
}

/**
 * One enemy's figure: pointing at it opens the tooltip its plate opens, by the plate, and a click its panel, as the
 * plate's do (the owner's late notes, 2026-12-06, item 10: "only some enemies have the Wiki and the mouseover showing
 * their attack patterns": a figure answered neither). While aiming it plays the card instead and shows no tooltip.
 */
function EnemyHit(props: { readonly m: EncounterModel; readonly aim: Aim; readonly uid: number; readonly hp: number; readonly first: boolean; readonly r: Rect; readonly reduced: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const { m, uid } = props;
  const key = props.aim.keys.get(uid) ?? raisedPlayOn(m, snap, uid) ?? undefined;
  const max = m.maxHpOf(uid) ?? props.hp;
  const tip = useTip(useEnemyTip(m, uid, m.enemyName(uid), m.enc.enemies.find((x) => x.uid === uid)?.untouchable === true ? "" : `${props.hp} of ${max}.${props.first ? ` ${GOES_FIRST}` : ""}`), { reduced: props.reduced, acts: true, focusable: false, anchor: () => document.querySelector<HTMLElement>(`[data-enemy-uid="${uid}"]`) });
  // Aimed, the figure shows no words; a raised card's figure still reads on a hold (its tip acts).
  const pointing = props.aim.keys.has(uid) ? {} : tip;
  return (
    <div
      {...pointing}
      tabIndex={undefined}
      data-enemy-hit={uid}
      aria-hidden="true"
      onPointerEnter={(ev) => {
        if (props.aim.keys.has(uid)) store.setAimAt(uid);
        else tip.onPointerEnter(ev);
      }}
      onClick={() => (key !== undefined ? store.press(key) : store.inspect({ kind: "enemy", uid }))}
      onContextMenu={tip.onContextMenu}
      style={at(props.r, { zIndex: 1, cursor: key !== undefined ? "crosshair" : "pointer" })}
    />
  );
}

/** Said of a man who moves before your cards land. 2026-12-24, room-turns.md 9: these words. */
const GOES_FIRST = "He moves early: you're past your limit.";
const goesFirst = (plan: ScreenPlan | null, uid: number): boolean => plan !== null && firstOf(plan.plan).includes(uid);

/** An enemy's tooltip: who, its HP line and, until the profile has pressed one, a click's promise; its pattern under the words (Pattern.tsx). */
function useEnemyTip(m: EncounterModel, uid: number, title: string, hp: string): TipWords {
  const store = useStore();
  const taught = useSnap().profile.taught.includes(ENEMY_PRESS);
  const e = m.enc.enemies.find((x) => x.uid === uid);
  const pattern = store.currentSession()?.pattern({ of: "enemy", uid: uid as EnemyUid }) ?? null;
  const ctx: IntentContext = { actor: e?.statuses ?? null, you: m.enc.statuses, meter: m.enc.meter, steps: stepsOf(m.enc.beats), ...(e === undefined ? {} : { inLine: waitsInLine(m.enc, e.uid), half: halfStops(m.enc, e.uid) }) };
  return { title, page: e === undefined ? null : `e:${e.enemy}`, line: hp, ...(taught ? {} : { press: "Press for its moves." }), extra: patternTip(pattern, e?.intent?.action ?? null, Math.min(1, m.layout.u) * 0.8, ctx) };
}
