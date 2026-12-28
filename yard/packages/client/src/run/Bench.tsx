// A run won on Hard (the owner, 2026-12-22, of a won run: he won, wanted another at once, and the page asked nothing of
// him): Room 9, him large in it with his flask up, and Strand calling who tells it next. Each of them tells the case another
// way; they stand there with what is different their way on a paper before them, and a press on one begins it. Augie, who
// tells it as it was, over cases and a last man he has not met, has the lit row, HARD AGAIN.

import type { DealOffer, Game, RunView } from "@yard/core";
import { casesDealt, dealNamed, dealTable } from "@yard/core";
import { witnessOf } from "@yard/content-noir";
import type { MouseEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { NO_SPOT_ACT } from "../assets/ink.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Snapshot } from "../shared/app/store.ts";
import { freshFirst } from "../shared/session/called.ts";
import type { ClientProfile } from "../shared/session/profile.ts";
import { Art } from "../shared/ui/Art.tsx";
import { Portrait } from "../shared/ui/Face.tsx";
import { Block } from "../shared/ui/His.tsx";
import { RelicEmblem } from "../shared/ui/RelicTile.tsx";
import { EndCount } from "./Streak.tsx";
import { ToldFirst, useToldFirst } from "./ToldFirst.tsx";
import { benchAfter, strandLine } from "./again.ts";
import type { OnPage } from "./end/EndPage.tsx";
import { EndPage, EndPeople, useEndSize } from "./end/EndPage.tsx";
import { Begins, ToTitle } from "./end/WayOn.tsx";
import { KeepRun } from "./kept/KeepRun.tsx";
import { glad, standsBy } from "./end/who.ts";

/** The cases of Harrow a player has never met, by name: two acts may hold one case. */
export function unseenCases(game: Game, profile: Pick<ClientProfile, "met">): number {
  const met = new Set(Object.keys(profile.met ?? {}).map((id) => game.content.cases[id as keyof typeof game.content.cases]?.name));
  return new Set(casesDealt(game).map((id) => game.content.cases[id]!.name).filter((n) => !met.has(n))).size;
}

/** What Augie's own telling holds that the last did not. */
export function augieOffers(unseen: number): string {
  if (unseen === 0) return "Somebody else at the end.";
  return `${unseen} ${unseen === 1 ? "case" : "cases"} in Harrow you've never seen, and somebody else at the end.`;
}

/** After a run lost on Hard: whoever else may tell the next, and Augie where a witness told this one. Null where it would be nobody. */
export function othersFor(game: Game, { profile, past }: Pick<Snapshot, "profile" | "past">, run: RunView): { readonly witnesses: readonly DealOffer[]; readonly augie: boolean } | null {
  const table = dealTable(game);
  if (table === undefined || run.difficulty !== "hard") return null;
  const teller = dealNamed(game, run.tuning?.name)?.id ?? null;
  const offered = table.offered(past.streaks.hard.wins > 0 ? table.opened(profile) : profile);
  const witnesses = freshFirst(offered.filter((d) => d.id !== teller), profile.lately);
  return witnesses.length === 0 && teller === null ? null : { witnesses, augie: teller !== null };
}

/** Where the papers lie, across the page: from the way on's right to the edge, and how far apart. */
const PAPERS = { from: 566, to: 26, apart: 18 } as const;
/** Strand's words, right of his mouth: their tail ends clear of his face. How wide at most, and what the corner's buttons take of the page. */
const SAYS = { from: 72, wide: 640, corner: 174 } as const;
/** How tall they stand beside him: the tallest hat is under Strand's words. */
const TALL = { his: 744, theirs: 564, strand: 640 } as const;

export function WonOnHard(props: { readonly run: RunView }) {
  const store = useStore();
  const snap = useSnap();
  const { run } = props;
  const { profile, journal } = snap;
  const size = useEndSize();
  const { w, h } = size;
  const { content } = store.game;
  // Chosen once, as the page opens: having been laid out must not move anybody along the bench.
  const [bench] = useState(() => benchAfter(store.pageGame, profile, run, journal));
  useEffect(() => store.markCalled(bench.witnesses.map((x) => x.id), bench.call?.id ?? null), [store, bench]);
  const unseen = useMemo(() => unseenCases(store.pageGame, snap.profile), [store, snap.profile]);
  const kept = strandLine(profile, witnessOf(dealNamed(store.pageGame, run.tuning?.name)?.tuning));
  const wide = (w - PAPERS.from - PAPERS.to + PAPERS.apart) / Math.max(1, bench.witnesses.length);
  const says = PAPERS.from + wide + SAYS.from;
  const { open, press } = useToldFirst((id) => store.callWitness(bench.witnesses.find((d) => d.id === id)!.tuning));
  const people = useMemo(() => {
    const strand = standsBy(content, "strand");
    const middle = (i: number): number => PAPERS.from + wide * (i + 0.5) - PAPERS.apart / 2;
    const them = bench.witnesses.flatMap((d, i): OnPage[] => {
      const x = witnessOf(d.tuning);
      const s = x === null ? null : standsBy(content, x.face.slice("bust/".length));
      return x === null || s === null ? [] : [{ file: s.file, faces: s.faces, mirrored: s.faces === 1, x: middle(i), y: h - 170, tall: TALL.theirs * s.share, name: x.name }];
    });
    const he: OnPage[] = strand === null ? [] : [{ file: strand.file, faces: strand.faces, x: middle(0) + wide / 2, y: h - 190, tall: TALL.strand, value: 0.85, name: "Lt. Strand" }];
    return [...he, ...them, glad(436, h + 44, TALL.his, run.act)];
  }, [content, bench, wide, h, run.act]);
  return (
    <EndPage region="over" size={size}>
      <div className="end-place-whole">
        <Art assetKey="panel/room9" act={NO_SPOT_ACT} />
      </div>
      <EndPeople people={people} size={size} />
      <div className="end-won">
        <h1>You won.</h1>
        <EndCount end={snap.runEnd} />
        <div className="end-his">
          <div className="end-block">
            <Block deck={run.deck.length} />
          </div>
          <span className="end-relics" data-region="over-relics">
            {run.relics.map((r) => (
              <RelicEmblem key={r.relic} relic={r.relic} name={r.name} text={r.text} act={run.act} size={46} />
            ))}
          </span>
        </div>
      </div>
      <blockquote className="end-says end-calls" data-region="strand" data-words="story" style={{ left: says, maxWidth: Math.min(SAYS.wide, w - SAYS.corner - says) }}>
        <svg className="end-tail" width="1" height="1" aria-hidden="true">
          <path d={`M8 96 L-30 ${h - 190 - 0.9 * TALL.strand - 24} L8 132Z`} />
        </svg>
        <p className="serif">
          <span className="end-kept">{kept === null ? "" : `${kept} `}Next witness.</span>
          {bench.call !== null && <span className="end-call">{bench.call.says}</span>}
        </p>
      </blockquote>
      <div className="end-bench" data-region="bench" style={{ left: PAPERS.from, right: PAPERS.to, gap: PAPERS.apart }}>
        {bench.witnesses.map((d) => (
          <Called key={d.id} deal={d} first={d.id === bench.call?.id} told={d.id === open} press={press(d.id)} />
        ))}
      </div>
      <nav className="end-foot end-rows">
        <Begins difficulty="hard" first again of={<span className="serif end-on" data-words="rules">{augieOffers(unseen)}</span>} />
        <div className="end-less">
          <Begins difficulty="regular" />
          <ToTitle />
        </div>
        <KeepRun />
      </nav>
    </EndPage>
  );
}

/** What is different the way somebody tells it, on a paper with their name: the whole of it is the button. */
function Called(props: { readonly deal: DealOffer; readonly first: boolean; /** A finger has pressed it once: it is said large over it (ToldFirst.tsx). */ readonly told: boolean; readonly press: (e: MouseEvent) => void }) {
  const { deal, press } = props;
  const w = witnessOf(deal.tuning);
  const at = { "data-control": "witness", "data-witness": deal.id };
  return (
    <div className="called-at">
      <button type="button" className="called" {...at} data-move-on="again" data-first={props.first ? "true" : undefined} onClick={press}>
        <span className="called-name display">{w?.name}</span>
        <span className="called-rule" data-words="rules">
          {deal.face}
        </span>
      </button>
      {props.told && w !== null && <ToldFirst name={w.name} face={<Portrait art={w.face} act={NO_SPOT_ACT} />} line={deal.face} at={at} onClick={press} />}
    </div>
  );
}
