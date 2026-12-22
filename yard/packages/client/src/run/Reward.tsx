// The card reward and the relic choice (SPEC §7.3), read by eye (screen R4,
// 2026-12-05): the receipt of the case just closed (its stamp and name, the
// heal and the gold as symbols and numbers, a relic it paid), then the offers.
// Each card is the button that takes it, at reading size; pointing at one adds
// its symbols to the deck strip as ghosts; SKIP takes none. A relic choice
// lays out its one, two or three relics (a boss offers three; the retuning
// run's elites, two), each the button that takes it, and no SKIP, because no
// skip action is legal. The old screen headed "TAKE ONE CARD FOR THE DECK, OR
// SKIP." and a note under it said it again: 33 to 55 words (screen look 3).
// BUILD-WORDS W6 (2026-12-09): no heading over the cards; an elite's or a boss's
// portrait heads the receipt and says whose take they are.

import { useState } from "react";
import type { CardFaceView, CardSymbol, PartView, PassPay } from "@yard/core";
import { partLine, rewardMarks } from "../encounter/band.ts";
import { noirStory } from "@yard/content-noir";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import type { CaseReceipt } from "../shared/session/receipt.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Art } from "../shared/ui/Art.tsx";
import { catalogRow } from "../shared/assets/resolve.ts";
import { Portrait } from "../shared/ui/Face.tsx";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { Find } from "../shared/ui/card/rarity.tsx";
import { RelicTile } from "../shared/ui/RelicTile.tsx";
import type { PieceLook } from "../shared/ui/Piece.tsx";
import { PieceMark, findLook } from "../shared/ui/Piece.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { skin } from "../shared/theme/skin.ts";
import { DeckStrip, Fact, OFFER_K, RunScreen, faceScaleAt } from "./parts.tsx";
import type { Frame } from "../shared/layout/screens.ts";
import { RUN_PHONE, phoneRewardFaceScale, phoneRewardOverflows, phoneTextFloor } from "../shared/layout/run-phone.ts";
import { caseNamed } from "./Calendar.tsx";

/** The portrait at the head of a case's receipt, by the case's name: an elite's or a boss's (the story's `head`), or null. */
function useReceiptHead(caseName: string): string | null {
  const store = useStore();
  const id = caseNamed(store.game.content, caseName);
  const head = noirStory.cases.find((c) => c.case === id)?.head ?? null;
  return head !== null && catalogRow(head) !== null ? head : null;
}

/** The exhibits among the flags a fight wrote: each flag the content gives a name (the words table's), with its meaning. */
function useExhibits(flags: readonly string[]): readonly { readonly id: string; readonly name: string; readonly meaning: string }[] {
  const content = useStore().game.content;
  return flags.flatMap((id) => {
    const def = content.flags[id as keyof typeof content.flags];
    return def?.name === undefined ? [] : [{ id, name: def.name, meaning: def.meaning }];
  });
}

function Receipt(props: { readonly r: CaseReceipt; readonly act: number; readonly relics: readonly { readonly relic: string; readonly name: string; readonly text: string }[] }) {
  const r = props.r;
  const head = useReceiptHead(r.caseName);
  const exhibits = useExhibits(r.flags ?? []);
  return (
    <div data-region="receipt" className="receipt">
      {head !== null && (
        <span className="receipt-head" data-receipt-head={head} aria-hidden="true">
          <Portrait art={head} act={props.act} />
        </span>
      )}
      {/* How the case ended, never when (screen look 1, defect 8; the owner: "I don't want a timer"). */}
      <span className="stamp-big" data-way={r.way}>
        {r.way === "passed" ? "CASE CLOSED" : "CASE CLOSED"}
      </span>
      <div className="display" style={{ fontSize: "var(--fs-xl)", lineHeight: 1.05 }}>
        {r.caseName}
      </div>
      {/* SPEC §15 S14: the receipt shows the heal, a heal of 0 too (at full HP, or under The Float). */}
      <div className="receipt-facts">
        <Fact sym="heal" n={`+${r.heal}`} tip={{ title: `Healed ${r.heal}`, line: `As the case closed. HP ${r.hpAfter} of ${r.maxHp}.` }} data={{ healed: r.heal }} />
        {r.gold > 0 && <Fact sym="coin" n={`+${r.gold}`} tip={{ title: `${r.gold} gold`, line: "" }} data={{ "paid-gold": r.gold }} />}
        {r.optional !== undefined && <OptionalPaid name={r.optional.name} parts={r.optional.parts} />}
      </div>
      {/* The case's find on a line of its own (beside the heal, the gold and an optional step's pay it ran past the
          receipt's edge, Her Mark 4c's look). */}
      {r.find !== undefined && (
        <div className="receipt-find-row">
          <FindPaid find={r.find} act={props.act} />
        </div>
      )}
      {exhibits.length > 0 && (
        <div className="receipt-exhibits">
          {exhibits.map((f) => (
            <Fact key={f.id} sym="casebook" tip={{ title: f.name, line: f.meaning }} data={{ "receipt-exhibit": f.id }}>
              <span className="receipt-exhibit-name">{f.name}</span>
            </Fact>
          ))}
        </div>
      )}
      {r.relics.map((id) => {
        const rel = props.relics.find((x) => x.relic === id);
        return rel === undefined ? null : <RelicTile key={id} relic={id} name={rel.name} text={rel.text} act={props.act} />;
      })}
    </div>
  );
}

/**
 * The case's find (rules 190, 191; Her Mark 4c, K4): the piece it put in the kit, and the one that went out for it struck
 * through; or the find the kit did not take, struck through, and the gold it paid instead. Names under the pointer.
 */
export function FindPaid(props: { readonly find: NonNullable<CaseReceipt["find"]>; readonly act: number }) {
  const f = props.find;
  if ("took" in f && f.took.kind === "book") {
    // The book goes in as page one's picture at reading size (BUILD-WORDS 3, C8: "the book's find is page one's picture,
    // with no words"): a book, a bell, a candle, a mouth, a door, the only telling of what the kit is for. At 44 px it
    // was never read (the Her Mark 4c look, finding 4); the run bar's slot keeps it small after.
    return (
      <span className="receipt-find receipt-page" data-receipt-find="book" data-find="in">
        <PieceMark piece={pieceLook(f.took)} size={PAGE_ONE.w} act={props.act} data={{ "find-took": "book", "page-one": "true" }} style={{ height: "auto", maxWidth: "100%", aspectRatio: `${PAGE_ONE.w} / ${PAGE_ONE.h}` }} />
      </span>
    );
  }
  if ("took" in f) {
    return (
      <span className="receipt-find" data-receipt-find={f.took.kind} data-find="in">
        <PieceMark piece={pieceLook(f.took)} size={44} act={props.act} data={{ "find-took": f.took.kind }} />
        {f.replaced !== null && <PieceMark piece={pieceLook(f.replaced)} size={30} act={props.act} crossed data={{ "find-replaced": f.replaced.kind }} />}
      </span>
    );
  }
  return (
    <span className="receipt-find" data-receipt-find={f.refused.kind} data-find="refused">
      <PieceMark piece={findLook(f.refused)} size={34} act={props.act} crossed data={{ "find-refused": f.refused.kind }} />
      <Fact sym="coin" n={`+${f.gold}`} tip={{ title: `${f.gold} gold`, line: "" }} data={{ "refused-gold": f.gold }} />
    </span>
  );
}

/** Page one on the receipt: the painting's shape (piece.page_one, 923 x 500), 220 px wide, never wider than the receipt. */
const PAGE_ONE = { w: 220, h: 119 } as const;

/** A kit piece's look: its picture, else its kind's. */
const pieceLook = (p: { readonly kind: PieceLook["kind"]; readonly name: string; readonly picture?: string | undefined }): PieceLook => ({ kind: p.kind, name: p.name, picture: p.picture ?? `piece/${p.kind}` });

/** The optional step that filled, after the case's own pay: its marks as the band drew them, its name and pay a tooltip. */
function OptionalPaid(props: { readonly name: string; readonly parts: readonly PartView[] }) {
  const pays = props.parts.filter((p) => p.part !== "flag");
  const line = pays.map((p) => partLine(p, (k) => k)).filter((l): l is string => l !== null).join(" ");
  const marks = rewardMarks(pays);
  if (marks.length === 0) return null;
  return (
    <span className="receipt-optional" data-optional-paid={marks.map((m) => m.sym).join(" ")}>
      {marks.map((m, i) => (
        <Fact key={i} sym={m.sym} n={m.n} tip={{ title: `${props.name} · optional`, line }} />
      ))}
    </span>
  );
}

/** The gap between two card offers. */
const OFFER_GAP = 28;
/** What an offer's button adds to its face's width: `.ware`'s 6 px of padding and its hairline border, each side. */
export const OFFER_WARE = 16;

/**
 * The card offers' scale: OFFER_K's, but never wider than the row holds `n` faces. Rule 100 (the one tuning,
 * 2026-12-08, BRIEF 5.19): an elite's card choice is five, the take's power and rare beside its own three; at OFFER_K's
 * scale five offers made the row about 1390 px at 1440 and 1180 at 1024, wider than the screen. From 1280 the row is
 * the middle column (the receipt's column at least 190 beside it); below, the screen's width.
 */
export function rewardFaceScale(boxWidth: number, n: number): number {
  const k = faceScaleAt(boxWidth, OFFER_K.narrow, OFFER_K.wide);
  if (n <= 0) return k;
  const room = boxWidth >= 1280 ? boxWidth - 2 * 16 - 2 * 24 - 190 : boxWidth - 2 * 12;
  return Math.min(k, Math.floor(((room - (n - 1) * OFFER_GAP - n * OFFER_WARE) / (n * skin.card.wide.w)) * 1000) / 1000);
}

/** A card offered: the button that takes it. */
function Offer(props: { readonly face: CardFaceView; readonly actionKey: string | null; readonly act: number; readonly onGhost: (s: readonly CardSymbol[] | null) => void; readonly textFloor?: number | undefined }) {
  // Every card taken goes into the deck, so the tooltip says nothing more (the words build's screen look, 2026-12-09).
  const tip = useTip({ title: `Take ${props.face.name}`, line: "" });
  return (
    <div className="offer" data-offer={props.face.card} onPointerEnter={() => props.onGhost(props.face.symbols)} onPointerLeave={() => props.onGhost(null)} onFocus={() => props.onGhost(props.face.symbols)} onBlur={() => props.onGhost(null)}>
      <ActionButton actionKey={props.actionKey} className="ware ware-card offer-face" tip={tip} moveOn="take">
        <Find rarity={props.face.rarity}>
          <ScaledCard face={props.face} act={props.act} textFloor={props.textFloor} />
        </Find>
      </ActionButton>
    </div>
  );
}

/** A relic offered: emblem, name and text, the button that takes it. */
function RelicOffer(props: { readonly relic: string; readonly name: string; readonly text: string; readonly actionKey: string | null; readonly act: number; readonly width: number }) {
  const tip = useTip({ title: `Take ${props.name}`, line: "A relic works for the rest of the run." });
  return (
    // Each relic as wide as its share of the row allows, up to its width: three at 300 overran the row at 1280 (the
    // owner, 2026-12-06, BRIEF 5.12: "The side button to move on sometimes was clipped.").
    <div className="relic-offer" data-relic-id={props.relic} style={{ flex: `0 1 ${props.width}px`, minWidth: 0 }}>
      <ActionButton actionKey={props.actionKey} className="ware ware-relic" tip={tip} moveOn="relic">
        <span className="relic-face on-paper" data-relic-face="true">
          <span className="emblem">
            <Art assetKey={`relic/${props.relic}`} act={props.act} fit="contain" />
          </span>
          <span className="nm">{props.name}</span>
          <span className="tx" data-words="rules">
            {props.text}
          </span>
        </span>
      </ActionButton>
    </div>
  );
}

const PayPart = (props: { readonly sym: "heart" | "coin"; readonly n: number }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 3, ["--cut" as string]: "var(--ink)" }}>
    <Sym name={props.sym} size={20} />
    {`+${props.n}`}
  </span>
);

/** Takes none of the cards; what that pays now (core `passPay`) stands on the button in the run bar's own signs. */
function Skip(props: { readonly actionKey: string | null; readonly pay: PassPay | undefined }) {
  const pay = props.pay ?? { health: 0, gold: 0 };
  const parts = [...(pay.health > 0 ? [`${pay.health} HP`] : []), ...(pay.gold > 0 ? [`${pay.gold} gold`] : [])];
  const tip = useTip({ title: "Skip", line: parts.length === 0 ? "Take none of these cards." : `Take none of these cards and get ${parts.join(" and ")}.` });
  return (
    <ActionButton actionKey={props.actionKey} className="btn-big" tip={tip} moveOn="skip">
      <span data-pass-pays={parts.join(" ")} style={{ display: "inline-flex", alignItems: "center", gap: 10, whiteSpace: "nowrap" }}>
        SKIP
        {pay.health > 0 && <PayPart sym="heart" n={pay.health} />}
        {pay.gold > 0 && <PayPart sym="coin" n={pay.gold} />}
      </span>
    </ActionButton>
  );
}

export function Reward(props: { readonly frame: Frame }) {
  const snap = useSnap();
  const [ghost, setGhost] = useState<readonly CardSymbol[] | null>(null);
  const obs = snap.shown;
  if (obs === null || obs.screen.view !== "reward") return null;
  const choice = obs.screen.choice;
  const r = snap.receipt;
  const act = obs.run.act;
  const taken = new Set<string>();
  // One relic stands wide, two and three narrower, so three fit beside each other at 1024.
  const relicWidth = choice.choice === "card" ? 0 : choice.options.length <= 1 ? 380 : choice.options.length === 2 ? 340 : 300;
  // The offers' scale, continuous across the layout's step at 1280 (parts.tsx faceScaleAt), never wider than the row.
  const n = choice.choice === "card" ? choice.options.length : 0;
  // On a phone the receipt is a column at the left and the offers are as large as the height holds (run-phone.ts).
  const phone = props.frame.form === "phone";
  const faceK = phone ? phoneRewardFaceScale(props.frame.size, n) : rewardFaceScale(props.frame.size.w, n);
  const floor = phone ? phoneTextFloor(faceK) : undefined;
  const scrolls = phone && phoneRewardOverflows(props.frame.size, n, faceK);
  return (
    <RunScreen region="reward" room={snap.room === null ? undefined : { art: snap.room, act }}>
      <div className="reward-grid">
        <div className="reward-receipt">{r !== null && <Receipt r={r} act={act} relics={obs.run.relics} />}</div>
        <div className="col" style={{ gap: 18, minHeight: 0, alignItems: "center", justifyContent: "center" }}>
          <div data-region="options" data-choice={choice.choice} className="row" style={{ maxWidth: "100%", gap: phone ? RUN_PHONE.offerGap : OFFER_GAP, alignItems: choice.choice === "card" ? "flex-start" : "stretch", justifyContent: scrolls ? "flex-start" : "center", flexWrap: "nowrap", ["--face-k" as string]: faceK, ...(scrolls ? { overflowX: "auto", alignSelf: "stretch" } : {}) }}>
            {choice.choice === "card"
              ? choice.options.map((o, i) => {
                  // Two offers of one card share a key; the first carries it (one control per key, SPEC §14.1).
                  const key = taken.has(o.card) ? null : keyOf(obs, "takeCard", (a) => a.card === o.card);
                  taken.add(o.card);
                  return <Offer key={i} face={o} actionKey={key} act={act} onGhost={setGhost} textFloor={floor} />;
                })
              : choice.options.map((o) => <RelicOffer key={o.relic} relic={o.relic} name={o.name} text={o.text} act={act} width={relicWidth} actionKey={keyOf(obs, "takeRelic", (a) => a.relic === o.relic)} />)}
          </div>
        </div>
        <div className="reward-foot">
          <DeckStrip deck={obs.run.deck} ghost={ghost} />
          {choice.choice === "card" && <Skip actionKey={keyOf(obs, "skipCard")} pay={choice.pass} />}
        </div>
      </div>
    </RunScreen>
  );
}
