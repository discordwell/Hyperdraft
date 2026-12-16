// The run bar (packet 4: a strip of paper across the top; architect's pages unit): her health, her coin on every page
// of a run (LN294, `screen.money-always-shown`), the board parts she holds, and at the right the debts she owes as the
// gods' crack with its count, each gift she holds, the deck and the map. Each is a glyph and a number with its words a
// tooltip (L74). The fight draws it too. The map is "Map", never the zine (VOICE.md: the zine is the story's word).

import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { BarItem, RunBar as ShellRunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { GIFT_NAME, giftGives } from "../mechanics/debt/hub.ts";
import { BehindItem } from "./grid.tsx";
import { GODS_INK } from "./offer.tsx";
import type { Gift, Owed, RunBarProps } from "./shape.tsx";
import { ART, CONTROL, FIG, VALUE, giftGlyph, pageObs } from "./shape.tsx";

/** The bar's height on a page, in design px. */
export const BAR_H = 40;

/**
 * The run bar at `rect`: health, coin and parts at its left; debts, gifts, the deck and the map at its right; a rest just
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
          <Debts owed={o.owed} />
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

/** A gift as the bar names it, with what it gives. */
const giftWords = (g: Gift, owed: boolean): { readonly title: string; readonly line: string } => ({ title: GIFT_NAME[g], line: `${giftGives(game, g)} ${owed ? "You owe a debt for it." : "It is yours for good."}` });

/**
 * The debts she owes, as the gods' crack with its count (packet 4: the same count as her plate's chip), and each gift
 * she holds by its glyph: violet-edged while it is owed, plain once a 720 let its debt go. Nothing while she holds none.
 */
export function Debts(props: { readonly owed: Owed }) {
  const owed = props.owed.owed;
  const n = owed.length;
  const named = owed.flatMap((d) => (d.gift === null ? [] : [d.gift]));
  const bare = n - named.length;
  const list = [...named.map((g) => GIFT_NAME[g]), ...(bare === 0 ? [] : [bare === 1 ? "one with no gift" : `${bare} with no gift`])];
  const tip = useTip({ title: `You owe ${n} ${n === 1 ? "debt" : "debts"}`, line: `${list.join(", ")}. A Bailiff comes for the oldest when you bail, and for all of them at the boss. A landing that spins all the way to a 720 lets one go.` }, { focusable: false });
  if (n === 0 && props.owed.free.length === 0) return null;
  return (
    <span data-region="debts" className="row" style={{ gap: 6, alignItems: "center", flexWrap: "nowrap" }}>
      {n > 0 && (
        <span {...tip} role="img" aria-label={`Debts ${n}`} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "0 6px", borderRadius: 4, border: `var(--stroke) solid ${GODS_INK}` }}>
          <Glyph name="debt" size={18} />
          <span data-value-of={VALUE.debts}>{n}</span>
        </span>
      )}
      {named.map((g, i) => (
        <HeldGift key={`o${i}-${g}`} gift={g} owed />
      ))}
      {props.owed.free.map((g) => (
        <HeldGift key={`f-${g}`} gift={g} owed={false} />
      ))}
    </span>
  );
}

function HeldGift(props: { readonly gift: Gift; readonly owed: boolean }) {
  const tip = useTip(giftWords(props.gift, props.owed), { focusable: false });
  return (
    <span {...tip} role="img" aria-label={GIFT_NAME[props.gift]} data-gift-held={props.gift} style={{ display: "inline-grid", placeItems: "center", width: 24, height: 24, borderRadius: "50%", border: `var(--stroke-hair) solid ${props.owed ? GODS_INK : "var(--line)"}` }}>
      <Glyph name={giftGlyph(props.gift)} size={16} />
    </span>
  );
}
