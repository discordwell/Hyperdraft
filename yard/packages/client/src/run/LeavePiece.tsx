// A piece for a kit that is full (core run/kit.ts leavePiece): the kit's three and the new one beside each other, each
// with what it does in the last case, and a button under each that leaves that one behind. All four are seen at once, and
// the new one can be left (the owner, 2026-12-22: "Take 1 leave 2 *in order* feels unsatisfying"; "it would be nice to be
// able to avoid taking them if we desire").

import type { LeavingPieceView } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import type { Frame } from "../shared/layout/screens.ts";
import { WIDE } from "../shared/layout/screens.ts";
import { Art } from "../shared/ui/Art.tsx";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { Receipt } from "./Reward.tsx";
import { RunScreen, symbolCounts, useRoom } from "./parts.tsx";

function Piece(props: { readonly piece: LeavingPieceView; readonly inDeck: number; readonly actionKey: string | null; readonly act: number; readonly width: number }) {
  const { piece: p } = props;
  const tip = useTip({ title: p.name, line: "", page: "t:piece" });
  return (
    <div className="relic-offer piece-offer" data-piece-offer={p.kind} data-new={p.pays === undefined ? undefined : "true"} style={{ flex: `0 1 ${props.width}px`, minWidth: 0 }}>
      <span {...tip} className="relic-face on-paper">
        {p.pays !== undefined && <span className="piece-new display">NEW</span>}
        <span className="emblem">
          <Art assetKey={p.picture} act={props.act} fit="contain" />
        </span>
        <span className="nm">{p.name}</span>
        <span className="piece-symbol">
          <Sym name={p.symbol} size={20} />
          {props.inDeck} in your deck
        </span>
        <span className="tx">{p.says}</span>
      </span>
      <ActionButton actionKey={props.actionKey} moveOn="leave">
        LEAVE IT
        {p.pays !== undefined && (
          <>
            {" "}
            <Sym name="coin" size={18} style={{ ["--cut" as string]: "var(--ink)" }} /> +{p.pays}
          </>
        )}
      </ActionButton>
    </div>
  );
}

export function LeavePiece(props: { readonly frame: Frame; readonly pieces: readonly LeavingPieceView[] }) {
  const snap = useSnap();
  const room = useRoom(props.frame);
  const obs = snap.shown;
  if (obs === null) return null;
  const { act, deck, relics } = obs.run;
  const counts = symbolCounts(deck);
  return (
    <RunScreen region="study" room={room}>
      <div className="reward-grid" data-glide="" data-paid-work="leavePiece">
        <div className="reward-receipt">{snap.receipt !== null && <Receipt r={snap.receipt} act={act} relics={relics} />}</div>
        <div className="col" style={{ gap: 18, minHeight: 0, alignItems: "center", justifyContent: "center" }}>
          <h1 className="display enc-line" style={{ fontSize: "var(--fs-xl)", margin: 0 }}>
            YOUR KIT IS FULL. WHICH ONE STAYS BEHIND?
          </h1>
          <div data-region="options" data-choice="leavePiece" className="piece-offers">
            {props.pieces.map((p) => (
              <Piece key={p.kind} piece={p} inDeck={counts.get(p.symbol) ?? 0} act={act} width={260 * Math.max(1, props.frame.size.w / WIDE.w)} actionKey={keyOf(obs, "leavePiece", (a) => a.kind === p.kind)} />
            ))}
          </div>
        </div>
      </div>
    </RunScreen>
  );
}
