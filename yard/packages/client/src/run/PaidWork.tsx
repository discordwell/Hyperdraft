// Work on the deck a closed case paid (core run/off-duty.ts doWork), taken at once and costing no day: a card made better,
// a card gone, a second one like it. And who to let go, when a fourth comes to owe you, or what a full kit leaves. Study's grid of faces, each card as it is, over the
// room the case was in, the one pointed at large beside it (CardRoom.tsx): a press on a face picks it up, and a second one does the work (PickedUp.tsx).

import { useRef } from "react";
import type { CardFaceView, StudyView } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { cardName } from "../shared/ui/card/words.ts";
import { ScrollMore } from "../shared/ui/ScrollMore.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { Frame } from "../shared/layout/screens.ts";
import type { SymbolName } from "../shared/theme/symbols.ts";
import { LeavePiece } from "./LeavePiece.tsx";
import { PaidFacts } from "./Reward.tsx";
import type { Listed } from "./CardRoom.tsx";
import { CardRoom, Many, listFace, once } from "./CardRoom.tsx";
import { InHandPresses, PickTile, PickedUp } from "./PickedUp.tsx";
import { CountPips, RunScreen, useRoom } from "./parts.tsx";

type Work = Exclude<NonNullable<StudyView["does"]>, "leavePiece">;

const cards = (n: number, held: boolean): string => `${n === 1 ? "a card" : `${n} cards`}${held ? " you still held" : ""}`;

/** Each kind of work: its picture at the page's head, one for each card it takes, and what that says pointed at: any of the deck's, or `held`, those still in your hand as the case closed. */
const WORK: Record<Work, { readonly sym: SymbolName; readonly head: (n: number, held: boolean) => string; readonly press: string; readonly does: string }> = {
  upgrade: { sym: "upgrade", head: (n, held) => `Make ${cards(n, held)} better`, press: "Upgrade", does: "UPGRADE" },
  remove: { sym: "remove", head: (n, held) => `Take ${cards(n, held)} out of your deck for good`, press: "Take out", does: "TAKE IT OUT" },
  copy: { sym: "copy", head: (n, held) => `A second one, of ${n === 1 && !held ? "any card" : cards(n, held)}`, press: "Make another", does: "MAKE ANOTHER" },
  letGo: { sym: "owed", head: () => "Three can owe you. Let one go", press: "Let go of", does: "LET GO" },
};

function Pick(props: { readonly title: string; readonly now: CardFaceView; readonly actionKey: string | null; readonly act: number; readonly textFloor: number | undefined }) {
  const tip = useTip({ title: props.title, line: "" });
  return (
    <PickTile actionKey={props.actionKey} tip={tip}>
      <ScaledCard face={props.now} act={props.act} tips={false} textFloor={props.textFloor} />
    </PickTile>
  );
}

/** One face of the grid: a card of the deck, or somebody who owes you. */
type Tile = Listed & { readonly attrs: Readonly<Record<string, string | number>>; readonly title: string; readonly key: string | null };

export function PaidWork(props: { readonly frame: Frame }) {
  const s = useSnap().shown?.screen;
  return s?.view === "study" && s.pieces !== undefined ? <LeavePiece frame={props.frame} pieces={s.pieces} /> : <DeckWork frame={props.frame} />;
}

function DeckWork(props: { readonly frame: Frame }) {
  const snap = useSnap();
  const grid = useRef<HTMLDivElement>(null);
  const room = useRoom(props.frame);
  const obs = snap.shown;
  const s = obs?.screen.view === "study" ? obs.screen : null;
  const does = s?.does === undefined || s.does === "leavePiece" ? "upgrade" : s.does;
  const words = WORK[does];
  const tiles: readonly Tile[] =
    obs === null || s === null
      ? []
      : does === "letGo"
        ? (obs.run.favors ?? []).map((f) => ({ id: f.favor, attrs: { "data-favor": f.favor }, title: `${words.press} ${f.name}`, key: keyOf(obs, "letGo", (a) => a.favor === f.favor), now: f.card, n: 1 }))
        : once(s.upgrades.map((c) => ({ c, now: obs.run.deck.find((d) => d.uid === c.uid) ?? c })), (x) => x.now, (x) => ({ ...x.c, uid: null })).map(([{ c, now }, ...others]) => {
            const t = does === "remove" ? "removeCard" : does === "copy" ? "copyCard" : "upgrade";
            return { id: String(c.uid), attrs: { "data-card-uid": c.uid }, title: `${words.press} ${cardName(now)}`, key: keyOf(obs, t, (a) => a.card === c.uid), now, n: 1 + others.length, ...(does === "upgrade" ? { up: c } : {}) };
          });
  if (obs === null || s === null) return null;
  const act = obs.run.act;
  const phone = props.frame.form === "phone";
  const { k: faceK, floor } = listFace(phone);
  const done = keyOf(obs, "finishStudy");
  // What the case paid beside this work, which no other page tells where the work is all there is to pick; work somebody gives him at the office comes on a day with no case closed yet.
  const closed = snap.journal.findLast((e) => e.closeHeal !== undefined);
  const paid = closed?.act === act && closed.day === obs.run.day ? snap.receipt : null;
  const picked = tiles.find((t) => t.key !== null && t.key === snap.pickedUp);
  return (
    <RunScreen region="study" room={room}>
      <div className="col list-page" style={{ position: "absolute", inset: 0, gap: 0 }}>
        <header className="row study-head" data-paid-work={does}>
          <h1 style={{ margin: 0 }}>
            <CountPips sym={words.sym} on={s.left} of={s.left} tip={{ title: words.head(s.left, s.held === true), line: `Press a card to see it large. A second press: ${words.does}.` }} data={{ left: s.left }} />
          </h1>
          {paid !== null && <PaidFacts r={paid} act={act} />}
          <span style={{ flex: 1 }} />
          {done !== null && (
            <ActionButton actionKey={done} className="btn-big" moveOn="done">
              LEAVE IT
            </ActionButton>
          )}
        </header>
        <CardRoom cards={tiles} act={act} held={picked?.id} label={picked?.title} foot={picked === undefined ? undefined : <InHandPresses actionKey={picked.key!} press={words.does} />}>
          <div className="study-grid" data-glide="" ref={grid} style={{ ["--face-k" as string]: faceK }}>
            {tiles.map((t) => (
              <div key={t.id} className="study-slot" {...t.attrs} data-listed={t.id}>
                <Pick title={t.title} now={t.now} act={act} actionKey={t.key} textFloor={floor} />
                <Many n={t.n} />
              </div>
            ))}
          </div>
          {!phone && <ScrollMore list={grid} name="study" />}
        </CardRoom>
      </div>
      {phone && picked !== undefined && <PickedUp actionKey={picked.key!} label={picked.title} press={words.does} now={picked.now} up={picked.up} act={act} frame={props.frame} />}
    </RunScreen>
  );
}
