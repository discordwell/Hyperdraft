// The end of a run: what killed her and where, the hardest blow she struck and the one there is to beat, the deck it was
// done with, and the next run in one press. A run that is won is told to its end first (views.tsx `over`), and its numbers
// count up as the leaf of the last picture is off them.

import type { ReactNode } from "react";
import { useRef } from "react";
import type { EndingPanel, Observation } from "../../../../packages/core/src/index.ts";
import { useStore, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { AgainButton, ChooseButton } from "../../../../packages/shell/src/ui/Again.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { EndLine } from "../../../../packages/shell/src/ui/Past.tsx";
import { howFar } from "../../../../packages/protocol/src/index.ts";
import { game } from "../../content/index.ts";
import type { Blow, Tally } from "../../mechanics/tally.ts";
import { fieldOf } from "../book/Leaf.tsx";
import { groundOf } from "../stage/scene.ts";
import { faceOf } from "../table.tsx";
import { featsOf } from "./feats.ts";
import type { Stands } from "./figures.tsx";
import { Fallen } from "./fallen.tsx";
import { Before, Figures, beast, painted } from "./figures.tsx";
import { useCounts } from "./goes.tsx";
import type { Last } from "./more.ts";
import { moreOf } from "./more.ts";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { Picture, onPhone, pageObs, sized, unitOf } from "./page.tsx";
import type { Shown } from "./scene.tsx";
import { tells } from "./scene.tsx";
import { frontAt } from "./title.tsx";

/** The engine's panels as the scene page draws them. */
export const panelsOf = (panels: readonly EndingPanel[]): readonly Shown[] => panels.map((p) => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) })).filter(tells);

/** `under`: the story's pictures lie over it. */
export function Ending(props: Props & { readonly under: boolean }) {
  const store = useStore();
  useSnap();
  const o = pageObs(props.model);
  const over = o?.screen.view === "over" ? o.screen : null;
  const u = unitOf(props.box);
  const phone = onPhone(props.box);
  const won = over?.result === "won";
  const { last, tally } = moreOf(o);
  // Nobody struck her down: it was her own card, a jar or a leak. Her shell is dug in, and nobody stands over it.
  const alone = !won && (last?.by ?? null) === null;
  const difficulty = store.currentSession()?.runKept()?.difficulty ?? store.lastDifficulty;
  const deck = o?.run.deck ?? [];
  const relics = o?.run.relics ?? [];
  const foes = last?.foes ?? [], ground = groundOf({ enemies: foes.map((enemy) => ({ enemy })) } as never);
  const figures = won ? victor(tally?.cast ?? null) : [...down(last?.worn === true), ...(last?.stood ?? []).map(beast)], piles = pilesOf(deck);
  return (
    <div className="m-page m-end" data-region="ending" data-form={props.box.form} style={sized(props.box)}>
      <Picture picture={alone ? "page/lost" : undefined} figures={figures} field={alone ? "gold" : fieldOf(ground)} ground={ground} at={frontAt(props.box)} k={phone ? 0.5 : 1} clear={(phone ? 12 : 40) * (phone ? 1 : u)} stand={(of, room) => (!won ? <Fallen her={of.find((f) => f.of === "her")} foes={of.filter((f) => f.of !== "her")} room={room} /> : of.length === 2 ? <Before front={of[0]!} behind={of[1]!} side={1} room={room} /> : <Figures of={of} room={room} />)} />
      <div className="m-end-side">
        <section className="m-end-how">
          <h1>{won ? "Won" : "Dead"}</h1>
          <p className="m-where">{lineOf(won, last, o === null ? "" : howFar(o, { one: "stop", many: "stops" }))}</p>
          <EndLine />
        </section>
        {tally !== null && <Numbers tally={tally} feats={featsOf(props.model)} counts={won && !props.under} />}
        <section className="m-end-deck" data-many={piles.length > ONE_ROW ? "" : undefined}>
          <h2>{deck.length} cards</h2>
          {relics.length > 0 && <div className="m-kept">{relics.map((r) => <Kept key={r.relic} id={r.relic} name={r.name} says={r.text} />)}</div>}
          <ul>{piles.map(({ card, n }) => <Named key={`${card.card} ${card.tier}`} card={card} n={n} />)}</ul>
        </section>
        <nav className="m-foot">
          <AgainButton label="New run" difficulty={difficulty} send={props.send} className="m-way m-main" />
          <ChooseButton send={props.send} className="m-way" />
          <button type="button" data-control="to-title" data-move-on="title" className="m-way" onClick={() => props.send({ kind: "title" })}>Title</button>
        </nav>
      </div>
    </div>
  );
}
/** So many different cards stand in one column. */
const ONE_ROW = 7;

/** What happened, in one line: who, with what, on which turn, and how far along the road. */
export function lineOf(won: boolean, last: Last | null, far: string): string {
  if (last === null) return won ? "" : `You died ${far}.`;
  const { by, fight, turn } = last;
  if (won) return last.went ? `${fight} walked out on turn ${turn}.` : `${fight} was the last of them, on turn ${turn}.`;
  if (by === null) return `You died on turn ${turn} of ${fight}, ${far}.`;
  // Its name as it stands: some of them are people, and "a" and "the" are wrong before half the rest.
  return by.move === null ? `${by.name}. You died on turn ${turn}, ${far}.` : `${by.name}: ${by.move}. You died on turn ${turn}, ${far}.`;
}

/** She on her feet, and behind her the cast she had last. */
const victor = (cast: Tally["cast"]): readonly Stands[] => [...painted("her", "hero/idle"), ...(cast === null ? [] : painted("cast", cast === "stands" ? "cast/stand" : "cast/fallen"))];
/** She on the ground, as the fight left her: in what Shell she wore, mostly none. */
const down = (worn: boolean): readonly Stands[] => painted("her", worn ? "hero/down" : "hero/soft-down");

/** What the run comes to, side by side: nothing there was none of. The hardest blow last and largest, with the one there is to beat. */
function Numbers(props: { readonly tally: Tally; readonly feats: ReturnType<typeof featsOf>; /** They count up now. She who died has them at once: her page is quiet. */ readonly counts: boolean }) {
  const row = useRef<HTMLDivElement>(null);
  useCounts(row, props.counts);
  const { blow, ...tally } = props.tally, { best, was } = props.feats;
  const cell = (n: number, one: ReactNode, many: ReactNode = one): ReactNode => n > 0 && <div><b>{n}</b><span>{n === 1 ? one : many}</span></div>;
  const beat = was.n === 0 ? "" : blow.n < best.n ? `Your hardest is ${best.n}${withCard(best)}` : `Your hardest yet${was.n < blow.n ? `: it was ${was.n}` : ""}`;
  return (
    <div ref={row} className="m-numbers" data-region="beat">
      <div><b>{tally.fights}</b><span>{tally.fights === 1 ? "fight won" : "fights won"}</span></div>
      {cell(tally.turns, "turn", "turns")}
      {cell(tally.moults, "moult", "moults")}
      {cell(tally.might, <>Might <br />at once</>)}
      {blow.n > 0 && blow.card !== null && <div data-blow=""><b>{blow.n}</b><span>hardest blow{withCard(blow)}{beat !== "" && <small>{beat}</small>}</span></div>}
    </div>
  );
}

/** ", with Drag One Over+", or nothing for a blow no card struck. */
const withCard = ({ card }: Blow): string => {
  const name = card === null ? undefined : game.content.cards[card.id]?.name;
  return name === undefined ? "" : `, with ${name}${card!.tier > 0 ? "+" : ""}`;
};

type Card = Observation["run"]["deck"][number];
const KINDS = ["attack", "skill", "habit"];
/** The deck in few rows: the same card once with how many there were of it; blows first, then by what they cost. */
function pilesOf(deck: readonly Card[]): readonly { readonly card: Card; readonly n: number }[] {
  const piles = new Map<string, { readonly card: Card; n: number }>();
  for (const card of deck) {
    const pile = piles.get(`${card.card} ${card.tier}`);
    if (pile === undefined) piles.set(`${card.card} ${card.tier}`, { card, n: 1 });
    else pile.n++;
  }
  const kind = (c: Card): number => (KINDS.indexOf(c.type) + KINDS.length + 1) % (KINDS.length + 1);
  return [...piles.values()].sort((a, b) => kind(a.card) - kind(b.card) || (a.card.cost ?? 9) - (b.card.cost ?? 9) || a.card.name.localeCompare(b.card.name));
}

/** One of her cards: its painting, its cost in the initial of its kind, its name. */
function Named({ card, n }: { readonly card: Card; readonly n: number }) {
  const face = faceOf(card), tip = useTipOn({ title: face.title, line: face.text }, face.text);
  return <li {...tip} data-kind={face.kind} data-rarity={face.rarity}><Art artKey={`card/${card.card}`} w={96} h={64} style={{ width: "auto", height: "100%", aspectRatio: "3 / 2" }} /><i>{card.cost ?? ""}</i><span>{face.title}{face.upgraded ? "+" : ""}</span>{n > 1 && <b>×{n}</b>}</li>;
}

function Kept(props: { readonly id: string; readonly name: string; readonly says: string }) {
  const tip = useTipOn({ title: props.name, line: props.says }, props.says, { page: `r:${props.id}` });
  return <span {...tip} role="img" aria-label={`${props.name}: ${props.says}`} className="m-thing"><Art artKey={`relic/${props.id}`} w={44} h={44} fit="contain" /></span>;
}

