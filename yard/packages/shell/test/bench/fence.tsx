// The bench's shop (the Fence), on both forms: the template's, with its removal behind a press (ledger row LN539, page.ts
// `Gesture`). REMOVE A CARD opens the deck, each card of it a removal; BACK (`data-control="back"`, page.ts `WAY_BACK`)
// closes it with nothing taken. Whether it is open is the bench slice's (slice.tsx `removing`), so a frame draws it open
// (facts.tsx `fence-remove`) and the harness backs out of it as a player does (gfx/drive.ts `backOut`).
// Opening moves nothing a player just pressed: REMOVE A CARD turns into BACK where it stands, and the deck opens below
// it on a page laid from its top. The kit verifier, round 1, 2026-12-20: the shop's column was centred, so opening
// moved it up, a card of the deck came to lie where REMOVE A CARD had been, and a double click (two quick taps) took out
// a card no one chose. Now a second press meets BACK (gfx/drive.ts `pressAgain`).

import type { ViewProps } from "../../src/game.ts";
import { WAY_BACK } from "../../src/page.ts";
import { PHONE } from "../../src/theme/css.ts";
import { TipButton } from "../../src/ui/Button.tsx";
import { Glyph } from "../../src/ui/Glyph.tsx";
import { useTip } from "../../src/ui/Tip.tsx";
import type { Shape } from "../../../../harness/scaffold/client/engine.tsx";
import { Actions as DeskActions, Bar as DeskBar, Body as DeskBody, Offered as DeskOffered, Price as DeskPrice, removalEnds } from "../../../../harness/scaffold/client/views.tsx";
import { Actions, Bar, Body, Offered, SMALL } from "./phone/pages.tsx";

/** The control that opens the deck to take a card out: each removal's gesture is reached through it (its `via`, index.tsx). */
export const REMOVE_OPENER = '[data-control="remove-card"]';

/** REMOVE A CARD's width, which BACK keeps when the button turns into it. */
const OPENER_W = "10.5em";

/** A shop page's props: the template's, whether the deck is open to take a card out, and the press that opens or shuts it. */
export type FenceProps = ViewProps<Shape> & { readonly removing: boolean; readonly open: (open: boolean) => void };

const shopOf = (props: FenceProps) => {
  const o = props.model.shown ?? props.model.obs;
  return o !== null && o.screen.view === "fence" ? { o, fence: o.screen } : null;
};

const buyKey = (props: FenceProps, card: string) => props.model.legal.find((l) => l.action.t === "buyCard" && l.action.card === card)?.key ?? null;
const notCards = (l: FenceProps["model"]["legal"][number]) => l.action.t === "buyCard" || l.action.t === "removeCard";
const leave = (l: FenceProps["model"]["legal"][number]) => (l.action.t === "leaveFence" ? "leave" : undefined);

/** The desk shop's column laid from the top of its body (the template's body centres it): the deck grows below, moving nothing above it. */
const FROM_TOP = { alignSelf: "stretch", flex: "1 1 auto", minHeight: 0, alignItems: "center", justifyContent: "flex-start", gap: 20 } as const;

export function DeskFence(props: FenceProps) {
  const shop = shopOf(props);
  return (
    <>
      <DeskBar {...props} dress={null} />
      <DeskBody region="fence">
        <div className="col" style={FROM_TOP}>
          {shop !== null && <DeskOffered zone="shop" cards={shop.fence.cards.map((c, i) => ({ face: c.card, key: c.sold ? null : buyKey(props, c.card.card), uid: 2000 + i }))} />}
          <Removal {...props} phone={false} />
          <DeskActions legal={props.model.legal} except={notCards} moveOn={leave} />
        </div>
      </DeskBody>
    </>
  );
}

export function PhoneFence(props: FenceProps) {
  const shop = shopOf(props);
  return (
    <>
      <Bar {...props} />
      <Body region="fence" align="start">
        <Actions legal={props.model.legal} except={notCards} moveOn={leave} />
        {shop !== null && <Offered zone="shop" size={SMALL} cards={shop.fence.cards.map((c, i) => ({ face: c.card, key: c.sold ? null : buyKey(props, c.card.card), uid: 2000 + i }))} />}
        <Removal {...props} phone />
      </Body>
    </>
  );
}

/**
 * The removal: what it costs and REMOVE A CARD; pressed, BACK in its place and the deck under it, each card the button
 * that takes it out. REMOVE A CARD and BACK are one button, of one width, in one place: a second press where the first
 * was meets BACK. With no removal to pay for, its price alone.
 */
function Removal(props: FenceProps & { readonly phone: boolean }) {
  const shop = shopOf(props);
  if (shop === null || shop.fence.removalUsed) return null;
  const { o, fence } = shop;
  const remove = (uid: number) => props.model.legal.find((l) => l.action.t === "removeCard" && l.action.card === uid)?.key ?? null;
  const can = o.run.deck.some((c) => remove(c.uid) !== null);
  const open = can && props.removing;
  const ends = removalEnds(fence, o.run.gold);
  const tap = props.phone ? { minHeight: PHONE.tap } : undefined;
  const cards = o.run.deck.map((c) => ({ face: c, key: remove(c.uid), uid: c.uid }));
  return (
    <div className="col" style={{ alignItems: "center", gap: props.phone ? PHONE.gap : 8, flexShrink: 0 }}>
      <div className="row" style={{ alignItems: "center", justifyContent: "center", gap: props.phone ? PHONE.gap : 10 }}>
        {props.phone ? <PhonePrice n={fence.removalPrice} ends={ends} /> : <DeskPrice n={fence.removalPrice} ends={ends} />}
        {can && (
          <TipButton
            data-control={open ? WAY_BACK : "remove-card"}
            words={open ? { title: "Back", line: "Puts your deck away. Nothing is taken out." } : { title: `Remove a card: ${fence.removalPrice} gold`, line: "Shows your deck. Pick the card to take out." }}
            onClick={() => props.open(!open)}
            style={{ ...tap, minWidth: OPENER_W }}
          >
            {open ? "BACK" : "REMOVE A CARD"}
          </TipButton>
        )}
      </div>
      {open && (props.phone ? <Offered zone="remove" size={SMALL} cards={cards} /> : <DeskOffered zone="remove" small cards={cards} />)}
    </div>
  );
}

/** What a removal costs on a phone, a tap high, and where it leaves nothing to pay for, that it ends the visit. */
function PhonePrice(props: { readonly n: number; readonly ends: boolean }) {
  const tip = useTip({ title: `Remove a card: ${props.n} gold`, line: props.ends ? "Pick a card of your deck to take it out. Then nothing here is left that you can pay for, so your visit ends." : "Pick a card of your deck to take it out." });
  return (
    <span className="row" style={{ alignItems: "center", gap: PHONE.gap, flexShrink: 0 }}>
      <span {...tip} role="img" aria-label={`Remove a card for ${props.n} gold`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-lg)", minHeight: PHONE.tap }}>
        <Glyph name="junk" size={22} />
        <Glyph name="gold" size={22} />
        <span>{props.n}</span>
      </span>
      {props.ends && <span data-removal-ends="true">Ends your visit</span>}
    </span>
  );
}
