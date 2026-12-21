// The run bar (packet 4: a strip of paper across the top; architect's pages unit): her health, her coin on every page
// of a run (LN294, `screen.money-always-shown`), the board parts she holds, and at the right the debts she owes as the
// gods' crack with its count and the gods' eight places (two an act, LN612; T4 r4 unit client, 2026-12-20), the deck and
// the map. Each is a glyph and a number with its words a tooltip (L74). The fight draws it too. The map is "Map", never
// the zine (VOICE.md: the zine is the story's word).

import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { BarItem, RunBar as ShellRunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { blessingsOf } from "../mechanics/debt/blessings.ts";
import type { Arm, BlessingId } from "../mechanics/types.ts";
import { BehindItem } from "./grid.tsx";
import { GODS_INK, debtMeans, godName } from "./offer.tsx";
import type { Gods as GodsView, Kind, RunBarProps } from "./shape.tsx";
import { ART, CONTROL, FIG, VALUE, godGlyph, pageObs } from "./shape.tsx";

/** The bar's height on a page, in design px. */
export const BAR_H = 40;

/**
 * The run bar at `rect`: health, coin and parts at its left; the gods, the deck and the map at its right; a rest just
 * taken, what it healed, in its middle until the next step. `map` false leaves the map's button off (the run page, which
 * is the map).
 */
export function RunBar(props: RunBarProps & { readonly map?: boolean }) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null) return null;
  const r = props.rect;
  const hp = m.view?.hp ?? o.run.hp;
  // The coin as the replay has folded it, as the health is: a loot takes it on the blow (T7 r2, looker-screen 2: after a
  // bail the bar kept its coin until her next turn).
  const gold = m.view?.gold ?? o.run.gold;
  const send = props.send;
  const deck = o.run.deck.length;
  return (
    <ShellRunBar
      style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, boxSizing: "border-box" }}
      left={
        <>
          <BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(FIG.hero)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "At 0 the run is over." }} />
          <BarItem glyph="gold" n={gold} valueOf={VALUE.gold} label={`Coin ${gold}`} tip={{ title: `${gold} coin`, line: "Spent at a shop." }} />
          {o.run.relics.length > 0 && (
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

/**
 * The gods on the run bar (synthesis 2.7, 2.8; LN612): the debts she owes, as the gods' crack with its count, and the
 * eight places of their blessings, two an act. A place holds its blessing's god's mark, dim while it sleeps (the session
 * arm: until its debt is paid); a place left empty goes dark once its act is over. Nothing while she holds none and owes
 * none.
 */
export function Gods(props: { readonly gods: GodsView }) {
  const g = props.gods;
  const owed = g.owed;
  const n = owed.length;
  const held = g.places.filter((p) => p.blessing !== null).length;
  const list = owed.map((d) => `${godName(d.god)}${d.bailiff === "standing" ? ", whose Bailiff stands" : ""}`);
  const tip = useTip({ title: `You owe ${n} ${n === 1 ? "debt" : "debts"}`, line: `${list.join("; ")}. ${debtMeans(g.arm)}` }, { focusable: false });
  if (n === 0 && held === 0) return null;
  return (
    <span data-region="debts" className="row" style={{ gap: 6, alignItems: "center", flexWrap: "nowrap" }}>
      {n > 0 && (
        <span {...tip} role="img" aria-label={`Debts ${n}`} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "0 6px", borderRadius: 4, border: `var(--stroke) solid ${GODS_INK}` }}>
          <Glyph name="debt" size={18} />
          <span data-value-of={VALUE.debts}>{n}</span>
        </span>
      )}
      <span data-region="blessings" data-value-of={VALUE.blessings} data-n={held} className="row" style={{ gap: 2, alignItems: "center", flexWrap: "nowrap" }}>
        <span hidden>{held}</span>
        {g.places.map((p, i) => (
          <Place key={i} place={p} arm={g.arm} owed={owed.some((d) => d.blessing === p.blessing?.id)} gap={i % 2 === 1 && i < g.places.length - 1} />
        ))}
      </span>
    </span>
  );
}

/** One of the gods' eight places: its blessing by its god's mark, or empty, or dark once its act is over. */
function Place(props: { readonly place: GodsView["places"][number]; readonly arm: Arm; readonly owed: boolean; readonly gap: boolean }) {
  const p = props.place;
  const b = p.blessing;
  const words = b === null ? null : blessingSays(props.arm, b.id);
  const state = b === null ? (p.dark ? `Act ${p.act} is over: this place stays empty.` : `A blessing taken in Act ${p.act} goes here.`) : !b.awake ? "It sleeps until its debt is paid." : props.owed ? "You owe a debt for it." : "It is yours for good.";
  const tip = useTip({ title: b === null ? `Act ${p.act}: an empty place` : `${b.name}, of ${godName(b.god)}`, line: words === null ? state : `${words} ${state}` }, { focusable: false });
  return (
    <span
      {...tip}
      role="img"
      aria-label={b === null ? `Act ${p.act}: empty` : b.name}
      data-place={p.act}
      {...(b === null ? {} : { "data-blessing": b.id, "data-god": b.god, "data-awake": String(b.awake) })}
      {...(p.dark ? { "data-dark": "true" } : {})}
      style={{ display: "inline-grid", placeItems: "center", width: 22, height: 22, marginRight: props.gap ? 5 : 0, borderRadius: "50%", border: `var(--stroke-hair) ${b === null ? "dashed" : "solid"} ${GODS_INK}`, background: p.dark ? "var(--ink)" : "transparent", opacity: b !== null && !b.awake ? 0.55 : p.dark ? 0.8 : 1 }}
    >
      {b !== null && <Glyph name={godGlyph(b.god)} size={15} />}
    </span>
  );
}
