// The run bar on a phone (T7 r5, unit phone, 2026-12-20): what the desk's bar holds (bar.tsx `RunBar`), each a thing a
// finger presses a tap's size (`screen.phone-press-size`) in a row that fits a phone held on its side
// (`screen.phone-fits`): the act, her health (her plate says it in a fight), her coin on every page of a run (LN294), her
// board parts (two drawn, more as one count), what she owes the gods as her cracked board with the count, her blessings
// as one count with the mark of each god whose she holds (LN612), what the route left behind, the deck and the map. The
// desk's god marks, its spot and its act's place each a mark under a tap wide, and its row ran past 750 px.

import type { ReactNode } from "react";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld } from "../../../../packages/shell/src/ui/Offer.tsx";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { BarItem, RunBar as ShellRunBar } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { DebtBoard, actPlace, actShown, blessingSays, blessingsByGod } from "../bar.tsx";
import { BehindItem } from "../grid.tsx";
import { GODS_INK, debtMeans, godName } from "../offer.tsx";
import type { Gods, Shape } from "../shape.tsx";
import { ART, CONTROL, FIG, TERM, VALUE, godGlyph, pageObs } from "../shape.tsx";
import { usePhoneTermTip } from "./line.tsx";

/** The most board parts drawn one by one on a phone's bar; more are one count. */
const PARTS_DRAWN = 2;
/** The gap between the bar's things: a phone's row has no room for the desk's 14. */
const GAP = 6;
/** A part's picture on the bar, and the gap that keeps each one's press room (ThingHeld pads it to a tap) clear of the next. */
const PART_PX = 24;
const PART_GAP = PHONE.tap - PART_PX;

/** A thing on the bar a finger taps for its words: a tap's size, its contents in its middle. */
const TAP = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, minWidth: PHONE.tap, minHeight: PHONE.tap, flex: "none" } as const;

/** The act at the bar's left: "ACT 1", its place in its words. */
function Act(props: { readonly act: number }) {
  const place = actPlace(props.act);
  const tip = useTip({ title: `Act ${props.act}${place === null ? "" : `: ${place}`}`, line: "Four acts, each with its boss at the end of the map." }, { focusable: false });
  return (
    <span {...tip} data-region="act" role="img" aria-label={`Act ${props.act}${place === null ? "" : `, ${place}`}`} className="display" style={{ ...TAP, whiteSpace: "nowrap", color: "var(--game-brass, var(--hot))" }}>
      ACT {props.act}
    </span>
  );
}

/** Her board parts: the first two drawn, more as one count whose words name each. */
function Parts(props: { readonly parts: readonly { readonly relic: string; readonly name: string; readonly text: string }[] }) {
  const p = props.parts;
  const list = p.map((x) => `${x.name}: ${x.text}`).join(" ");
  const tip = useTip({ title: `Your board parts, ${p.length}`, line: list }, { focusable: false });
  if (p.length === 0) return null;
  if (p.length <= PARTS_DRAWN)
    return (
      <span data-region="parts" className="row" style={{ gap: PART_GAP, alignItems: "center", flexWrap: "nowrap", flex: "none", padding: `0 ${PART_GAP / 2}px` }}>
        {p.map((x) => (
          <ThingHeld key={x.relic} thing={{ picture: ART.part(x.relic), name: x.name, text: x.text }} size={PART_PX} />
        ))}
      </span>
    );
  return (
    <span {...tip} data-region="parts" role="img" aria-label={`Board parts ${p.length}`} style={TAP}>
      <Glyph name="relic" size={18} />
      <span>{p.length}</span>
    </span>
  );
}

/** What she owes: her board cracked once a debt in its god's sign, with the count; its term's page from its words. */
function Debts(props: { readonly gods: Gods }) {
  const g = props.gods;
  const n = g.owed.length;
  const list = g.owed.map((d) => `${godName(d.god)}${d.bailiff === "standing" ? ", whose Bailiff stands" : ""}`);
  const tip = usePhoneTermTip(TERM.debt, { title: `You owe ${n} ${n === 1 ? "debt" : "debts"}`, line: `${list.join("; ")}. ${debtMeans(g.arm)}` });
  if (n === 0) return null;
  return (
    <span {...tip} data-region="debts" role="img" aria-label={`Debts ${n}`} style={TAP}>
      <DebtBoard gods={g.owed.map((d) => d.god)} w={32} />
      <span data-value-of={VALUE.debts} style={{ color: GODS_INK }}>
        {n}
      </span>
    </span>
  );
}

/** Her blessings as one count, the mark of each god whose she holds before it; each named in its words. */
function Blessings(props: { readonly gods: Gods }) {
  const g = props.gods;
  const by = blessingsByGod(g);
  const held = by.reduce((n, x) => n + x.held.length, 0);
  const room = g.places.filter((p) => p.blessing === null && !p.dark).length;
  const each = by.flatMap((x) =>
    x.held.map((b) => {
      const says = blessingSays(g.arm, b.id);
      const state = !b.awake ? "It sleeps until its debt is paid." : g.owed.some((d) => d.blessing === b.id) ? "You owe a debt for it." : "It is yours for good.";
      return `${b.name}, of ${godName(x.god)}: ${says === null ? "" : `${says} `}${state}`;
    }),
  );
  const tip = usePhoneTermTip(TERM.blessing, { title: `${held} ${held === 1 ? "blessing" : "blessings"} of the dark gods`, line: `${each.join(" ")}${room === 0 ? "" : ` You can take ${room} more.`}` });
  if (held === 0) return null;
  return (
    <span {...tip} data-region="blessings" data-n={held} data-room={room} role="img" aria-label={`Blessings ${held}`} style={{ ...TAP, padding: "0 4px" }}>
      {by.map((x) => (
        <span key={x.god} data-god={x.god} data-held={x.held.length} style={{ display: "inline-flex", color: GODS_INK, opacity: x.held.every((b) => !b.awake) ? 0.6 : 1 }}>
          <Glyph name={godGlyph(x.god)} size={16} />
        </span>
      ))}
      <span data-value-of={VALUE.blessings}>{held}</span>
    </span>
  );
}

/**
 * The run bar on a phone, across the box's top at PHONE.bar. `fight` leaves her health to her plate; `map` false leaves
 * the map's button off (the run page, which is the map); `middle` stands between its two ends (the piles' prompt in a
 * fight, a rest just taken).
 */
export function PhoneBar(props: ViewProps<Shape> & { readonly fight?: boolean; readonly map?: boolean; readonly middle?: ReactNode }) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null) return null;
  const hp = m.view?.hp ?? o.run.hp;
  const gold = m.view?.gold ?? o.run.gold;
  const deck = o.run.deck.length;
  const send = props.send;
  return (
    <ShellRunBar
      style={{ position: "absolute", left: 0, top: 0, width: props.box.size.w, height: PHONE.bar, boxSizing: "border-box", gap: GAP, padding: `0 ${PHONE.edge - 4}px` }}
      left={
        <>
          <Act act={actShown(o)} />
          {props.fight !== true && <BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(FIG.hero)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "At 0 the run is over." }} />}
          <BarItem glyph="gold" n={gold} valueOf={VALUE.gold} label={`Coin ${gold}`} tip={{ title: `${gold} coin`, line: "Spent at a shop." }} />
          <Parts parts={o.run.relics} />
        </>
      }
      {...(props.middle === undefined ? {} : { middle: props.middle })}
      right={
        <>
          <Debts gods={o.gods} />
          <Blessings gods={o.gods} />
          <BehindItem o={o} />
          <BarItem glyph="deck" n={deck} valueOf={VALUE.deck} label={`Deck ${deck}`} control={CONTROL.deck} onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${deck} cards`, line: "Every card you own." }} />
          {o.run.map !== undefined && props.map !== false && <BarItem glyph="map" valueOf={undefined} label="Map" control={CONTROL.map} onClick={() => send({ kind: "drawer", open: "map" })} tip={{ title: "Map", line: "Every stop of the act and the roads between them." }} />}
        </>
      }
      variant={o.run.tuning?.name ?? null}
    />
  );
}
