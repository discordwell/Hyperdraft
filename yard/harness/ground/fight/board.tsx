// The floor as it is drawn, and all the page asks of it (client/fight.tsx): where a card can be let go, and what the
// turn's end would leave. The board shows a moment of the fight, what each foe will do then, and, while a card is held
// over a square, both as they would be with the card played there.

import type { Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { Place, Way as Play } from "../../../packages/shell/src/ui/hand/plays.ts";
import { TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import type { Fight, Shown } from "./door.ts";
import { door, willDo } from "./door.ts";
import type { Square } from "./floor.ts";
import { DEEP, WIDE, col, row } from "./floor.ts";
import { FOES } from "./foes.ts";

const name = (s: Square): string => `sq-${s}`;
const floor = Array.from({ length: WIDE * DEEP }, (_, s): Square => s);

function squareIn(r: Rect): (s: Square) => Rect {
  const u = Math.floor(Math.min(r.w / WIDE, r.h / DEEP));
  return (s) => ({ x: r.x + (r.w - u * WIDE) / 2 + col(s) * u, y: r.y + (r.h - u * DEEP) / 2 + row(s) * u, w: u, h: u });
}

/** The squares, as the hand knows the places a card can go. */
export function placesOf(f: Fight, r: Rect): readonly Place[] {
  const rect = squareIn(r);
  return floor.map((s) => ({ name: name(s), rect: rect(s), says: FOES[f.foes.find((x) => x.at === s)?.id ?? ""]?.name ?? "this square" }));
}

/** The ways a card can be played, out of the fight's keys that can be sent now; `start` is what the run puts before them. */
export const playsOf = (keys: Iterable<string>, start: string, uid: string): readonly Play[] =>
  [...keys].flatMap((k) => {
    const [, card, s] = /^play:([^@]+)@?(\d*)$/.exec(k.slice(start.length)) ?? [];
    return card === uid ? [{ key: k as ActionKey, at: s === "" ? TABLE : name(Number(s)) }] : [];
  });

/** The fight with the held card played (its key, or null for none), and as the turn's end would leave it. */
export type Then = { readonly fight: Fight; readonly end: Fight };
export function tried(f: Fight, key: string | null): Then {
  const act = key === null ? null : door.read(f, key);
  const fight = act === null ? f : door.step(f, act).state;
  return { fight, end: door.forecast(fight) };
}

export function Board(props: { readonly shown: Shown; /** `tried`, while the player can act. */ readonly then: Then | null; readonly rect: Rect; readonly glides: boolean }) {
  const { fight, hits } = props.shown;
  const { fight: then, end } = props.then ?? { fight, end: fight };
  const rect = squareIn(props.rect);
  const u = rect(0).w;
  const wills = props.then === null ? [] : willDo(then);
  const struck = new Map<Square, number>();
  for (const w of wills) for (const s of w.hits) struck.set(s, (struck.get(s) ?? 0) + w.n);
  const mid = (s: Square): readonly [number, number] => [rect(s).x + u / 2, rect(s).y + u / 2];
  const bodyIn = (f: Fight, uid: string): { readonly at: Square; readonly health: number } | undefined => (uid === "you" ? f.you : f.foes.find((x) => x.uid === uid));
  const bodies = [{ uid: "you", art: "you", name: "You", at: fight.you.at, hp: fight.you.health, max: fight.you.max }, ...fight.foes.map((x) => ({ uid: x.uid, art: `foe/${x.id}`, name: FOES[x.id]!.name, at: x.at, hp: x.health, max: FOES[x.id]!.health }))];
  const says = (uid: string): string | undefined => ((w) => (w === undefined ? undefined : `${w.from === w.at ? "It stays there" : "It goes where the arrow points"} and hits for ${w.n}.`))(wills.find((w) => w.uid === uid));
  return (
    <div data-region="board">
      {floor.map((s) => (
        <div key={s} style={at(rect(s), { boxSizing: "border-box", border: "2px solid var(--game-seam)", background: hits.includes(s) ? "var(--hot)" : (col(s) + row(s)) % 2 === 0 ? "var(--game-floor)" : "var(--game-floor2)" })}>
          {then.holes.includes(s) && <div style={{ position: "absolute", inset: "14%", borderRadius: "50%", background: "var(--game-hole)" }} />}
          {struck.has(s) && <div style={{ position: "absolute", inset: 4, border: "3px solid var(--hot)", background: "color-mix(in srgb, var(--hot) 30%, transparent)" }} />}
        </div>
      ))}
      <svg aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 2, pointerEvents: "none" }}>
        <defs><marker id="goes" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="var(--focus)" /></marker></defs>
        {wills.filter((w) => w.from !== w.at).map((w) => <line key={w.uid} x1={mid(w.from)[0]} y1={mid(w.from)[1]} x2={mid(w.at)[0]} y2={mid(w.at)[1]} stroke="var(--focus)" strokeWidth={5} strokeDasharray="4 10" strokeLinecap="round" markerEnd="url(#goes)" />)}
      </svg>
      {bodies.map((b) => {
        const r = rect(b.at);
        const goes = bodyIn(then, b.uid)?.at ?? b.at;
        const left = Math.max(0, bodyIn(end, b.uid)?.health ?? 0);
        const drawn = (s: Square, more: object) => <div style={at({ x: rect(s).x + u * 0.14, y: rect(s).y + u * 0.04, w: u * 0.72, h: u * 0.72 }, { zIndex: 1, ...more })}><Art artKey={b.art} w={u * 0.72} h={u * 0.72} fit="contain" /></div>;
        return (
          <div key={b.uid} data-body={b.uid}>
            {drawn(b.at, { opacity: goes === b.at ? 1 : 0.35, ...(props.glides ? { transition: "left 180ms, top 180ms" } : {}) })}
            {goes !== b.at && drawn(goes, {})}
            <Plate plate={{ figure: b.uid, hp: b.hp, maxHp: b.max, block: 0, owner: b.uid === "you" ? "hero" : "enemy", statuses: [], intent: null, tip: says(b.uid) ?? `Health ${b.hp} of ${b.max}.`, ...(b.uid === "you" ? {} : { page: `e:${b.art.slice(4)}` }), ...(left === b.hp ? {} : { after: { hp: left } }) }} name={b.name} rect={{ x: r.x + u * 0.08, y: r.y + u * 0.76, w: u * 0.84, h: u * 0.22 }} u={0.9} />
          </div>
        );
      })}
      {[...struck].map(([s, n]) => (
        <span key={s} role="img" aria-label={`Hit for ${n}`} className="display" style={{ position: "absolute", left: rect(s).x + 6, top: rect(s).y + 6, zIndex: 3, display: "inline-flex", alignItems: "center", gap: 2, padding: "1px 6px", borderRadius: 6, background: "var(--hot)", color: "var(--on-hot)", fontSize: "var(--fs-lg)", pointerEvents: "none" }}><Glyph name="hit" size={18} />{n}</span>
      ))}
    </div>
  );
}
