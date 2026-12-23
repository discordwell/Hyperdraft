// The dealer's: five cards over three relics and two jars, five to a row, a price under each, and at the side the two
// other things to do there, have a card taken out of the deck and go. What cannot be paid for stays in sight, faded.

import type { ReactNode } from "react";
import { useCallback, useState } from "react";
import type { CardId, FenceView } from "../../../../packages/core/src/index.ts";
import { onMap } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../../content/index.ts";
import { cardFace } from "../pack.tsx";
import { faceOf } from "../table.tsx";
import { Deal } from "./face.tsx";
import { pilesOf } from "./deck.tsx";
import { ThingTile } from "./offers.tsx";
import type { Ware } from "./wares.tsx";
import { Wares } from "./wares.tsx";
import { Out } from "./out.tsx";
import { moreOf } from "./more.ts";
import type { Props } from "./page.tsx";
import { Beside, Heading, Page, Way, keyOf, onPhone, pageObs, unitOf } from "./page.tsx";

/**
 * Whether taking a card out leaves nothing here the player can pay for, so the visit ends with it (core run/fence.ts
 * `leaveIfOneWay`). The removal says so before it is pressed.
 */
export function removalEnds(f: FenceView, gold: number): boolean {
  if (f.removalUsed || !(onMap(game) || game.content.oneWay === "on")) return false;
  const left = gold - f.removalPrice;
  return !f.cards.some((c) => !c.sold && c.price <= left) && !f.relics.some((r) => !r.sold && r.price <= left);
}

/** Why a card stays in the deck while others can come out, or null for the shell's own word (core run/fence.ts `removableAt`). */
export function staysWhy(card: CardId, deck: readonly { readonly card: CardId }[]): string | null {
  const type = (id: CardId) => game.content.cards[id]?.type;
  if (type(card) === "junk") return "Nothing takes it out of your deck.";
  return type(card) === "attack" && deck.filter((c) => type(c.card) === "attack").length === 1 ? "It's your last attack." : null;
}

const jarName = (id: string): string => game.content.favors?.[id as never]?.name ?? id;
const jarSays = (id: string): string => cardFace(`jar_${id}`)?.text ?? "";

export function Shop(props: Props) {
  const [taking, setTaking] = useState(false);
  const shut = useCallback(() => setTaking(false), []);
  const { box, model } = props;
  const o = pageObs(model);
  if (o === null || o.screen.view !== "fence") return null;
  const shop = o.screen;
  const { legal } = model;
  const { gold } = o.run;
  const u = unitOf(box);
  const phone = onPhone(box);
  const can = !shop.removalUsed && gold >= shop.removalPrice;
  const ends = can && removalEnds(shop, gold);
  const open = taking && can;
  const leave = legal.find((l) => l.action.t === "leaveFence");
  return (
    <>
      <div inert={open} style={{ display: "contents" }}>
        <Page {...props} region="fence" className="m-shop">
          <Beside box={box} act={o.run.act} picture="page/shop-1" whole from={1166} fromPhone={null} />
          <Heading>Shop</Heading>
          {phone ? (
            <Wares box={box} wares={[
              ...shop.cards.map((c, i): Ware => ({ id: `card:${c.card.card}`, art: `card/${c.card.card}`, face: faceOf(c.card, 2000 + i), name: c.card.name, says: faceOf(c.card).text, gone: c.sold, k: c.sold ? null : keyOf(legal, (a) => a.t === "buyCard" && a.card === c.card.card), price: <Price n={c.price} full={c.full} sold={c.sold} can={gold >= c.price} /> })),
              ...shop.relics.map((r): Ware => ({ id: `relic:${r.relic}`, art: `relic/${r.relic}`, name: r.name, says: r.text, gone: r.sold, k: r.sold ? null : keyOf(legal, (a) => a.t === "buyRelic" && a.relic === r.relic), price: <Price n={r.price} sold={r.sold} can={gold >= r.price} /> })),
              ...moreOf(o).jars.map((j): Ware => ({ id: `jar:${j.id}`, art: `jar/${j.id}`, name: jarName(j.id), says: jarSays(j.id), gone: j.sold, k: j.key as ActionKey | null, price: <Price n={j.price} sold={j.sold} can={gold >= j.price} note={j.not} /> })),
            ]} />
          ) : (
            <>
              <Deal
                zone="shop"
                fit={{ scale: 1.03 * u, gap: 12 * u, cols: 5 }}
                laid={160}
                cards={shop.cards.map((c, i) => ({ id: c.card.card, face: faceOf(c.card, 2000 + i), k: c.sold ? null : keyOf(legal, (a) => a.t === "buyCard" && a.card === c.card.card), gone: c.sold, under: <Price n={c.price} full={c.full} sold={c.sold} can={gold >= c.price} /> }))}
              />
              <div className="m-shelf">
                {shop.relics.map((r) => (
                  <ThingTile key={r.relic} art={`relic/${r.relic}`} name={r.name} says={r.text} gone={r.sold} k={r.sold ? null : keyOf(legal, (a) => a.t === "buyRelic" && a.relic === r.relic)} cost={<Price n={r.price} sold={r.sold} can={gold >= r.price} />} />
                ))}
                {moreOf(o).jars.map((j) => (
                  <ThingTile key={j.id} art={`jar/${j.id}`} name={jarName(j.id)} says={jarSays(j.id)} gone={j.sold} k={j.key as ActionKey | null} why={j.not ?? undefined} cost={<Price n={j.price} sold={j.sold} can={gold >= j.price} note={j.not} />} />
                ))}
              </div>
            </>
          )}
          <div className="m-counter">
            <OpenDeck price={shop.removalPrice} can={can} used={shop.removalUsed} ends={ends} onOpen={() => setTaking(true)} />
            {leave !== undefined && <div className="m-foot"><Way k={leave.key} on="leave" main>Leave</Way></div>}
          </div>
        </Page>
      </div>
      {open && (
        <Out
          box={box}
          cards={pilesOf(o.run.deck as unknown as Parameters<typeof pilesOf>[0]).map(({ card: c, n }) => ({ uid: c.uid, face: faceOf(c), n, key: keyOf(legal, (a) => a.t === "removeCard" && (a.card as unknown) === c.uid), why: staysWhy(c.card, o.run.deck) }))}
          gone={ends ? "Nothing else here is in your reach, so you leave." : ""}
          price={<Price n={shop.removalPrice} sold={false} can />}
          onBack={shut}
        />
      )}
    </>
  );
}

function Price(props: { readonly n: number; readonly full?: number | undefined; readonly sold: boolean; readonly can: boolean; /** Why it cannot be had, where that is not the price. */ readonly note?: string | null }): ReactNode {
  if (props.sold) return <span className="m-price m-sold">Sold</span>;
  if (props.note != null) return <span className="m-price m-no">{props.note}</span>;
  return (
    <span className="m-price" data-short={props.can ? undefined : ""}>
      <Glyph name="gold" size={24} />
      {props.full !== undefined && <s aria-label={`was ${props.full}`}>{props.full}</s>}
      <b data-half={props.full === undefined ? undefined : ""}>{props.n}</b>
    </span>
  );
}

/** Opens the deck to take a card out of: its price, and whether the visit ends with it. */
function OpenDeck(props: { readonly price: number; readonly can: boolean; readonly used: boolean; readonly ends: boolean; readonly onOpen: () => void }) {
  const line = props.used ? "Once a visit." : !props.can ? "You can't pay for it." : props.ends ? "After that you can pay for nothing else here, so you leave." : "Look through your deck and pick one. Looking is free. It costs more each time.";
  const tip = useTip({ title: `Take a card out: ${props.price} gold`, line });
  return (
    <UiButton control={TAKE_OUT.open} tip={tip} label={`Take a card out of your deck for ${props.price} gold`} disabled={!props.can} onClick={props.onOpen} {...(props.ends ? { attrs: { "data-removal-ends": "true" } } : {})}>
      <span className="m-remove">
        <Glyph name="goes" size={34} />
        <b>Take a card out</b>
        <Price n={props.price} sold={false} can={props.can} />
      </span>
    </UiButton>
  );
}
