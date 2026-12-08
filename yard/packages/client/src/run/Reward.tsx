// The card reward and the relic choice (SPEC §7.3), read by eye (screen R4,
// 2026-12-05): the receipt of the case just closed (its stamp and name, the
// heal and the gold as symbols and numbers, a relic it paid), then the offers.
// Each card is the button that takes it, at reading size; pointing at one adds
// its symbols to the deck strip as ghosts; SKIP takes none. A relic choice
// lays out its one, two or three relics (a boss offers three; the retuning
// run's elites, two), each the button that takes it, and no SKIP, because no
// skip action is legal. The old screen headed "TAKE ONE CARD FOR THE DECK, OR
// SKIP." and a note under it said it again: 33 to 55 words (screen look 3).

import { useState } from "react";
import type { CardFaceView, CardSymbol, CaseId, Content } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { JournalEntry } from "../shared/session/journal.ts";
import { keyOf } from "../shared/app/legal.ts";
import type { CaseReceipt } from "../shared/session/receipt.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Art } from "../shared/ui/Art.tsx";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { Find } from "../shared/ui/card/rarity.tsx";
import { RelicTile } from "../shared/ui/RelicTile.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { DeckStrip, Fact, OFFER_K, RunScreen, faceScaleAt } from "./parts.tsx";
import type { Frame } from "../shared/layout/screens.ts";

function Receipt(props: { readonly r: CaseReceipt; readonly act: number; readonly relics: readonly { readonly relic: string; readonly name: string; readonly text: string }[] }) {
  const r = props.r;
  return (
    <div data-region="receipt" className="receipt">
      {/* How the case ended, never when (screen look 1, defect 8; the owner: "I don't want a timer"). */}
      <span className="stamp-big" data-way={r.way}>
        {r.way === "passed" ? "CASE PASSED" : "CASE CLOSED"}
      </span>
      <div className="display" style={{ fontSize: "var(--fs-xl)", lineHeight: 1.05 }}>
        {r.caseName}
      </div>
      {/* SPEC §15 S14: the receipt shows the heal, a heal of 0 too (at full HP, or under Four Dollars). */}
      <div className="receipt-facts">
        <Fact sym="heal" n={`+${r.heal}`} tip={{ title: `Healed ${r.heal}`, line: `As the case closed. HP ${r.hpAfter} of ${r.maxHp}.` }} data={{ healed: r.heal }} />
        {r.gold > 0 && <Fact sym="coin" n={`+${r.gold}`} tip={{ title: `${r.gold} gold`, line: "What the case paid." }} data={{ "paid-gold": r.gold }} />}
      </div>
      {r.relics.map((id) => {
        const rel = props.relics.find((x) => x.relic === id);
        return rel === undefined ? null : <RelicTile key={id} relic={id} name={rel.name} text={rel.text} act={props.act} />;
      })}
    </div>
  );
}

/** A card offered: the button that takes it. */
function Offer(props: { readonly face: CardFaceView; readonly actionKey: string | null; readonly act: number; readonly onGhost: (s: readonly CardSymbol[] | null) => void }) {
  const tip = useTip({ title: `Take ${props.face.name}`, line: "It goes into your deck." });
  return (
    <div className="offer" data-offer={props.face.card} onPointerEnter={() => props.onGhost(props.face.symbols)} onPointerLeave={() => props.onGhost(null)} onFocus={() => props.onGhost(props.face.symbols)} onBlur={() => props.onGhost(null)}>
      <ActionButton actionKey={props.actionKey} className="ware ware-card offer-face" tip={tip} moveOn="take">
        <Find rarity={props.face.rarity}>
          <ScaledCard face={props.face} act={props.act} />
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

function Skip(props: { readonly actionKey: string | null }) {
  const tip = useTip({ title: "Skip", line: "Take none of these cards." });
  return (
    <ActionButton actionKey={props.actionKey} className="btn-big" tip={tip} moveOn="skip">
      SKIP
    </ActionButton>
  );
}

/**
 * An elite's take (teeth, gameplay-client-asks.md, 2026-12-07; the owner, BRIEF 5.10 and 5.11): closing an Act 1 elite's
 * case opens its relic, its card, then the take, a choice of rares titled by the case ("Big Sal's take"). The take is
 * the card choice after the case's own card, or its first when the lead had soured (it pays no card then). Null for any
 * other screen.
 */
export function takeTitle(content: Content, closed: CaseId | null, journal: readonly JournalEntry[], soured: boolean): string | null {
  const def = closed === null ? undefined : content.cases[closed];
  if (def?.tier !== "elite") return null;
  const since = journal.length - 1 - journal.findLastIndex((e) => e.caseName !== null);
  const chosen = journal.slice(journal.length - since).filter((e) => e.t === "takeCard" || e.t === "skipCard").length;
  if (chosen < (soured ? 0 : 1)) return null;
  const who = def.opening?.who;
  const name = who?.by === "enemy" ? (content.enemies[who.enemy]?.name ?? null) : null;
  return name === null ? `${def.name}: the take` : `${name}'s take`;
}

export function Reward(props: { readonly frame: Frame }) {
  const store = useStore();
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
  // The offers' scale, continuous across the layout's step at 1280 (parts.tsx faceScaleAt).
  const faceK = faceScaleAt(props.frame.size.w, OFFER_K.narrow, OFFER_K.wide);
  const followed = store.currentSession()?.followed() ?? null;
  const soured = followed !== null && followed.pays.every((p) => !p.card);
  const take = choice.choice === "card" ? takeTitle(store.game.content, snap.encounter?.case.id ?? null, snap.journal, soured) : null;
  return (
    <RunScreen region="reward">
      <div className="reward-grid">
        <div className="reward-receipt">{r !== null && <Receipt r={r} act={act} relics={obs.run.relics} />}</div>
        <div className="col" style={{ gap: 18, minHeight: 0, alignItems: "center", justifyContent: "center" }}>
          {take !== null && (
            <div className="display" data-region="take" style={{ fontSize: "var(--fs-xl)", letterSpacing: "0.04em" }}>
              {take.toUpperCase()}
            </div>
          )}
          <div data-region="options" data-choice={choice.choice} className="row" style={{ maxWidth: "100%", gap: 28, alignItems: choice.choice === "card" ? "flex-start" : "stretch", justifyContent: "center", flexWrap: "nowrap", ["--face-k" as string]: faceK }}>
            {choice.choice === "card"
              ? choice.options.map((o, i) => {
                  // Two offers of one card share a key; the first carries it (one control per key, SPEC §14.1).
                  const key = taken.has(o.card) ? null : keyOf(obs, "takeCard", (a) => a.card === o.card);
                  taken.add(o.card);
                  return <Offer key={i} face={o} actionKey={key} act={act} onGhost={setGhost} />;
                })
              : choice.options.map((o) => <RelicOffer key={o.relic} relic={o.relic} name={o.name} text={o.text} act={act} width={relicWidth} actionKey={keyOf(obs, "takeRelic", (a) => a.relic === o.relic)} />)}
          </div>
        </div>
        <div className="reward-foot">
          <DeckStrip deck={obs.run.deck} ghost={ghost} />
          {choice.choice === "card" && <Skip actionKey={keyOf(obs, "skipCard")} />}
        </div>
      </div>
    </RunScreen>
  );
}
