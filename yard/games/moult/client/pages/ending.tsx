// The end of a run: what killed her and where, the hardest blow she struck and the one there is to beat, the deck it was
// done with, and the next run in one press. A run that is won is told to its end first.

import type { ReactNode } from "react";
import { useState } from "react";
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
import { beast, painted } from "./figures.tsx";
import type { Last } from "./more.ts";
import { moreOf } from "./more.ts";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { Picture, onPhone, pageObs, sized, unitOf } from "./page.tsx";
import type { Shown } from "./scene.tsx";
import { Scene, tells } from "./scene.tsx";

/** The engine's panels as the scene page draws them. */
export const panelsOf = (panels: readonly EndingPanel[]): readonly Shown[] => panels.map((p) => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) })).filter(tells);

export function Ending(props: Props) {
  const store = useStore();
  useSnap();
  const [at, setAt] = useState(0);
  const o = pageObs(props.model);
  const over = o?.screen.view === "over" ? o.screen : null;
  const u = unitOf(props.box);
  const phone = onPhone(props.box);
  const won = over?.result === "won";
  const told = over === null ? [] : panelsOf(over.ending);
  const scene = told[at];
  if (scene !== undefined) return <Scene box={props.box} shown={scene} at={at} of={told.length} onGo={() => setAt(at + 1)} onSkip={() => setAt(told.length)} />;
  const { last, tally } = moreOf(o);
  const difficulty = store.currentSession()?.runKept()?.difficulty ?? store.lastDifficulty;
  const deck = o?.run.deck ?? [];
  const relics = o?.run.relics ?? [];
  const foes = last?.foes ?? [], ground = groundOf({ enemies: foes.map((enemy) => ({ enemy })) } as never);
  return (
    <div className="m-page m-end" data-region="ending" data-form={props.box.form} style={sized(props.box)}>
      <Picture figures={standing(won, last?.by?.foe ?? null, tally?.cast ?? null)} field={fieldOf(ground)} ground={ground} at={phone ? { x: 8, y: 6, w: 410, h: 180 } : { x: 26 * u, y: 22 * u, w: 1016 * u, h: 500 * u }} k={phone ? 0.4 : 0.8} clear={(phone ? 8 : 40) * (phone ? 1 : u)} />
      <section className="m-end-how">
        <h1>{won ? "Won" : "Dead"}</h1>
        <p className="m-where">{lineOf(won, last, o === null ? "" : howFar(o, { one: "stop", many: "stops" }))}</p>
        <EndLine />
      </section>
      {tally !== null && <Numbers tally={tally} feats={featsOf(props.model)} />}
      <nav className="m-foot">
        <AgainButton label="New run" difficulty={difficulty} send={props.send} className="m-way m-main" />
        <ChooseButton send={props.send} className="m-way" />
        <button type="button" data-control="to-title" data-move-on="title" className="m-way" onClick={() => props.send({ kind: "title" })}>Title</button>
      </nav>
      <section className="m-end-deck">
        <h2>{deck.length} cards</h2>
        {relics.length > 0 && <div className="m-kept">{relics.map((r) => <Kept key={r.relic} id={r.relic} name={r.name} says={r.text} />)}</div>}
        <ul>{pilesOf(deck).map(({ card, n }) => <Named key={`${card.card} ${card.tier}`} card={card} n={n} />)}</ul>
      </section>
    </div>
  );
}

/** What happened, in one line: who, with what, on which turn, and how far along the road. */
export function lineOf(won: boolean, last: Last | null, far: string): string {
  if (last === null) return won ? "" : `You died ${far}.`;
  const { by, fight, turn } = last;
  if (won) return last.went ? `${fight} walked out on turn ${turn}.` : `${fight} was the last of them, on turn ${turn}.`;
  if (by === null) return `You died on turn ${turn} of ${fight}, ${far}.`;
  // Its name as it stands: some of them are people, and "a" and "the" are wrong before half the rest.
  return by.move === null ? `${by.name}. You died on turn ${turn}, ${far}.` : `${by.name}: ${by.move}. You died on turn ${turn}, ${far}.`;
}

/** She as the run left her: on her hands and knees before what killed her, or on her feet with the cast she had last. */
const standing = (won: boolean, foe: string | null, cast: Tally["cast"]): readonly Stands[] =>
  won ? [...(cast === null ? [] : painted("cast", cast === "stands" ? "cast/stand" : "cast/fallen")), ...painted("her", "hero/idle")] : [...painted("her", "hero/beaten"), ...(foe === null ? [] : [beast(foe)])];

/** What the run comes to, side by side; the hardest blow last and largest, with the one there is to beat. */
function Numbers(props: { readonly tally: Tally; readonly feats: ReturnType<typeof featsOf> }) {
  const { blow, ...tally } = props.tally, { best, was } = props.feats;
  const cell = (n: number, one: string, many: string): ReactNode => <div key={many}><b>{n}</b><span>{n === 1 ? one : many}</span></div>;
  const beat = was.n === 0 ? "" : blow.n < best.n ? `Your hardest is ${best.n}${withCard(best)}` : `Your hardest yet${was.n < blow.n ? `: it was ${was.n}` : ""}`;
  return (
    <div className="m-numbers" data-region="beat">
      {cell(tally.fights, "fight won", "fights won")}
      {cell(tally.turns, "turn", "turns")}
      {cell(tally.moults, "moult", "moults")}
      {cell(tally.might, "Might at once", "Might at once")}
      <div data-blow=""><b>{blow.n}</b><span>hardest blow{withCard(blow)}{beat !== "" && <small>{beat}</small>}</span></div>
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

/** One of her cards by its name, its cost in the initial of its kind. */
function Named({ card, n }: { readonly card: Card; readonly n: number }) {
  const face = faceOf(card), tip = useTipOn({ title: face.title, line: face.text }, face.text);
  return <li {...tip} data-kind={face.kind}><i>{card.cost ?? ""}</i><span>{face.title}{face.upgraded ? "+" : ""}</span>{n > 1 && <b>×{n}</b>}</li>;
}

function Kept(props: { readonly id: string; readonly name: string; readonly says: string }) {
  const tip = useTipOn({ title: props.name, line: props.says }, props.says, { page: `r:${props.id}` });
  return <span {...tip} role="img" aria-label={`${props.name}: ${props.says}`} className="m-thing"><Art artKey={`relic/${props.id}`} w={44} h={44} fit="contain" /></span>;
}

