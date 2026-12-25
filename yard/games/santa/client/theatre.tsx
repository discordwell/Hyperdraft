// The game's stage (packages/shell/src/game.ts `Theatre`): the shell's own, which has every wind-up, contact, knock and fall, with a room behind it
// (room.tsx). A thing that is several foes at once (stand.ts `WHOLES`: a goose with two heads) is stood
// here as one more figure, and what happens to a part of it happens to it.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Beat, FigureId, Point, StageApi, StageCue, StageFigure, StageProps, Theatre as ShellTheatre } from "../../../packages/shell/src/game.ts";
import { CANVAS, StandardStage } from "../../../packages/shell/src/stage/Stage.tsx";
import { Opening } from "./opening.tsx";
import { isLastRoom, roofNow } from "./last.ts";
import { LastRoof } from "./lastroof.tsx";
import { setStage, useNight } from "./told.ts";
import { RoomBehind } from "./room.tsx";
import { WHOLES, wholeAt } from "./stand.ts";

const PART = /^enemy\/([a-z_]+)~(\d)$/;
/** Where his hands hold the present he opens, from his feet, in his height at rest (cut/him/him-open.png). */
const HANDS = { x: 0.05, y: 0.5 } as const;
/** How far the room goes on under the plates before the black begins. */
const APRON = 122;

type Whole = { readonly figures: readonly StageFigure[]; /** Which thing a figure is a part of, by its id. */ readonly of: ReadonlyMap<FigureId, FigureId> };

/** The scene with each thing stood once beside its parts, which are not to be seen themselves. */
function withWholes(figures: readonly StageFigure[], feet: number): Whole {
  const of = new Map<FigureId, FigureId>(), things = new Map<FigureId, StageFigure>();
  for (const f of figures) {
    const p = PART.exec(f.art);
    if (p === null) continue;
    const id = `whole-${p[1]}`;
    of.set(f.id, id);
    if (!things.has(id)) things.set(id, { ...f, id, art: `enemy/${p[1]}${WHOLES[p[1]!]?.looks === undefined ? "" : `+${WHOLES[p[1]!]!.looks}`}`, width: undefined as never, ...wholeAt(p[1]!, Number(p[2]), f, feet) });
  }
  return { figures: [...figures, ...things.values()], of };
}

/** The beats, with what happens to a part happening to the thing; a part that is beaten goes by itself, and the thing with the last. */
function beatsOf(beats: readonly Beat[], of: ReadonlyMap<FigureId, FigureId>): readonly Beat[] {
  const to = (id: FigureId): FigureId => of.get(id) ?? id;
  return beats.flatMap((b): Beat[] => {
    if (b.beat === "defeat" && of.has(b.who)) return [...of.values()].filter((w) => w === of.get(b.who)).length > 1 ? [b] : [b, { ...b, who: to(b.who) }];
    return [{ ...b, ...("who" in b && typeof b.who === "string" ? { who: to(b.who) } : {}), ...("at" in b && Array.isArray(b.at) ? { at: [...new Set((b.at as readonly FigureId[]).map(to))] } : {}) } as Beat];
  });
}

function Room(props: StageProps) {
  const { scene, table, replay } = props, night = useNight();
  const hero = scene.figures.find((f) => f.id === "player"), feet = hero?.feet.y ?? scene.rect.h * 0.6, tall = hero?.height ?? 300;
  const whole = useMemo(() => withWholes(scene.figures, feet), [scene.figures, feet]), of = useRef(whole.of);
  of.current = whole.of;
  const inner = useMemo((): StageProps["replay"] => {
    const to = (id: FigureId): FigureId => of.current.get(id) ?? id;
    return {
      progress: () => replay.progress(),
      setReach: (f) => replay.setReach(f === null ? null : (who, at) => f(to(who), to(at))),
      setGoing: (f) => replay.setGoing(f === null ? null : (who, how, kill) => f(to(who), how, kill)),
      setPlaced: (f) => replay.setPlaced(f),
      subscribe: (fn) => replay.subscribe((d: StageCue) => fn({ ...d, beats: beatsOf(d.beats, of.current), ...(d.blows === undefined ? {} : { blows: Object.fromEntries(Object.entries(d.blows).map(([who, bs]) => [to(who), bs.map((b) => ({ ...b, who: to(b.who) }))])) }) })),
    };
  }, [replay]);
  const [opens, setOpens] = useState<{ readonly seq: number; readonly ms: number; /** The window it is given back from (last.ts); from where it was held up without. */ readonly from: Point | null } | null>(null);
  useEffect(() => replay.subscribe((d) => { const b = d.snap || d.dur <= 0 ? undefined : d.beats.find((x) => x.beat === "own" && x.move === "opens"); if (b?.beat === "own") setOpens({ seq: d.seq, ms: d.dur, from: b.n === undefined ? null : roofNow().lights[b.n] ?? null }); }), [replay]);
  useEffect(() => {
    if (opens === null) return;
    const over = setTimeout(() => setOpens(null), opens.ms * 1.5);
    return () => clearTimeout(over);
  }, [opens]);
  const drawn = useMemo(() => ({ ...table, renderer: undefined as never }), [table]);
  const { onApi } = props, told = useCallback((a: StageApi | null) => { setStage(a); onApi(a); }, [onApi]), x0 = hero?.feet.x ?? 340;
  const { rect } = scene, u = tall / 340, apron = Math.min(rect.h, feet + APRON * Math.max(0.6, u));
  return (
    <>
      <div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, background: "var(--ink)", overflow: "hidden" }}>{isLastRoom(scene.backdrop) ? <LastRoof rect={rect} feet={feet} apron={apron} u={u} /> : <RoomBehind backdrop={scene.backdrop} rect={rect} feet={feet} apron={apron} night={night} u={u} />}</div>
      <StandardStage {...props} onApi={told} replay={inner} table={drawn} scene={{ ...scene, bandTop: null, figures: whole.figures }} />
      <div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: apron }}>{opens !== null && <Opening key={opens.seq} {...(opens.from === null ? { x: night.held.x - rect.x, y: night.held.y - rect.y, w: night.held.w } : { x: opens.from.x - rect.x - night.held.w * 0.25, y: opens.from.y - rect.y - night.held.w * 0.21, w: night.held.w * 0.5 })} ms={opens.ms} hands={{ x: x0 + HANDS.x * tall, y: feet - HANDS.y * tall }} />}</div>
    </>
  );
}

export const Theatre: ShellTheatre = Object.assign((props: StageProps) => <Room {...props} />, { part: CANVAS });
