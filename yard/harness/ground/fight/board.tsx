// The floor as it is drawn, and all the page asks of it (client/fight.tsx): where a card can be let go, and what the
// turn's end would leave. The board shows a moment of the fight, what each foe will do then, and, while a card is held
// over a square, both as they would be with the card played there.

import type { ActionKey, Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { type Place, TABLE, type Way as Play } from "../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { HpAfter, HpBar, HpNumbers } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { type Fight, type Shown, type Will, door, turnOver } from "./door.ts";
import { DEEP, FLOOR, type Square, WIDE, col, row } from "./floor.ts";
import { FOES } from "./foes.ts";

function squareIn(r: Rect): (s: Square) => Rect {
  const u = Math.floor(Math.min(r.w / WIDE, r.h / DEEP));
  return (s) => ({ x: r.x + (r.w - u * WIDE) / 2 + col(s) * u, y: r.y + (r.h - u * DEEP) / 2 + row(s) * u, w: u, h: u });
}

/** The squares, as the hand knows the places a card can go. */
export function placesOf(f: Fight, r: Rect): readonly Place[] {
  const rect = squareIn(r);
  return FLOOR.map((s) => ({ name: `sq-${s}`, rect: rect(s), says: FOES[f.foes.find((x) => x.at === s)?.id ?? ""]?.name ?? "this square" }));
}

/** The ways a card can be played, out of the fight's keys that can be sent now; `start` is what the run puts before them. */
export const playsOf = (keys: Iterable<string>, start: string, uid: string): readonly Play[] =>
  [...keys].flatMap((k) => {
    const [, card, s] = /^play:([^@]+)@?(\d*)$/.exec(k.slice(start.length)) ?? [];
    return card === uid ? [{ key: k as ActionKey, at: s === "" ? TABLE : `sq-${s}` }] : [];
  });

/** The fight with the held card played (its key, or null for none), and what the turn's end would then do. */
export type Then = { readonly fight: Fight } & ReturnType<typeof turnOver>;
export function tried(f: Fight, key: string | null): Then {
  const act = key === null ? null : door.read(f, key);
  const fight = act === null ? f : door.step(f, act).state;
  return { fight, ...turnOver(fight) };
}

type Who = { readonly uid: string; readonly art: string; readonly name: string; readonly at: Square; readonly health: number; readonly max: number };
const bodiesOf = (f: Fight): readonly Who[] => [{ uid: "you", art: "person/you", name: "You", ...f.you }, ...f.foes.map((x) => ({ ...x, art: `foe/${x.id}`, name: FOES[x.id]!.name, max: FOES[x.id]!.health }))];

/** Someone on the floor: where they stand, where the held card would put them, their health and what the turn leaves of it. */
function Body(props: { readonly who: Who; readonly goes: Square; readonly left: number; readonly will: Will | undefined; readonly rect: (s: Square) => Rect; readonly glides: boolean }) {
  const { who, goes, left, will, rect } = props;
  const { x, y, w: u } = rect(who.at);
  const does = will === undefined ? "" : ` ${will.from === will.at ? "It stays there" : "It goes where the arrow points"} and hits for ${will.n}.`;
  const tip = useTip({ title: who.name, line: `Health ${who.health} of ${who.max}.${does}` }, who.uid === "you" ? {} : { page: `e:${who.art.slice(4)}` });
  const move = props.glides ? { transition: "left 180ms, top 180ms" } : {};
  const drawn = (s: Square, more: object) => <div style={at({ x: rect(s).x + u * 0.16, y: rect(s).y + u * 0.02, w: u * 0.68, h: u * 0.68 }, { zIndex: 1, ...more })}><Art artKey={who.art} w={u} h={u} fit="contain" /></div>;
  return (
    <div data-body={who.uid}>
      {drawn(who.at, { ...move, opacity: goes === who.at ? 1 : 0.35 })}
      {goes !== who.at && drawn(goes, {})}
      <div {...tip} style={at({ x, y, w: u, h: u }, { ...move, zIndex: 2, display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", gap: 3, padding: "0 8px 7px", boxSizing: "border-box" })}>
        <span style={{ display: "flex", alignItems: "center", gap: 4, borderRadius: 4, background: "var(--hp-back)", color: "var(--on-plate)" }}><HpNumbers figure={who.uid} hp={who.health} max={who.max} u={0.9} />{left !== who.health && <HpAfter figure={who.uid} after={{ hp: left }} u={0.9} />}</span>
        <span style={{ display: "flex", width: "100%" }}><HpBar hp={who.health} max={who.max} owner={who.uid === "you" ? "hero" : "enemy"} height={8} label={`${who.name}: health ${who.health} of ${who.max}`} after={left} /></span>
      </div>
    </div>
  );
}

export function Board(props: { readonly shown: Shown; /** `tried`, while the player can act. */ readonly then: Then | null; readonly rect: Rect; readonly glides: boolean }) {
  const { fight, hits } = props.shown;
  const { fight: then, end, wills } = props.then ?? { fight, end: fight, wills: [] };
  const rect = squareIn(props.rect);
  const struck = new Map<Square, number>();
  for (const w of wills) for (const s of w.hits) struck.set(s, (struck.get(s) ?? 0) + w.n);
  const mid = (s: Square): string => `${rect(s).x + rect(s).w / 2} ${rect(s).y + rect(s).h / 2}`;
  const later = (f: Fight, uid: string): Who | undefined => bodiesOf(f).find((x) => x.uid === uid);
  return (
    <div data-region="board">
      {FLOOR.map((s) => (
        <div key={s} style={at(rect(s), { boxSizing: "border-box", border: "2px solid var(--game-seam)", background: hits.includes(s) ? "var(--hot)" : (col(s) + row(s)) % 2 === 0 ? "var(--game-floor)" : "var(--game-floor2)" })}>
          {fight.holes.includes(s) && <div style={{ position: "absolute", inset: "14%", borderRadius: "50%", background: "var(--game-hole)" }} />}
          {struck.has(s) && <div style={{ position: "absolute", inset: 4, border: "3px solid var(--hot)", background: "color-mix(in srgb, var(--hot) 30%, transparent)" }} />}
        </div>
      ))}
      <svg aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 1, pointerEvents: "none" }}>
        <defs><marker id="goes" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="var(--focus)" /></marker></defs>
        {wills.filter((w) => w.from !== w.at).map((w) => <path key={w.uid} d={`M${mid(w.from)}L${mid(w.at)}`} stroke="var(--focus)" strokeWidth={5} strokeDasharray="4 10" strokeLinecap="round" markerEnd="url(#goes)" />)}
      </svg>
      {bodiesOf(fight).map((who) => <Body key={who.uid} who={who} goes={later(then, who.uid)?.at ?? who.at} left={later(end, who.uid)?.health ?? 0} will={wills.find((w) => w.uid === who.uid)} rect={rect} glides={props.glides} />)}
      {[...struck].map(([s, n]) => <span key={s} role="img" aria-label={`Hit for ${n}`} className="display" style={at({ ...rect(s), x: rect(s).x + 7, y: rect(s).y + 7, w: 52, h: 28 }, { zIndex: 3, display: "flex", alignItems: "center", justifyContent: "center", gap: 2, background: "var(--hot)", color: "var(--on-hot)", fontSize: "var(--fs-lg)", pointerEvents: "none" })}><Glyph name="hit" size={18} />{n}</span>)}
    </div>
  );
}
