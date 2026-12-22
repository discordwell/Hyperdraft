// Work on the deck a closed case paid (core run/off-duty.ts doWork), taken at once and costing no day: a card made better,
// a card gone, a second one like it. And who to let go, when a fourth comes to owe you. Study's grid of faces, over the
// room the case was in: the face is the button.

import { useRef } from "react";
import type { CardFaceView, StudyView } from "@yard/core";
import { useSnap } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { ScrollMore } from "../shared/ui/ScrollMore.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { phoneTextFloor } from "../shared/layout/run-phone.ts";
import type { Frame } from "../shared/layout/screens.ts";
import { RunScreen, STUDY_K, faceScaleAt } from "./parts.tsx";

type Work = NonNullable<StudyView["does"]>;

const cards = (n: number, held: boolean): string => `${n === 1 ? "A CARD" : `${n} CARDS`}${held ? " YOU STILL HELD" : ""}`;

/** Each kind of work by how many cards it takes and which: any of the deck's, or `held`, those still in your hand as the case closed. */
const WORK: Record<Work, { readonly head: (n: number, held: boolean) => string; readonly press: string }> = {
  upgrade: { head: (n, held) => `MAKE ${cards(n, held)} BETTER`, press: "Upgrade" },
  remove: { head: (n, held) => `LOSE ${cards(n, held)}`, press: "Take out" },
  copy: { head: (n, held) => `A SECOND ONE, OF ${n === 1 && !held ? "ANY CARD" : cards(n, held)}`, press: "Make another" },
  letGo: { head: () => "THREE CAN OWE YOU. LET ONE GO", press: "Let go of" },
};

function Pick(props: { readonly title: string; readonly now: CardFaceView; readonly up?: CardFaceView; readonly actionKey: string | null; readonly act: number; readonly textFloor: number | undefined }) {
  const tip = useTip({ title: props.title, line: "" });
  return (
    <ActionButton actionKey={props.actionKey} className="study-card" tip={tip}>
      <ScaledCard face={props.up ?? props.now} {...(props.up === undefined ? {} : { was: props.now })} act={props.act} tips={false} textFloor={props.textFloor} />
    </ActionButton>
  );
}

export function PaidWork(props: { readonly frame: Frame }) {
  const snap = useSnap();
  const grid = useRef<HTMLDivElement>(null);
  const obs = snap.shown;
  if (obs === null || obs.screen.view !== "study") return null;
  const s = obs.screen;
  const act = obs.run.act;
  const does = s.does ?? "upgrade";
  const words = WORK[does];
  const faceK = faceScaleAt(props.frame.size.w, STUDY_K.narrow, STUDY_K.wide);
  const floor = props.frame.form === "phone" ? phoneTextFloor(faceK) : undefined;
  const done = keyOf(obs, "finishStudy");
  return (
    <RunScreen region="study" room={snap.room === null ? undefined : { art: snap.room, act }}>
      <div className="col" style={{ position: "absolute", inset: 0, gap: 0 }}>
        <header className="row study-head" data-paid-work={does}>
          <h1 className="display" style={{ fontSize: "var(--fs-xl)", margin: 0 }}>
            {words.head(s.left, s.held === true)}
          </h1>
          <span style={{ flex: 1 }} />
          {done !== null && (
            <ActionButton actionKey={done} className="btn-big" moveOn="done">
              LEAVE IT
            </ActionButton>
          )}
        </header>
        <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
          <div className="study-grid" ref={grid} style={{ ["--face-k" as string]: faceK }}>
            {does === "letGo"
              ? (obs.run.favors ?? []).map((f) => (
                  <div key={f.favor} className="study-slot" data-favor={f.favor}>
                    <Pick title={`${words.press} ${f.name}`} now={f.card} act={act} actionKey={keyOf(obs, "letGo", (a) => a.favor === f.favor)} textFloor={floor} />
                  </div>
                ))
              : s.upgrades.map((c) => {
                  const now = obs.run.deck.find((d) => d.uid === c.uid) ?? c;
                  const t = does === "remove" ? "removeCard" : does === "copy" ? "copyCard" : "upgrade";
                  return (
                    <div key={c.uid} className="study-slot" data-card-uid={c.uid}>
                      <Pick title={`${words.press} ${now.name}`} now={now} {...(does === "upgrade" ? { up: c } : {})} act={act} actionKey={keyOf(obs, t, (a) => a.card === c.uid)} textFloor={floor} />
                    </div>
                  );
                })}
          </div>
          <ScrollMore list={grid} name="study" />
        </div>
      </div>
    </RunScreen>
  );
}
