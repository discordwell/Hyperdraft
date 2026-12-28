// The end of a run won (SPEC §7.8); a lost one ends in Room 9 (Room9.tsx), and there only. A won run's ending plays first,
// through the cutscene player (Seam.tsx; story v2 K7). Then he stands in the place he won, his flask up, Dot beside him and
// whoever walked down the hill with them, over the pictures of the cards he did it with. The way on is the title's: REGULAR
// begins the next at once, and HARD one on Hard, in whose row stand the dark outlines of those who tell it another way
// after a win there. Until he has won there HARD is the lit one, and says that much of them itself. Strand's line closes a
// won run only on a profile that has lost one, and so has sat across from him in Room 9. A run won on Hard goes on into the
// next: Strand calls who tells it next (Bench.tsx).
//
// owner 2026-12-02, BRIEF §5: death restarts the whole run (no continue after a loss).

import type { CSSProperties } from "react";
import { useMemo } from "react";
import type { RunView } from "@yard/core";
import { dealTable } from "@yard/core";
import { WALKED_DOWN, witnessOf } from "@yard/content-noir";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { plateKeyOf } from "../shared/assets/resolve.ts";
import { Art } from "../shared/ui/Art.tsx";
import { PersonFace } from "../shared/ui/Face.tsx";
import { RelicEmblem } from "../shared/ui/RelicTile.tsx";
import { outlineOf } from "../stage/made.ts";
import { WonOnHard } from "./Bench.tsx";
import { Room9 } from "./Room9.tsx";
import { said, strandLine } from "./again.ts";
import { CardRow, deckOver } from "./end/CardRow.tsx";
import type { EndSize, OnPage } from "./end/EndPage.tsx";
import { EndPage, EndPeople, useEndSize } from "./end/EndPage.tsx";
import { Again, Begins, ToTitle } from "./end/WayOn.tsx";
import { glad, standsBy } from "./end/who.ts";
import { KeepRun } from "./kept/KeepRun.tsx";
import { shade } from "./front.ts";
import { caseOfDay, lastCase } from "./last-case.ts";
import { EndCount } from "./Streak.tsx";

/** How much of the page the result and the way on have at its left, clear of his cards. */
const LEFT = 600;

/** Those who came out of it with him, furthest from him first: Dot always, and whoever walked down the hill. */
function useHome(run: RunView, size: EndSize): readonly OnPage[] {
  const { content } = useStore().game;
  return useMemo(() => {
    // Over the pictures of his cards, however many rows they take.
    const over = size.phone ? deckOver(run.deck, size.w - LEFT) : 0;
    const his = 700 - over / 2;
    const floor = size.h - 124 - over;
    const x = size.w - 760;
    const dot = { who: "dot", name: "Dot Pruitt", line: undefined };
    const down = WALKED_DOWN.filter((w) => run.flags.includes(w.flag) && w.who !== "dot").map((w) => ({ who: w.who as string, name: run.strangers?.[w.who] ?? w.name, line: run.flagMeanings[w.flag] }));
    const beside = [dot, ...down].flatMap((p) => {
      const s = standsBy(content, p.who);
      return s === null ? [] : [{ ...p, s }];
    });
    const apart = Math.min(240, 600 / beside.length);
    const people = beside.map(({ s, name, line }, i): OnPage => ({ file: s.file, faces: s.faces, mirrored: s.faces === 1, x: x + 250 + apart * i, y: floor - 12 * (i + 1), tall: his * s.share, name, ...(line === undefined ? {} : { line }) }));
    return [...people.reverse(), glad(x, floor, his, run.act)];
  }, [content, run, size.w, size.h, size.phone]);
}

/** A painting's outline alone. */
function Outline(props: { readonly file: string; readonly seen: boolean }) {
  const loops = outlineOf(props.file);
  if (loops.length === 0) return null;
  const all = loops.flat();
  const [xs, ys] = [all.map(([x]) => x), all.map(([, y]) => y)];
  const [l, t] = [Math.min(...xs), Math.min(...ys)];
  return (
    <svg viewBox={`${l} ${t} ${Math.max(...xs) - l} ${Math.max(...ys) - t}`} data-seen={props.seen} aria-hidden="true">
      <path fillRule="evenodd" d={loops.map((loop) => `M${loop.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join("L")}Z`).join("")} />
    </svg>
  );
}

/**
 * Those who tell it another way after a win on Hard: one never called is dark. `called`: Hard has been won, and he has met
 * them; till then how many they are and what they do stands under them. Regression (the page after a first win, 2026-12-24): eight
 * dark shapes beside HARD, and nothing said what they were but a tooltip.
 */
function Unheard(props: { readonly called: boolean }) {
  const store = useStore();
  const { profile } = useSnap();
  const { content } = store.game;
  const table = dealTable(store.pageGame);
  if (table === undefined) return null;
  const { called } = props;
  const wall = table.wall(table.opened(profile));
  const all = wall.flatMap((m) => {
    const face = witnessOf(m.deal.tuning)?.face;
    const who = face === undefined ? null : standsBy(content, face.slice("bust/".length));
    return who === null ? [] : [{ id: m.deal.id, file: who.file, seen: called && m.seen }];
  });
  return (
    <>
      <span className="end-unheard" data-region="unheard">
        {all.map((w) => (
          <Outline key={w.id} file={w.file} seen={w.seen} />
        ))}
      </span>
      {!called && (
        <span className="serif end-on" data-words="rules">
          Win, and these {said(wall.length)} each tell it another way.
        </span>
      )}
    </>
  );
}

export function Over() {
  const { shown: obs, fromStart } = useSnap();
  if (obs === null || obs.screen.view !== "over") return null;
  // A page opened again on a lost run is the page it was lost on.
  if (obs.screen.result !== "won") return <Room9 />;
  // The bench calls whoever tells the next run, and from a start there is none.
  return obs.run.difficulty === "hard" && !fromStart ? <WonOnHard run={obs.run} /> : <Won run={obs.run} />;
}

function Won(props: { readonly run: RunView }) {
  const { run } = props;
  const store = useStore();
  const snap = useSnap();
  const size = useEndSize();
  const people = useHome(run, size);
  const strand = strandLine(snap.profile, null);
  // He has won on Hard before: what waits there is no news, and the run he just played is lit.
  const called = snap.past.streaks.hard.wins > 0 || snap.profile.deals?.open === true;
  const hard = <Begins key="hard" difficulty="hard" first={!called} of={<Unheard called={called} />} means="Win there and Lt. Strand calls the next witness. Each of them tells the case another way." />;
  const regular = <Begins key="regular" difficulty="regular" again first={called} />;
  // The place it was won in; on a page opened again, the last case's.
  const last = lastCase(snap.journal, run.maxHp, false);
  const id = last === null ? null : caseOfDay(store.game.content, last.name);
  const place = snap.room ?? (id === null ? null : (store.game.content.cases[id]?.place.plate ?? plateKeyOf(id, run.act)));
  return (
    <EndPage region="over" size={size}>
      {place !== null && (
        <div className="end-place-whole">
          <Art assetKey={place} act={run.act} />
        </div>
      )}
      <EndPeople people={people} size={size} />
      <div className="end-shade" style={{ background: shade } as CSSProperties} />
      <div className="end-won">
        <h1>You won.</h1>
        <EndCount end={snap.runEnd} />
        {strand !== null && (
          <div className="end-says" data-region="strand">
            <PersonFace person="strand" act={run.act} size={84} />
            <p className="serif" data-words="story">
              {strand}
            </p>
          </div>
        )}
        <span className="end-relics" data-region="over-relics">
          {run.relics.map((r) => (
            <RelicEmblem key={r.relic} relic={r.relic} name={r.name} text={r.text} act={run.act} size={56} />
          ))}
        </span>
      </div>
      <nav className="end-foot end-rows">
        {snap.fromStart ? (
          <Again on="on Hard" />
        ) : (
          <>{called ? [regular, hard] : [hard, regular]}</>
        )}
        <div className="end-less">
          <ToTitle />
          <KeepRun />
        </div>
      </nav>
      <div className="end-had" data-region="account" style={{ width: size.w - LEFT }}>
        <CardRow deck={run.deck} act={run.act} />
      </div>
    </EndPage>
  );
}
