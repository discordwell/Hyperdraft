// The end of a run: what killed her and where, the hardest blow she struck and the one there is to beat, the deck it was
// done with, and the next run in one press. A run that is won is told to its end first.

import type { ReactNode } from "react";
import { useState } from "react";
import type { EndingPanel } from "../../../../packages/core/src/index.ts";
import { useStore, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { AgainButton, ChooseButton } from "../../../../packages/shell/src/ui/Again.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { EndLine } from "../../../../packages/shell/src/ui/Past.tsx";
import { howFar } from "../../../../packages/protocol/src/index.ts";
import { game } from "../../content/index.ts";
import type { Blow, Tally } from "../../mechanics/tally.ts";
import { standIn, tallOf } from "../stage/outline.ts";
import { PICTURES } from "../stage/pictures.ts";
import { groundOf } from "../stage/scene.ts";
import { Cards } from "./deck.tsx";
import { featsOf } from "./feats.ts";
import type { Last } from "./more.ts";
import { moreOf } from "./more.ts";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { onPhone, pageObs, sized, unitOf } from "./page.tsx";
import type { Shown } from "./scene.tsx";
import { Scene } from "./scene.tsx";

/** The engine's panels as the scene page draws them. */
export const panelsOf = (panels: readonly EndingPanel[]): readonly Shown[] => panels.map((p) => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })) }));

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
  if (scene !== undefined) return <Scene box={props.box} shown={scene} at={at} of={told.length} onGo={() => setAt(at + 1)} />;
  const { last, tally } = moreOf(o);
  const difficulty = store.currentSession()?.runKept()?.difficulty ?? store.lastDifficulty;
  const deck = (o?.run.deck ?? []) as unknown as Parameters<typeof Cards>[0]["cards"];
  const relics = o?.run.relics ?? [];
  return (
    <div className="m-page m-end" data-region="ending" data-form={props.box.form} style={sized(props.box)}>
      <img className="m-ground" src={PICTURES[groundOf({ enemies: (last?.foes ?? []).map((enemy) => ({ enemy })) } as never)]?.url} alt="" draggable={false} />
      <section className="m-end-how">
        <h1>{won ? "Won" : "Dead"}</h1>
        <p className="m-where">{lineOf(won, last, o === null ? "" : howFar(o, { one: "stop", many: "stops" }))}</p>
        <EndLine />
      </section>
      <Standing won={won} foe={last?.by?.foe ?? null} cast={tally?.cast ?? null} room={phone ? { w: 400, h: 150 } : { w: 1010 * u, h: 500 * u }} />
      {tally !== null && <Numbers tally={tally} feats={featsOf(props.model)} />}
      <nav className="m-foot">
        <AgainButton label="New run" difficulty={difficulty} send={props.send} className="m-way m-main" />
        <ChooseButton send={props.send} className="m-way" />
        <TipButton words={{ title: "Title", line: "Back to the title." }} data-control="to-title" data-move-on="title" className="m-way" onClick={() => props.send({ kind: "title" })}>Title</TipButton>
      </nav>
      <section className="m-end-deck">
        <header>
          <h2>{deck.length} cards</h2>
          <div className="m-kept">{relics.map((r) => <Kept key={r.relic} id={r.relic} name={r.name} says={r.text} />)}</div>
        </header>
        <Cards cards={deck} box={props.box} zone="ending" least={phone ? 0.5 : 0.62 * u} room={phone ? { w: 396, h: props.box.size.h - 62 } : { w: 610 * u, h: props.box.size.h - 150 * u }} />
      </section>
    </div>
  );
}

/** What happened, in one line: who, with what, on which turn, and how far along the road. */
function lineOf(won: boolean, last: Last | null, far: string): string {
  if (last === null) return won ? "Nobody is left on the road." : `You died ${far}.`;
  const { by, fight, turn } = last;
  if (won) return `${fight} was the last of them, on turn ${turn}.`;
  if (by === null) return `You died on turn ${turn} of ${fight}, ${far}.`;
  const who = by.named || /^(the|sir|dame) /i.test(by.name) ? by.name : `${/^[aeiou]/i.test(by.name) ? "An" : "A"} ${by.name}`;
  return `${who} killed you${by.move === null ? "" : ` with ${by.move}`} on turn ${turn}, ${far}.`;
}

type Stands = { readonly of: string; readonly url: string; readonly tall: number; readonly wide: number };
const paintedAs = (of: string, key: string): readonly Stands[] => {
  const pic = PICTURES[key];
  return pic === undefined ? [] : [{ of, url: pic.url, tall: pic.tall, wide: pic.w / pic.h }];
};

/** She as the run left her, large: on her hands and knees before what killed her, or on her feet with the cast she had last. */
function Standing(props: { readonly won: boolean; readonly foe: string | null; readonly cast: Tally["cast"]; readonly room: { readonly w: number; readonly h: number } }) {
  const { won, foe, cast, room } = props;
  const all = won ? [...(cast === null ? [] : paintedAs("cast", cast === "stands" ? "cast/stand" : "cast/fallen")), ...paintedAs("her", "hero/idle")] : [...paintedAs("her", "hero/beaten"), ...(foe === null ? [] : [foeOf(foe)])];
  if (all.length === 0) return null;
  // All at one measure, her own height standing: as large as the room takes them.
  const one = Math.min(room.w / all.reduce((w, f) => w + f.tall * f.wide * 0.92, 0), room.h / Math.max(...all.map((f) => f.tall)));
  return (
    <div className="m-standing" aria-hidden="true" data-won={won ? "" : undefined} style={{ width: room.w, height: room.h }}>
      {all.map((f) => (
        <span key={f.of} className="m-figure" data-of={f.of} style={{ height: f.tall * one }}>
          <img className="m-shade" src={f.url} alt="" draggable={false} />
          <img src={f.url} alt="" draggable={false} />
        </span>
      ))}
    </div>
  );
}

/** A beast against her height, painted or in outline. */
function foeOf(foe: string): Stands {
  const key = `foe/${foe.replaceAll("_", "-")}/rest`, [painted] = paintedAs("foe", key);
  if (painted !== undefined) return { ...painted, tall: painted.tall * tallOf(foe) };
  const { canvas, w, h } = standIn(key);
  return { of: "foe", url: canvas.toDataURL(), tall: tallOf(foe), wide: w / h };
}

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

function Kept(props: { readonly id: string; readonly name: string; readonly says: string }) {
  const tip = useTipOn({ title: props.name, line: props.says }, props.says, { page: `r:${props.id}` });
  return <span {...tip} role="img" aria-label={`${props.name}: ${props.says}`} className="m-thing"><Art artKey={`relic/${props.id}`} w={44} h={44} fit="contain" /></span>;
}

