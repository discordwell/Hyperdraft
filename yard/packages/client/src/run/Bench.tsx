// A run won on Hard (the owner, 2026-12-22, of a won run: he won, wanted another at once, and the page asked nothing of
// him): the run as Strand keeps it above, and under it who he calls next. Each of them tells the case another way, and a
// press on one begins it: no screen in between. The last is always Augie, who tells it as it was, over cases and a last
// man he has not met.

import type { DealMark, DealOffer, Game, RunView } from "@yard/core";
import { casesDealt, dealNamed, dealTable } from "@yard/core";
import { witnessOf } from "@yard/content-noir";
import { useEffect, useMemo, useState } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Snapshot } from "../shared/app/store.ts";
import { resolveAsset } from "../shared/assets/resolve.ts";
import { useForm } from "../shared/layout/phone.ts";
import type { ClientProfile, Statement } from "../shared/session/profile.ts";
import { Art } from "../shared/ui/Art.tsx";
import { Portrait } from "../shared/ui/Face.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { RunScreen } from "./parts.tsx";
import { PaperDrops, StatementDays, StatementDeck, StatementRelics } from "./Statement.tsx";
import { EndCount } from "./Streak.tsx";
import { benchOf, calledFirst, freshFirst, strandLine, toldOf } from "./again.ts";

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

/** Somebody on the bench: a face, a name, and what is different the way they tell it. The whole of it is the button. */
function Called(props: { readonly id: string; readonly name: string; readonly face: string; readonly rule: string; readonly first: boolean; readonly act: number; readonly onCall: () => void }) {
  return (
    <button type="button" className="called" data-control="witness" data-witness={props.id} data-first={props.first ? "true" : undefined} data-move-on="again" onClick={props.onCall}>
      <span className="called-face" aria-hidden="true">
        <Portrait art={props.face} act={props.act} />
      </span>
      <span className="called-who">
        <span className="called-name display">{props.name}</span>
      </span>
      <span className="called-rule" data-words="rules">
        {props.rule}
      </span>
    </button>
  );
}

const AUGIE = "augie";

/** The witnesses to call, whoever `first` names foremost, and Augie after them unless the run was his. A press begins a run on Hard. */
export function Bench(props: { readonly witnesses: readonly DealOffer[]; readonly first?: string; readonly augie: boolean; readonly act: number }) {
  const store = useStore();
  const snap = useSnap();
  const unseen = useMemo(() => unseenCases(store.pageGame, snap.profile), [store, snap.profile]);
  return (
    <div className="bench" data-region="bench">
      {props.witnesses.map((d) => {
        const w = witnessOf(d.tuning);
        return w === null ? null : <Called key={d.id} id={d.id} name={w.name} face={w.face} rule={d.face} first={d.id === props.first} act={props.act} onCall={() => store.callWitness(d.tuning)} />;
      })}
      {props.augie && <Called id={AUGIE} name="Augie Sloane" face="bust/augie" rule={augieOffers(unseen)} first={props.first === AUGIE} act={props.act} onCall={() => store.callWitness(null)} />}
    </div>
  );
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

/** The deck as its count, which opens onto its cards. */
function DeckPeek(props: { readonly run: RunView }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="deck-peek" onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)} onPointerLeave={() => setOpen(false)}>
      <button type="button" className="link" data-control="deck-peek" aria-expanded={open} onClick={(e) => setOpen(e.detail === 0 ? !open : true)} onBlur={() => setOpen(false)}>
        {props.run.deck.length} cards
      </button>
      {open && (
        <span className="deck-peek-list">
          <StatementDeck run={props.run} />
        </span>
      )}
    </span>
  );
}

export function WonOnHard(props: { readonly run: RunView }) {
  const store = useStore();
  const snap = useSnap();
  const phone = useForm() === "phone";
  const [sheet, setSheet] = useState(false);
  const { run } = props;
  const { profile, journal } = snap;
  // Chosen once, as the page opens: having been laid out must not move anybody along the bench.
  const [bench] = useState(() => {
    const table = dealTable(store.pageGame);
    const book = table?.opened(profile);
    if (table === undefined || book?.deals === undefined) return { witnesses: [], call: null };
    const call = calledFirst(table.list, book.deals, toldOf(store.game.content, run, journal), profile.lately);
    return { witnesses: benchOf(table.list, freshFirst(table.offered(book), profile.lately), call?.id ?? null), call };
  });
  useEffect(() => store.markCalled(bench.witnesses.map((w) => w.id), bench.call?.id ?? null), [store, bench]);
  const teller = witnessOf(dealNamed(store.pageGame, run.tuning?.name)?.tuning);
  const kept = strandLine(profile, teller);
  const endingArt = (resolveAsset("panel/ending", run.act)?.status ?? "drawn") !== "drawn";
  const strand = (
    <div className="won-strand" data-region="strand">
      <span className="won-bust" data-portrait="strand_statement">
        <Art assetKey="bust/strand_statement" act={run.act} fit="contain" />
      </span>
      <blockquote data-words="story">
        <span className="won-kept">“{kept === null ? "" : `${kept} `}Next witness.”</span>
        {bench.call !== null && <span className="won-call">“{bench.call.says}”</span>}
      </blockquote>
    </div>
  );
  if (phone && sheet)
    return (
      <RunScreen region="over" over>
        <div className="won-sheet">
          <StatementDays run={run} journal={journal} won />
          <StatementDeck run={run} />
          <StatementRelics run={run} />
          <button type="button" data-control="statement-back" data-move-on="back" onClick={() => setSheet(false)}>
            BACK
          </button>
        </div>
      </RunScreen>
    );
  return (
    <RunScreen region="over" over>
      <div className="won">
        <div className="won-head">
          {!phone && endingArt && (
            <PaperDrops className="won-ending">
              <Art assetKey="panel/ending" act={run.act} />
            </PaperDrops>
          )}
          <div className="won-result">
            <h1>You won.</h1>
            <EndCount end={snap.runEnd} />
            {!phone && <DeckPeek run={run} />}
          </div>
          {phone ? strand : <StatementDays run={run} journal={journal} won />}
        </div>
        {!phone && strand}
        <Bench witnesses={bench.witnesses} augie first={bench.call?.id ?? AUGIE} act={run.act} />
        <div className="won-foot">
          {phone && (
            <button type="button" data-control="statement" data-move-on="statement" onClick={() => setSheet(true)}>
              THE STATEMENT
            </button>
          )}
          <button type="button" data-control="title" data-move-on="title" onClick={() => store.toTitle()}>
            TITLE
          </button>
        </div>
      </div>
    </RunScreen>
  );
}

/** What a witness signed, in one line, or null for one who has not. */
export function statementSaid(s: Statement | undefined): string | null {
  if (s === undefined) return null;
  return `${s.cases} cases, ${s.byHand === 0 ? "none" : s.byHand} by hand, ${s.cards} cards${s.mostly === undefined ? "" : `, mostly ${s.mostly}`}.`;
}

/** One of the folder's faces: a press tells a run their way again; one never called is a dark outline that says nothing. */
function Filed(props: { readonly mark: DealMark; readonly signed: Statement | undefined }) {
  const store = useStore();
  const { mark } = props;
  const w = witnessOf(mark.deal.tuning);
  const kept = statementSaid(props.signed);
  const tip = useTip({ page: null, title: mark.seen ? (w?.name ?? mark.deal.name) : "Not called yet", line: mark.seen ? `${mark.deal.face}${kept === null ? "" : ` Signed: ${kept}`}` : "" });
  if (w === null) return null;
  return (
    <button type="button" {...tip} className="filed" data-witness={mark.deal.id} data-seen={mark.seen} data-signed={mark.won > 0} disabled={!mark.seen} aria-label={mark.seen ? `Hard, as ${w.name} tells it. ${mark.deal.face}` : "Not called yet"} onClick={() => store.callWitness(mark.deal.tuning)}>
      <span className="filed-face">
        <Portrait art={w.face} act={1} />
      </span>
      {mark.won > 0 && <Signature name={w.name} />}
    </button>
  );
}

/** A name signed in a hurry: a stroke for each letter, tall ones tall. */
function Signature(props: { readonly name: string }) {
  let x = 2;
  const d = [...props.name.toLowerCase()].map((c, i) => {
    if (c === " ") return ((x += 4), "");
    const h = i === 0 || "bdfhklt".includes(c) ? 11 : "gjpqy".includes(c) ? -7 : 5;
    const from = x;
    x += 5;
    return `${from === 2 ? "M2 14" : ""} C${from + 1} ${14 - h} ${from + 3} ${14 - h} ${from + 3} 13 S${from + 4} 15 ${x} 13`;
  });
  return (
    <svg className="filed-signed" viewBox={`0 0 ${x + 4} 22`} preserveAspectRatio="none" aria-hidden="true">
      <path d={`${d.join("")} q4 -2 4 -4`} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}

/** Everybody who tells the case another way, small, for a browser that has won on Hard: a run on Hard as any of them who has been called tells it. */
export function Folder() {
  const store = useStore();
  const snap = useSnap();
  const table = dealTable(store.pageGame);
  if (table === undefined || !(snap.past.streaks.hard.wins > 0 || snap.profile.deals?.open === true)) return null;
  return (
    <div className="folder" data-region="folder">
      {table.wall(table.opened(snap.profile)).map((m) => (
        <Filed key={m.deal.id} mark={m} signed={snap.profile.signed?.[m.deal.id]} />
      ))}
    </div>
  );
}
