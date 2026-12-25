// The dealer's: five cards, three relics and two jars on his stall (stall.tsx), a price at each, and the two other things to
// do there, have a card taken out of the deck and go. What cannot be paid for stays in sight, in ink.

import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CardId, FenceView } from "../../../../packages/core/src/index.ts";
import { onMap } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../../content/index.ts";
import { cardFace } from "../pack.tsx";
import { stroke } from "../signs/brush.ts";
import { faceOf } from "../table.tsx";
import { pilesOf } from "./deck.tsx";
import { Undo } from "./binding.tsx";
import { Slip } from "./entry.tsx";
import { usePace } from "./goes.tsx";
import { Wares } from "./wares.tsx";
import type { Ware } from "./stall.tsx";
import { Halved, Stall } from "./stall.tsx";
import { Out } from "./out.tsx";
import { changed } from "./whole.tsx";
import { moreOf, takesOut } from "./more.ts";
import { pearls } from "../../mechanics/kinds.ts";
import type { Props } from "./page.tsx";
import { Heading, Page, Way, keyOf, onPhone, pageObs, unitOf } from "./page.tsx";

/**
 * Whether taking a card out leaves nothing here the player can pay for, so the visit ends with it (core run/fence.ts
 * `leaveIfOneWay`). The removal says so before it is pressed.
 */
export function removalEnds(f: FenceView, gold: number): boolean {
  if (f.removalUsed || !(onMap(game) || game.content.oneWay === "on")) return false;
  const left = gold - f.removalPrice;
  return !f.cards.some((c) => !c.sold && c.price <= left) && !f.relics.some((r) => !r.sold && r.price <= left);
}

/** Why a card stays in the deck while others can come out (core run/fence.ts `removableAt`), or null: what nothing takes out says so in its own words. */
function staysWhy(card: CardId, deck: readonly { readonly card: CardId }[]): string | null {
  const attack = (id: CardId): boolean => game.content.cards[id]?.type === "attack";
  return attack(card) && deck.filter((c) => attack(c.card)).length === 1 ? "It's your last attack." : null;
}

const jarName = (id: string): string => game.content.favors?.[id as never]?.name ?? id;
const jarSays = (id: string): string => cardFace(`jar_${id}`)?.text ?? "";

export function Shop(props: Props) {
  const { box, model, send } = props;
  const taking = useCallback((on: boolean) => send({ kind: "local", msg: { t: "taking", on } }), [send]);
  const o = pageObs(model);
  if (o === null || o.screen.view !== "fence") return null;
  const shop = o.screen;
  const { legal } = model;
  const { gold } = o.run;
  const u = unitOf(box);
  const phone = onPhone(box);
  const can = !shop.removalUsed && gold >= shop.removalPrice;
  const ends = can && removalEnds(shop, gold);
  const open = takesOut(model), short = (price: number): number => Math.max(0, price - gold);
  const { shown, obs } = model, cut = shown === null || obs === null || shown === obs ? null : ((shown.run.deck.find((c) => !obs.run.deck.some((d) => d.uid === c.uid))?.uid ?? null) as number | null);
  const relics = o.run.relics.map((r) => r.relic), leave = legal.find((l) => l.action.t === "leaveFence");
  const wares: readonly Ware[] = [
    ...shop.cards.map((c, i): Ware => ({ id: `card:${c.card.card}`, art: `card/${c.card.card}`, face: faceOf(c.card, 2000 + i), name: c.card.name, says: faceOf(c.card).text, gone: c.sold, k: c.sold ? null : keyOf(legal, (a) => a.t === "buyCard" && a.card === c.card.card), short: short(c.price), price: <Price n={c.price} full={c.full} sold={c.sold} short={short(c.price)} /> })),
    ...shop.relics.map((r): Ware => ({ id: `relic:${r.relic}`, art: `relic/${r.relic}`, name: r.name, says: r.text, gone: r.sold, k: r.sold ? null : keyOf(legal, (a) => a.t === "buyRelic" && a.relic === r.relic), short: short(r.price), price: <Price n={r.price} sold={r.sold} short={short(r.price)} /> })),
    ...moreOf(o).jars.map((j): Ware => ({ id: `jar:${j.id}`, art: `jar/${j.id}`, name: jarName(j.id), says: jarSays(j.id), gone: j.sold, k: j.key as ActionKey | null, why: j.not ?? undefined, short: j.not === null ? short(j.price) : 0, price: <Price n={j.price} sold={j.sold} short={j.not === null ? short(j.price) : 0} noRoom={j.not !== null} /> })),
  ];
  const out = shop.removalUsed ? null : <OpenDeck price={shop.removalPrice} short={short(shop.removalPrice)} can={can} ends={ends} onOpen={() => taking(true)} />;
  const on = leave === undefined ? null : <Way k={leave.key} on="leave" main>Leave</Way>;
  // What the run has bought here already, while the page still shows it on its way to her.
  const bought = model.obs?.screen.view === "fence" ? model.obs.screen : shop, sold = bought.cards.filter((c) => c.sold).length + (bought.removalUsed ? 1 : 0);
  const paid = model.obs === null || bought === shop || bought.removalUsed !== shop.removalUsed ? 0 : gold - model.obs.run.gold;
  return (
    <>
      <div inert={open} style={{ display: "contents" }}>
        <Page {...props} region="fence" className="m-shop">
          <Heading>Shop</Heading>
          {phone ? (
            <Wares box={box} act={o.run.act} wares={wares} sold={sold}>{out}{on}</Wares>
          ) : <Stall box={box} act={o.run.act} wares={wares} sold={sold} paid={paid} last={out}>{on !== null && <div className="m-foot">{on}</div>}</Stall>}
        </Page>
      </div>
      {open && <nav data-region="run-bar" style={{ display: "contents" }}><Undo /></nav>}
      {open && (
        <Out
          box={box}
          cards={pilesOf(o.run.deck as unknown as Parameters<typeof pilesOf>[0]).map(({ card: c, n }) => ({ uid: c.uid, face: changed(faceOf(c), relics), n, key: keyOf(legal, (a) => a.t === "removeCard" && (a.card as unknown) === c.uid), note: staysWhy(c.card, o.run.deck) }))}
          relics={relics}
          line={!ends ? "A shop takes out only one, and the next shop asks more." : phone ? "After this you have to leave." : "Nothing else here is in your reach, so you leave."}
          price={<Price n={shop.removalPrice} sold={false} short={0} />}
          cut={cut}
          onBack={() => taking(false)}
        />
      )}
    </>
  );
}

/** A price that is too high is underlined in so long, and says what is missing for so long after a finger's press, or until a mouse leaves it; then both fade, in ms. */
const UNDER_MS = 160, SAYS_MS = 1500, FADES_MS = 240;
/** The line, in one stroke of the pen. */
const UNDER = stroke(5, 1, 5, 30, 3.6, 64, 4.8, 95, 2.8);

/**
 * What a thing costs. Pressed where she has too little, a red line is drawn under it, and beside it stands how much she
 * lacks (the refusal of this book, asked for on 2026-12-23: nothing shakes). So it is with a jar when she can carry no more:
 * those words in the price's place lay over the label and the wood (a stranger, 2026-12-24).
 */
function Price(props: { readonly n: number; readonly full?: number | undefined; readonly sold: boolean; /** The pearls she lacks for it. */ readonly short: number; /** It is a jar, and she carries all she can. */ readonly noRoom?: boolean }): ReactNode {
  const { short } = props, shut = short > 0 || props.noRoom === true, pace = usePace(), at = useRef<HTMLSpanElement>(null), [asked, setAsked] = useState<"said" | "goes" | null>(null);
  useEffect(() => {
    // A control that is shut gives no click. On a phone the finger that comes down may be moving the shelf, and the page it opens says it.
    const ware = at.current?.closest<HTMLElement>("button:not(.m-ware)");
    if (!shut || !ware) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const goes = (): void => {
      clearTimeout(t);
      setAsked((a) => (a === null ? null : "goes"));
      t = setTimeout(() => setAsked(null), FADES_MS * pace);
    };
    const ask = (e: PointerEvent): void => {
      clearTimeout(t);
      setAsked("said");
      if (e.pointerType !== "mouse") t = setTimeout(goes, SAYS_MS);
    };
    const leaves = (e: PointerEvent): void => { if (e.pointerType === "mouse") goes(); };
    ware.addEventListener("pointerdown", ask);
    ware.addEventListener("pointerleave", leaves);
    return () => {
      clearTimeout(t);
      setAsked(null);
      ware.removeEventListener("pointerdown", ask);
      ware.removeEventListener("pointerleave", leaves);
    };
  }, [shut, short, pace]);
  const fades = { transitionDuration: `${FADES_MS * pace}ms` };
  if (props.sold) return <span className="m-price m-sold">Sold</span>;
  return (
    <span ref={at} className="m-price" data-tip-clear="" data-short={shut ? "" : undefined} data-asked={asked ?? undefined}>
      <Glyph name="gold" size={24} />
      {props.full !== undefined && <s aria-label={`was ${props.full}`}>{props.full}</s>}
      <b data-half={props.full === undefined ? undefined : ""}>{props.n}</b>
      {asked !== null && <><svg className="m-under" viewBox="0 0 96 8" aria-hidden style={{ ...fades, animationDuration: `${UNDER_MS * pace}ms` }}><path d={UNDER} /></svg><em role="status" style={fades}>{props.noRoom === true ? "no room" : `${short} short`}</em></>}
    </span>
  );
}

/** Opens the deck to take a card out of: its price, and whether the visit ends with it. */
function OpenDeck(props: { readonly price: number; readonly short: number; readonly can: boolean; readonly ends: boolean; readonly onOpen: () => void }) {
  const line = !props.can ? "You can't pay for it." : props.ends ? "After that you can pay for nothing else here, so you leave." : "Look through your deck and pick one. Looking is free. A shop takes out only one, and the next shop asks more.";
  const tip = useTip({ title: `Take a card out: ${pearls(props.price)}`, line });
  return (
    <UiButton control={TAKE_OUT.open} tip={tip} label={`Take a card out of your deck for ${pearls(props.price)}`} disabled={!props.can} onClick={props.onOpen} {...(props.ends ? { attrs: { "data-removal-ends": "true" } } : {})}>
      <span className="m-remove">
        <Slip />
        <Halved />
        <b>Take a card out</b>
        <Price n={props.price} sold={false} short={props.short} />
      </span>
    </UiButton>
  );
}
