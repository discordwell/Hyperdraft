// The engine shed: her engine inside on its rail, the act's land through the open arches, and before it on the bench a
// card of each kind that can go a tier up, written once with the change in its place ("Deal 5 ▸ 7 damage": the shell's
// `CardFace.was` with `inPlace`), so nothing is compared across two cards. A press makes one of that kind better and it
// goes back to the deck. One page for a desk and a phone (near.ts). The same work given by a stop on the line is done
// beside the train, and the one that takes cards out of the deck is outs.tsx `TakenOut`.

import type { CSSProperties } from "react";
import { useRef } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, ViewProps } from "../../../packages/shell/src/game.ts";
import { Picture } from "../../../packages/shell/src/ui/Art.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { aspectOf } from "./art.tsx";
import type { Laid } from "./bench.tsx";
import { Bench, berthOfCard, deckFace, kindsOf } from "./bench.tsx";
import { TrainBar } from "./chart.tsx";
import type { Head } from "./near.ts";
import { nearOf, overCards, shedLay } from "./near.ts";
import { breathes, comeTo, placed, useArrives } from "./near.tsx";
import { TakenOut, takesOut } from "./outs.tsx";
import type { LtObs, Model, Shape } from "./shape.tsx";
import { ART, ZONE, faceOf, pageObs } from "./shape.tsx";
import { Filled, aspectDrawn } from "./staged.tsx";

type Props = ViewProps<Shape>;

const W = wordsOf(game);

/** The pictures drawn for one page alone, by name (`shed`): a checkout without the art run has none, and the page its own ground. */
const files = import.meta.glob<string>("../../../../art-runs/yard-last-train/final/night-line/page/*.webp", { eager: true, query: "?url", import: "default" });
export const pagePicture = (name: string): string | undefined => Object.entries(files).find(([path]) => path.endsWith(`/${name}.webp`))?.[1];

/** The shed's inside: its size, and how far down it the top of its one rail is. Its three arches are cut open. */
const INSIDE = { w: 1672, h: 941, rail: 561 / 941 } as const;

/** Whether a stop on the line gave the work on her cards (core `StudyView.does`), which is then not done in the engine shed. */
const givenWork = (o: Observation): number | null => (o.screen.view === "study" && o.screen.does === "upgrade" ? o.screen.left : null);
/** The heading over the cards to work on: the engine shed's, or what a stop gave. */
export function shedHead(o: Observation): string {
  const n = givenWork(o);
  return n === null ? W.dayOffName.study : n > 1 ? `Upgrade up to ${n} cards` : "Upgrade a card";
}

/** Whether the shed's way out goes back to Water's choice (core `StudyView.back`: nothing made better yet), and the words on it. */
export function shedOut(o: Observation): { readonly word: string; readonly tip: TipWords; readonly back: boolean } {
  const back = o.screen.view === "study" && o.screen.back === true;
  if (back) return { word: "BACK", back, tip: { title: "Back", line: "Back to the water, with no card upgraded." } };
  return { word: "DONE", back, tip: { title: "Done", line: givenWork(o) === null ? `${W.finishUpgrades[0]!.toUpperCase()}${W.finishUpgrades.slice(1)}, and roll on.` : "Keep the rest as they are, and roll on." } };
}

/** The cards the shed can work on, a kind each: the face it makes, with what each was written in its place. */
export function shedLaid(o: LtObs, keyOf: (uid: number) => ActionKey | null): readonly Laid[] {
  const { screen, run } = o.inner;
  if (screen.view !== "study") return [];
  const ups = new Map(screen.upgrades.map((c) => [c.uid as unknown as number, c]));
  return kindsOf(o, [...ups.keys()]).map((copies): Laid => {
    const uid = copies.at(-1)!;
    const now = run.deck.find((c) => (c.uid as unknown as number) === uid)!;
    return { uid, n: copies.length, key: keyOf(uid), face: { ...faceOf(ups.get(uid)!), was: { text: now.text, cost: now.cost, inPlace: true } }, why: "Not now.", berth: berthOfCard(o, uid), billed: o.billed?.includes(uid) === true };
  });
}

/** The work laid out, in the shed or where a stop gave it: how many kinds, and the head over them. */
export const workOver = (o: LtObs): { readonly n: number; readonly head: Head } | null => (o.inner.screen.view !== "study" || o.inner.screen.does === "remove" ? null : { n: kindsOf(o, o.inner.screen.upgrades.map((c) => c.uid as unknown as number)).length, head: { title: shedHead(o.inner), price: false } });

/** The inside of the shed: its wall, its floor and her engine on the rail, over the land the stage draws. */
function Inside(props: { readonly model: Model; readonly box: DesignBox }) {
  const { left, right } = props.box.bleed ?? { left: 0, right: 0 };
  const { rail } = shedLay(props.box);
  const { top, phone } = nearOf(props.box);
  // The shed is where it is; what stands over many cards is she, farther in.
  const { n, head } = workOver(pageObs(props.model)!)!;
  const on = overCards(props.box, n, "shed", head, aspectOf(ART.engine)) ?? shedLay(props.box);
  const { x, w } = on;
  const wide = props.box.size.w + left + right;
  const tall = (wide * INSIDE.h) / INSIDE.w;
  const url = pagePicture("shed");
  const h = w / aspectOf(ART.engine);
  const cow: CSSProperties = { position: "absolute", left: `${((0.51 + 0.745) / 2) * 100}%`, bottom: "40%", height: "31%", aspectRatio: String(aspectDrawn(ART.hero)), translate: "-50% 0" };
  return (
    <div aria-hidden="true" data-region="shed-inside" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div data-wall="" style={{ position: "absolute", left: -left, right: -right, top, bottom: 0, overflow: "hidden", ...(url === undefined ? { background: "var(--game-ink-plum-deep)" } : {}) }}>
        {url !== undefined && (
          <>
            <Picture url={url} style={{ position: "absolute", left: 0, top: rail - top - INSIDE.rail * tall, width: wide, height: tall }} />
            {/* Under the picture's foot, behind the bench, the floor goes on. */}
            <span style={{ position: "absolute", left: 0, right: 0, top: rail - top + (1 - INSIDE.rail) * tall - 1, bottom: 0, background: "var(--game-ink-plum-deep)" }} />
          </>
        )}
      </div>
      <span data-rolls="" style={{ position: "absolute", left: x, top: on.rail + (phone ? 2 : 4) - h, width: w, height: h }}>
        <span style={placed({ x: 0, y: 0, w, h })}>
          <Filled art={ART.engine} />
        </span>
        <span style={cow}>
          <span {...breathes(props.model)} style={{ position: "absolute", inset: 0 }}>
            <Filled art={ART.hero} />
          </span>
        </span>
      </span>
    </div>
  );
}

/**
 * The page of the work on her cards. Regressions kept from the pages before it: the page says what it is (early slice,
 * verifier r1 finding 6); one card stands for all its copies, since a fan of five with the better one on top read as five
 * made better, and one was (a player's run, 2026-12-22); what is new is marked (a player's three runs, 2026-12-23).
 */
export function Shed(props: Props) {
  const m = props.model;
  const lt = pageObs(m);
  const page = useRef<HTMLDivElement>(null);
  const came = comeTo(m) && m.before!.inner.screen.view !== "study";
  useArrives(page, m, "shed", came);
  if (lt === null || lt.inner.screen.view !== "study") return <TrainBar model={m} send={props.send} />;
  if (takesOut(m)) return <TakenOut {...props} />;
  const o = lt.inner;
  const key = (uid: number): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "upgrade" && (l.action.action.card as unknown as number) === uid)?.key ?? null;
  const done = m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "finishStudy")?.key ?? null;
  const given = givenWork(o) !== null;
  const out = shedOut(o);
  return (
    <>
      {!given && (
        <div ref={page} style={{ display: "contents" }}>
          <Inside model={m} box={props.box} />
        </div>
      )}
      <div data-region="shed" style={{ position: "absolute", inset: 0 }}>
        <Bench
          model={m}
          box={props.box}
          what={given ? "shop" : "shed"}
          zone={ZONE.shed}
          title={shedHead(o)}
          things={shedLaid(lt, key)}
          works={(t) => ({ title: `Upgrade 1 ${deckFace(lt, t.uid)?.title ?? t.face.title}`, line: "For the rest of the run." })}
          back={{ word: out.word, tip: out.tip, key: done, ...(out.back ? {} : { onward: true as const }) }}
        />
      </div>
      <TrainBar model={m} send={props.send} />
    </>
  );
}
