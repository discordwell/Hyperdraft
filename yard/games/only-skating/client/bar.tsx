// The run bar, on every page of a run (packet-vigil.md sections 6 and 7; T7 r5, unit pages, 2026-12-20): at its left
// the act and its place, the spot the fight is skated at by the symbol of each kind it helps (LN616, LN617), her
// health, her coin on every page of a run (LN294, `screen.money-always-shown`) and the board parts she holds; at its
// right what she owes the gods as her board with one crack a debt, each cut in its god's sign, with the count, her
// blessings as one mark a god with how many of that god's she holds (four marks carry the eight a run can take, LN612),
// the deck and the map. Each is a glyph or a picture and a number with its words a tooltip (L74), and a thing the
// game's wiki explains opens its page on a click (LN496: a debt, a blessing, a god, a kind). The fight draws it too.
// The map is "Map", never the zine (VOICE.md: the zine is the story's word).

import type { CSSProperties, MouseEvent } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { BarItem, RunBar as ShellRunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { TipProps, TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { termPage, useTerms } from "../../../packages/shell/src/wiki/terms.ts";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { blessingsOf } from "../mechanics/debt/blessings.ts";
import type { Arm, BlessingId } from "../mechanics/types.ts";
import { debtBoard } from "./skin/ui.ts";
import { BehindItem } from "./grid.tsx";
import { GODS_SAY_INK, debtMeans, godName } from "./offer.tsx";
import type { Gods as GodsView, Kind, RunBarProps } from "./shape.tsx";
import { ART, CONTROL, FIG, KINDS, TERM, VALUE, godGlyph, kindGlyph, mechOf, pageObs, placeOfFight } from "./shape.tsx";
import { KIND_FOR } from "./line.tsx";

/** The bar's height on a page, in design px. */
export const BAR_H = 40;

// ---- a thing that anchors its term ----------------------------------------------------------------------------------------

/**
 * A thing on the page with a meaning and no sentence of its own (a debt, a blessing, a god's mark, a kind), anchored to
 * its term (shape.tsx `TERM`; LN496): its tooltip says what it is now, a finger's popout carries the term's page as its
 * way on, and a mouse's click opens that page. Where the game gives no such term, its tooltip alone.
 */
export function useTermTip(term: string, words: TipWords): TipProps & { readonly "data-term"?: string; readonly onClick?: (e: MouseEvent<HTMLElement>) => void } {
  const terms = useTerms();
  const known = terms !== null && terms.byId.has(term);
  const page = termPage(term);
  const tip = useTip(known ? { ...words, more: { label: "More", go: () => openWiki(page) } } : words, { focusable: false, acts: false });
  if (!known) return tip;
  return {
    ...tip,
    "data-term": term,
    onClick: (e) => {
      e.stopPropagation();
      openWiki(page);
    },
  };
}

// ---- the act, its place and the spot ------------------------------------------------------------------------------------

/**
 * An act's place, by name: the pack's act (content `ActDef.name`: Holy Ground, No Man's Land, The Deep End), else the
 * story's card for the act (its seams' `act-card`: "Act Four: Private Collection"), since core deals no fourth act yet.
 */
export function actPlace(act: number): string | null {
  const dealt = game.content.acts.find((a) => a.act === act)?.name;
  if (dealt !== undefined) return dealt;
  const card = story.seams?.flatMap((s) => s.steps).find((x) => x.kind === "act-card" && (x as { readonly words?: string }).words?.startsWith(`Act ${ACT_WORD[act] ?? act}:`)) as { readonly words?: string } | undefined;
  return card?.words?.split(": ")[1] ?? null;
}
const ACT_WORD: Readonly<Record<number, string>> = { 1: "One", 2: "Two", 3: "Three", 4: "Four" };

/**
 * The act the bar names: the run's, but the Last Park's fight is Act 4's, which core deals on Act 3's map (no fourth act
 * yet, ask T2-fourth-act): its bar said "ACT 3 The Deep End" over the park (T7 r5 integrator, from the frames unit).
 */
export function actShown(o: Observation): number {
  return o.screen.view === "encounter" && placeOfFight(o.run.act, String(o.screen.case.id)) === "last-park" ? 4 : o.run.act;
}

/**
 * The spot she stands at now and the kinds it helps, from the pack's own spot data (LN616, LN638): a fight's (its line's
 * `spot`, mechanics/types.ts `LineView`); else none. A spot's kinds are its symbols, one drawing a kind (LN617).
 */
export function spotNow(o: Observation): { readonly name: string; readonly kinds: readonly Kind[] } | null {
  const mech = mechOf(o);
  if (mech === null || o.screen.view !== "encounter") return null;
  return { name: o.screen.case.name, kinds: mech.line.spot.kinds };
}

/** The act and its place, at the bar's left: "ACT 1 Holy Ground"; on a phone the act alone, its place in its words. */
function ActPlace(props: { readonly act: number }) {
  const place = actPlace(props.act);
  const phone = useForm() === "phone";
  // The act's term, its page on a click (LN496; looker-rules 1: the act on the bar opened nothing).
  const tip = useTermTip(TERM.act, { title: `Act ${props.act}${place === null ? "" : `: ${place}`}`, line: "Each act ends on its boss." });
  return (
    <span {...tip} data-region="act" role="img" aria-label={`Act ${props.act}${place === null ? "" : `, ${place}`}`} className="row" style={{ gap: 6, alignItems: "baseline", flexWrap: "nowrap", whiteSpace: "nowrap" }}>
      <span className="display" style={{ color: "var(--game-brass, var(--hot))" }}>
        ACT {props.act}
      </span>
      {place !== null && !phone && <span className="display">{place}</span>}
    </span>
  );
}

/** The spot's kinds, each its kind's symbol, the spot's name and what it helps in the tooltip. */
function SpotKinds(props: { readonly name: string; readonly kinds: readonly Kind[] }) {
  const names = props.kinds.map((k) => KIND_WORD[k]);
  // The spot's term (LN496, LN606): what each kind it helps is for, and its page on a click. Regression (T7 r5, the
  // verifier's finding 3): it named the kinds and not what they are for, and a click opened nothing.
  const tip = useTermTip(TERM.spot, { title: props.name, line: `This spot helps ${listOf(names)} tricks. ${props.kinds.map((k) => KIND_FOR[k]).join(" ")}` });
  return (
    <span {...tip} data-region="spot" data-spot-kinds={props.kinds.join(" ")} role="img" aria-label={`${props.name}: helps ${listOf(names)}`} className="row" style={{ gap: 2, alignItems: "center", flexWrap: "nowrap" }}>
      {props.kinds.map((k) => (
        <Glyph key={k} name={kindGlyph(k)} size={18} />
      ))}
    </span>
  );
}

/** Each kind of trick as a person says it. */
export const KIND_WORD: Readonly<Record<Kind, string>> = { spin: "spin", grind: "grind", flip: "flip", hands: "Hands" };

/** Names in a list a person would say: "A", "A and B", "A, B and C". */
export const listOf = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]!}`);

// ---- the bar ----------------------------------------------------------------------------------------------------------------

/**
 * The run bar at `rect`: the act, the spot, health, coin and parts at its left; the gods, the deck and the map at its
 * right; a rest just taken, what it healed, in its middle until the next step. `map` false leaves the map's button off
 * (the run page, which is the map).
 */
export function RunBar(props: RunBarProps & { readonly map?: boolean }) {
  const m = props.model;
  const o = pageObs(m);
  // On a phone the parts are one count, their words in its tooltip: a finger's room for each would not fit the bar.
  const phone = useForm() === "phone";
  if (o === null) return null;
  const r = props.rect;
  const hp = m.view?.hp ?? o.run.hp;
  // The coin as the replay has folded it, as the health is: a loot takes it on the blow (T7 r2, looker-screen 2: after a
  // bail the bar kept its coin until her next turn).
  const gold = m.view?.gold ?? o.run.gold;
  const send = props.send;
  const deck = o.run.deck.length;
  const spot = spotNow(o);
  return (
    <ShellRunBar
      style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, boxSizing: "border-box" }}
      left={
        <>
          <ActPlace act={actShown(o)} />
          {spot !== null && <SpotKinds name={spot.name} kinds={spot.kinds} />}
          {/* Each titled by its term's name and its count, so a click opens the term's page (the shell's tip reads the
              term a title names, its count left off: LN496; T7 r5 p1, looker-rules 1: health and coin opened nothing). */}
          <BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(FIG.hero)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp}`, line: `${hp} of ${o.run.maxHp}. At 0 the run is over.` }} />
          <BarItem glyph="gold" n={gold} valueOf={VALUE.gold} label={`Coin ${gold}`} tip={{ title: `Coin ${gold}`, line: "Fights pay it. A shop takes it." }} />
          {o.run.relics.length > 0 && phone && <BarItem glyph="relic" n={o.run.relics.length} valueOf={undefined} label={`Parts ${o.run.relics.length}`} tip={{ title: `${o.run.relics.length} board ${o.run.relics.length === 1 ? "part" : "parts"}`, line: o.run.relics.map((p) => `${p.name}: ${p.text}`).join(" ") }} />}
          {o.run.relics.length > 0 && !phone && (
            <span data-region="parts" className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap" }}>
              {o.run.relics.map((p) => (
                <ThingHeld key={p.relic} thing={{ picture: ART.part(p.relic), name: p.name, text: p.text }} />
              ))}
            </span>
          )}
        </>
      }
      {...(m.rest === null ? {} : { middle: <Rested heal={m.rest.heal} /> })}
      right={
        <>
          <Gods gods={o.gods} />
          <BehindItem o={o} />
          <BarItem glyph="deck" n={deck} valueOf={VALUE.deck} label={`Deck ${deck}`} control={CONTROL.deck} onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${deck} cards`, line: "Every card you own." }} />
          {o.run.map !== undefined && props.map !== false && <BarItem glyph="map" valueOf={undefined} label="Map" control={CONTROL.map} onClick={() => send({ kind: "drawer", open: "map" })} tip={{ title: "Map", line: "Every stop of the act and the roads between them." }} />}
        </>
      }
      variant={o.run.tuning?.name ?? null}
    />
  );
}

/** A rest just taken: what it healed, in the bar's middle until the next step (ask beast T7-rest-seen: a rest is seen). */
function Rested(props: { readonly heal: number }) {
  const tip = useTip({ title: `Rested: ${props.heal} health back`, line: "Your rest healed you." }, { focusable: false });
  return (
    <span {...tip} data-region="rested" role="img" aria-label={`Rested, healed ${props.heal}`} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <Glyph name="rest" size={20} />
      <span>+{props.heal}</span>
    </span>
  );
}

/** What a blessing does, in its arm's words (debt/blessings.ts), or null where the arm's data has none. */
export function blessingSays(arm: Arm, id: BlessingId): string | null {
  try {
    return blessingsOf(arm).find((b) => b.id === id)?.says ?? null;
  } catch {
    return null;
  }
}

// ---- her board, cracked by what she owes ------------------------------------------------------------------------------------

/**
 * Her board with one crack for each debt, cut in the shape of its god's sign (packet sections 1 and 6; the look's own
 * drawing, client/skin/ui.ts `debtBoard`, so the bar, the offer's price and the composed screens draw one board). `w`
 * is its width in design px; it stands half as tall.
 */
export function DebtBoard(props: { readonly gods: readonly Kind[]; readonly w: number; readonly style?: CSSProperties }) {
  return <svg aria-hidden="true" data-board={props.gods.join(" ")} width={props.w} height={Math.round(props.w / 2)} viewBox="-28 -14 56 28" style={{ flex: "none", overflow: "visible", ...props.style }} dangerouslySetInnerHTML={{ __html: debtBoard(props.gods, false) }} />;
}

// ---- the gods on the bar ------------------------------------------------------------------------------------------------------

/** A blessing she holds, as the gods' places hold it. */
type Held = NonNullable<GodsView["places"][number]["blessing"]>;

/** How many blessings of each god she holds, in `KINDS` order, those she holds none of left out. */
export function blessingsByGod(g: GodsView): readonly { readonly god: Kind; readonly held: readonly Held[] }[] {
  return KINDS.flatMap((god) => {
    const held = g.places.flatMap((p) => (p.blessing !== null && p.blessing.god === god ? [p.blessing] : []));
    return held.length === 0 ? [] : [{ god, held }];
  });
}

/**
 * The gods on the run bar (synthesis 2.7, 2.8; LN612): her board cracked once for each debt she owes, with the count,
 * and her blessings, one mark a god with how many of that god's she holds. Nothing while she holds none and owes none.
 */
export function Gods(props: { readonly gods: GodsView }) {
  const g = props.gods;
  const owed = g.owed;
  const n = owed.length;
  const held = g.places.filter((p) => p.blessing !== null).length;
  const room = g.places.filter((p) => p.blessing === null && !p.dark).length;
  const list = owed.map((d) => `${godName(d.god)}${d.bailiff === "standing" ? ", whose Bailiff stands" : ""}`);
  const debts = useTermTip(TERM.debt, { title: `You owe ${n} ${n === 1 ? "debt" : "debts"}`, line: `${list.join("; ")}. ${debtMeans(g.arm)}` });
  if (n === 0 && held === 0) return null;
  return (
    <span data-region="debts" className="row" style={{ gap: 8, alignItems: "center", flexWrap: "nowrap" }}>
      {n > 0 && (
        <span {...debts} role="img" aria-label={`Debts ${n}`} style={{ display: "inline-flex", alignItems: "center", gap: 3, cursor: "help" }}>
          <DebtBoard gods={owed.map((d) => d.god)} w={44} />
          <span data-value-of={VALUE.debts} style={{ color: GODS_SAY_INK }}>
            {n}
          </span>
        </span>
      )}
      <span data-region="blessings" data-n={held} data-room={room} className="row" style={{ gap: 6, alignItems: "center", flexWrap: "nowrap" }}>
        {blessingsByGod(g).map((x) => (
          <GodMark key={x.god} god={x.god} held={x.held} arm={g.arm} owed={owed} room={room} />
        ))}
      </span>
    </span>
  );
}

/** One god's mark on the bar, with how many of its blessings she holds when more than one; each named in its tooltip. */
function GodMark(props: { readonly god: Kind; readonly held: readonly Held[]; readonly arm: Arm; readonly owed: GodsView["owed"]; readonly room: number }) {
  const held = props.held;
  const each = held.map((b) => {
    const says = blessingSays(props.arm, b.id);
    const state = !b.awake ? "It sleeps until its debt is paid." : props.owed.some((d) => d.blessing === b.id) ? "You owe a debt for it." : "It is yours for good.";
    return `${b.name}: ${says === null ? "" : `${says} `}${state}`;
  });
  const tip = useTermTip(TERM.god[props.god], { title: `${held.length === 1 ? "A blessing" : `${held.length} blessings`} of ${godName(props.god)}`, line: `${each.join(" ")}${props.room === 0 ? "" : ` You can take ${props.room} more.`}` });
  return (
    <span {...tip} role="img" aria-label={`${godName(props.god)}: ${held.length}`} data-god={props.god} data-held={held.length} {...(held.some((b) => !b.awake) ? { "data-asleep": "true" } : {})} style={{ display: "inline-flex", alignItems: "center", gap: 1, cursor: "help", opacity: held.every((b) => !b.awake) ? 0.6 : 1 }}>
      <Glyph name={godGlyph(props.god)} size={20} />
      {held.length > 1 && (
        <span data-value-of={VALUE.blessingsOf(props.god)} style={{ color: GODS_SAY_INK, fontSize: "var(--fs-sm)" }}>
          {held.length}
        </span>
      )}
      {held.map((b) => (
        <span key={b.id} hidden data-blessing={b.id} data-awake={String(b.awake)} />
      ))}
    </span>
  );
}
