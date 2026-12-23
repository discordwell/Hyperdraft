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
import { standIn, tallOf } from "../stage/outline.ts";
import { PICTURES } from "../stage/pictures.ts";
import { groundOf } from "../stage/scene.ts";
import { Cards } from "./deck.tsx";
import type { Last } from "./feats.ts";
import { featsOf } from "./feats.ts";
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
  const end = store.ended();
  const over = o?.screen.view === "over" ? o.screen : null;
  const u = unitOf(props.box);
  const phone = onPhone(props.box);
  const won = end?.won ?? over?.result === "won";
  const told = over === null ? [] : panelsOf(over.ending);
  const scene = told[at];
  if (scene !== undefined) return <Scene box={props.box} shown={scene} at={at} of={told.length} onGo={() => setAt(at + 1)} />;
  const { last } = featsOf(props.model);
  const by = won ? null : (last?.by ?? end?.by ?? null);
  const difficulty = store.currentSession()?.runKept()?.difficulty ?? store.lastDifficulty;
  const deck = (o?.run.deck ?? []) as unknown as Parameters<typeof Cards>[0]["cards"];
  const relics = o?.run.relics ?? [];
  return (
    <div className="m-page m-end" data-region="ending" data-form={props.box.form} style={sized(props.box)}>
      <img className="m-ground" src={PICTURES[groundOf({ enemies: (last?.foes ?? []).map((enemy) => ({ enemy })) } as never)]?.url} alt="" draggable={false} />
      <section className="m-end-how">
        <h1>{won ? "Won" : "Dead"}</h1>
        <p className="m-where">{lineOf(won, by, last, end?.where ?? null)}</p>
        <EndLine />
      </section>
      <Standing won={won} foe={won || by?.foe == null ? null : by.foe.replace(/^enemy\//, "")} room={phone ? { w: 400, h: 150 } : { w: 1010 * u, h: 500 * u }} />
      <Numbers model={props.model} />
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
function lineOf(won: boolean, by: { readonly name: string; readonly foe: string | null; readonly move?: string | null } | null, last: Last | null, where: string | null): string {
  if (won) return last === null ? "Nobody is left on the road." : `${last.fight} was the last of them, on turn ${last.turn}.`;
  const far = where === null ? "" : `, ${where}`;
  const turn = last === null ? "" : ` on turn ${last.turn}`;
  if (by === null) return `It was over${turn}${far}.`;
  const who = by.foe === null ? `the fight with ${the(by.name)}` : the(by.name);
  return `${who[0]!.toUpperCase()}${who.slice(1)} killed you${by.move == null ? "" : ` with ${by.move}`}${turn}${far}.`;
}

/** She as the run left her, large: on her hands and knees with what killed her over her, or on her feet beside her last cast. */
function Standing(props: { readonly won: boolean; readonly foe: string | null; readonly room: { readonly w: number; readonly h: number } }) {
  const { won, foe, room } = props;
  const her = PICTURES[won ? "hero/idle" : "hero/beaten"] ?? PICTURES["hero/idle"];
  if (her === undefined) return null;
  const cast = PICTURES["cast/stand"];
  const other = won ? (cast === undefined ? null : { url: cast.url, tall: cast.tall, wide: cast.w / cast.h }) : foe === null ? null : foeOf(foe);
  // Both at one measure, her own height standing: as large as the room takes them, a fifth of the one behind the other.
  const wide = her.tall * (her.w / her.h) + (other === null ? 0 : other.tall * other.wide * 0.8);
  const one = Math.min(room.w / wide, room.h / Math.max(her.tall, other?.tall ?? 0));
  const figure = (url: string, tall: number, name: string): ReactNode => (
    <span className="m-figure" data-of={name} style={{ height: tall * one }}>
      <img className="m-shade" src={url} alt="" draggable={false} />
      <img src={url} alt="" draggable={false} />
    </span>
  );
  return (
    <div className="m-standing" aria-hidden="true" data-won={won ? "" : undefined} style={{ width: room.w, height: room.h }}>
      {won && other !== null && figure(other.url, other.tall, "cast")}
      {figure(her.url, her.tall, "her")}
      {!won && other !== null && figure(other.url, other.tall, "foe")}
    </div>
  );
}

/** A beast against her height, painted or in outline. */
function foeOf(foe: string): { readonly url: string; readonly tall: number; readonly wide: number } {
  const pic = PICTURES[`foe/${foe.replaceAll("_", "-")}/rest`];
  if (pic !== undefined) return { url: pic.url, tall: tallOf(foe) * pic.tall, wide: pic.w / pic.h };
  const { canvas, w, h } = standIn(`foe/${foe.replaceAll("_", "-")}/rest`);
  return { url: canvas.toDataURL(), tall: tallOf(foe), wide: w / h };
}

/** What the run comes to, side by side; the hardest blow last and largest, with the one there is to beat. */
function Numbers(props: { readonly model: Props["model"] }) {
  const { blow, was, tally } = featsOf(props.model);
  const cell = (n: number, one: string, many: string): ReactNode => <div key={many}><b>{n}</b><span>{n === 1 ? one : many}</span></div>;
  const best = was.n === 0 ? "" : blow.n > was.n ? `Your hardest yet: it was ${was.n}` : `Your hardest is ${was.n}${was.card === null ? "" : `, with ${was.card}`}`;
  return (
    <div className="m-numbers" data-region="beat">
      {cell(tally.fights, "fight won", "fights won")}
      {cell(tally.turns, "turn", "turns")}
      {cell(tally.moults, "moult", "moults")}
      {cell(tally.might, "Might at once", "Might at once")}
      <div data-blow=""><b>{blow.n}</b><span>hardest blow{blow.card !== null && <>, with {blow.card}</>}{best !== "" && <small>{best}</small>}</span></div>
    </div>
  );
}

function Kept(props: { readonly id: string; readonly name: string; readonly says: string }) {
  const tip = useTipOn({ title: props.name, line: props.says }, props.says, { page: `r:${props.id}` });
  return <span {...tip} role="img" aria-label={`${props.name}: ${props.says}`} className="m-thing"><Art artKey={`relic/${props.id}`} w={44} h={44} fit="contain" /></span>;
}

const the = (name: string): string => (/^(the|a|an|sir|dame) /i.test(name) ? name.replace(/^The /, "the ") : `${/^[aeiou]/i.test(name) ? "an" : "a"} ${name}`);
