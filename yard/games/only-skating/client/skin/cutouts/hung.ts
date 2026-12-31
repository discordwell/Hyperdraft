// Lord Alabaster's collection over his pool: four pieces of the park she lost, painted, one for each kind of trick, each on
// chains from the dome's ribs. One comes off its catch and rides over her head; it comes down on her and on the coping, goes
// over the edge there, and lies in the pool at its foot from then on, where it can be skated.

import * as T from 'three';
import { HAULS } from '../../../mechanics/line/spots-bosses.ts';
import { KINDS, type Kind } from '../../../mechanics/types.ts';
import { ASIDE, FALL, HAUL, HAULS_MS, PIECES, SWINGS_ON, TALL, overHer, overScale, pieceIs, type PieceIs } from '../../hung-at.ts';
import type { Share } from '../../shape.tsx';
import { spotOf } from '../../spots.ts';
import { file } from './files.ts';
import { pane } from './pane.ts';
import type { paintedPlace } from './place.ts';
import { poolPictures, poolWorld } from './pool.ts';
import { SHEETS } from './sheets.ts';

type Place = ReturnType<typeof paintedPlace>;

const ON = 'moves-act3-b', OFF = 'moves-act3-c', DUST = 'moves-act3-a';
/** Which picture each is; how wide it is, in thousandths of the stage's height; and where its chains are, in shares of that from its middle. */
const PAINTED: Readonly<Record<Kind, { readonly as: 'bowl' | 'rail' | 'steps' | 'halfpipe'; readonly wide: number; readonly chains: readonly number[] }>> = {
  spin: { as: 'bowl', wide: 300, chains: [-.45, -.36, .37, .455] }, grind: { as: 'rail', wide: 318, chains: [-.45, .467] },
  hands: { as: 'steps', wide: 262, chains: [-.445, -.35, .345, .437] }, flip: { as: 'halfpipe', wide: 310, chains: [-.48, -.395, .396, .475] },
};
/** How deep the pool goes down in front of what she rides, across the stage: from where its wall bends to where it is level. */
const BROW = .27, TOE = .442;

const ease = (t: number): number => t*t*(3-2*t);
const between = (a: number, b: number, t: number): number => a+(b-a)*t;
/** How far from one moment to another, 0 to 1. */
const along = (ms: number, from: number, to: number): number => Math.min(1, Math.max(0, (ms-from)/(to-from)));

/** A piece as a slab, in shares of the stage's height at its own size: its middle under its ring, and half its height and width. */
const MID = .16, HALF = TALL-MID, WIDE = .135;
/** How high its middle is over the ground it lies on, turned so far: on its foot, on a corner, on its side. */
const middle = (turn: number): number => Math.abs(Math.cos(turn))*HALF+Math.abs(Math.sin(turn))*WIDE;
/** ms of a fall: how long it is drawn up, along the rail to right over her, before its chain lets it go; and how long it hangs over the edge before it goes. */
const LETS = 600, TEETERS = 50;
/** How high her head is over the coping; how far up it is drawn first; where on the coping it comes down, half over its edge; and how it leans there, and as its corner meets the bottom of the pool. */
const HEAD = .2, DRAWN = .075, EDGE = .225, LEANS = -.32, MEETS = -.5;
/** How deep the wall under the coping has gone down as far across as `x`, of the whole way (pool.ts): from its brow to its toe, a quarter round. */
const wall = (x: number): number => Math.sqrt(1-Math.min(1, Math.max(0, (TOE-x)/(TOE-BROW)))**2);
/** How fast the four make room, or have it again: the whole way in so much of a second. */
const MAKES_ROOM = 2;

/** One thing's move: draws it `t` of the way along. */
type Move = (t: number) => void;

/** Stands things at a share of the stage and a depth, never stretched: a pin's own zero is that point, its unit a thousandth of the stage's height. */
function pins(root: T.Group) {
  const all: { readonly g: T.Group; at: Share; readonly z: number }[] = [];
  let aspect = 2;
  const seat = (p: (typeof all)[number]): void => void p.g.position.set((p.at.x-.5)*aspect*(5-p.z), (.5-p.at.y)*(5-p.z), p.z);
  return {
    hero: spotOf('hung').hero,
    pin(x: number, y: number, z: number): T.Group { const g = new T.Group(), p = { g, at: { x, y }, z }; g.scale.setScalar((5-z)*.001); root.add(g); all.push(p); seat(p); return g; },
    move(g: T.Group, at: Share): void { const p = all.find((q) => q.g === g)!; p.at = at; seat(p); },
    fit(a: number): void { aspect = a; for (const p of all) seat(p); },
  };
}

/** Goes after where it is asked to be, `speed` of its way a second, and is there at once on a stage that stands still. */
function follows(speed: number, show: (at: number) => void): { to(goal: number): void; idle(time: number): void } {
  const now = { at: 0, goal: 0, time: 0 };
  show(0);
  return {
    to(goal) { now.goal = goal; if (now.time === 0 && now.at !== goal) show(now.at = goal); },
    idle(time) {
      const step = time === 0 ? 1 : Math.max(0, time-now.time)*speed; now.time = time;
      if (now.at !== now.goal) show(now.at = Math.abs(now.goal-now.at) <= step ? now.goal : now.at+Math.sign(now.goal-now.at)*step);
    },
  };
}

/** The four as they hang there and fall: `k` stands them on the stage. */
function collection(k: ReturnType<typeof pins>) {
  const hung = KINDS.map((kind, i) => {
    const at = PIECES[kind], pin = k.pin(at.hangs.x, at.hangs.y, 3.3), chain = k.pin(at.hangs.x, at.hangs.y, 3.28), body = new T.Group(); pin.add(body);
    const { as, wide, chains } = PAINTED[kind], whole = (SHEETS[ON].cuts as Readonly<Record<string, readonly number[]>>)[as]!, size = wide/whole[2]!;
    const held = pane(file(ON), SHEETS[ON]), free = pane(file(OFF), SHEETS[OFF]);
    for (const [p, order] of [[held, 31], [free, 30]] as const) { p.uniforms.grounded.value = 0; p.show(as); p.mesh.scale.setScalar(size); p.mesh.position.y = -TALL*1000; p.mesh.renderOrder = order; body.add(p.mesh); }
    // Its chains go on from where they end on its picture up out of the stage's.
    const tall = (SHEETS[OFF].cuts.chain as readonly number[])[3]!, top = -TALL*1000+whole[3]!*size-14*size;
    for (const u of chains) for (let n = 0; n < 4; n++) { const link = pane(file(OFF), SHEETS[OFF]); link.uniforms.grounded.value = 0; link.show('chain'); link.mesh.scale.setScalar(size); link.mesh.position.set(u*wide, top+n*tall*size*.985, 0); link.mesh.renderOrder = 29; chain.add(link.mesh); }
    const cloud = k.pin(at.over, .7, 3.62), dust = pane(file(DUST), SHEETS[DUST]); dust.uniforms.grounded.value = 0; dust.show('dust'); dust.mesh.renderOrder = 34; dust.mesh.visible = false; cloud.add(dust.mesh);
    return { i, kind, at, pin, chain, body, held, free, cloud, dust, loose: 0, falls: 0, rises: false, wind: 0 };
  });
  type Hung = typeof hung[number];
  /** The stage's width by its height, and how far the four have made room for whoever stands beside him. */
  let aspect = 2, aside = 0;
  /** Where each has its places now. */
  let places = {} as Readonly<Record<Kind, PieceIs>>;
  const placed = (): void => { places = Object.fromEntries(KINDS.map((kind) => [kind, pieceIs(kind, aspect, ease(aside))])) as typeof places; };
  type Spot = { readonly x: number; readonly y: number; readonly turn: number };
  type Piece = Spot & { readonly grown: number };
  /** A piece turned about its middle, which is here: where its ring is then. */
  const about = (x: number, y: number, turn: number, grown: number): Piece => ({ x: x-Math.sin(turn)*MID*grown/aspect, y: y-Math.cos(turn)*MID*grown, turn, grown });
  /** Off its catch with a jerk, along the rail to her, and swinging where it stops. */
  const hangs = ({ kind, at: { over }, wind }: Hung, loose: number): Piece => {
    const { hangs, size } = places[kind];
    const jerk = Math.min(1, loose/.18), goes = ease(along(loose, .18, .78)), there = overScale(aspect);
    const swings = loose<=0 ? 0 : (loose<.18 ? .09*Math.sin(jerk*Math.PI*3) : 0)+.2*Math.sin((loose-.18)*11)*(1-loose)*Number(loose>.18);
    return { x: between(hangs.x, over, goes), y: between(hangs.y+.03*jerk, overHer(aspect)-TALL*there, goes), turn: swings+wind*(loose>0 ? 1.7 : 1), grown: between(size, there, goes) };
  };
  /**
   * So many ms into its fall: drawn up, creaking, till it is right over her; let go, and down on her head faster and faster,
   * and with her down on the coping with all its weight; there it hangs over the edge a moment, slides over it and down the
   * wall on to a corner in the pool, and from there on to its foot, and rocks till it lies.
   */
  const fallen = (b: Hung, ms: number): Piece => {
    const from = hangs(b, 1), { stands, floor, stood } = places[b.kind], { strikes, down, lands, flat } = FALL, size = from.grown;
    const drawn = DRAWN*ease(along(ms, 0, LETS*.9)), goes = ease(along(ms, 40, LETS*.9));
    const over = { x: between(from.x, k.hero.x, goes), y: from.y-drawn, turn: from.turn*(1-goes)+.04*Math.sin(ms*.045)*along(ms, 0, 200)*(1-along(ms, LETS*.8, LETS)), grown: size };
    if (ms<=LETS) return over;
    const y0 = from.y-DRAWN+MID*size, head = k.hero.y-HEAD-HALF*size*.8, lies = k.hero.y-middle(LEANS)*size;
    if (ms<=strikes) return about(k.hero.x, between(y0, head, along(ms, LETS, strikes)**2), 0, size);
    if (ms<=down) { const t = along(ms, strikes, down); return about(between(k.hero.x, EDGE, t), between(head, lies, t**1.4), LEANS*t, size); }
    if (ms<=lands) {
      const t = along(ms, down+TEETERS, lands);
      const x = between(EDGE, stands-.012, t**1.5), drops = wall(x)/wall(stands-.012), turn = between(LEANS, MEETS, drops), grown = between(size, stood, t);
      return about(x, between(k.hero.y, floor, drops)-middle(turn)*grown, turn, grown);
    }
    const t = along(ms, lands, flat), after = along(ms, flat, FALL.ms), turn = MEETS*(1-t*t)+.07*Math.sin(after*Math.PI*3)*(1-after)**2*Number(ms>flat);
    return about(between(stands-.012, stands, t), floor-middle(turn)*stood, turn, stood);
  };
  /** Its dust, so many ms into its fall: where it comes down on the coping, and again at the bottom of the pool. */
  const dusty = (b: Hung, ms: number): Share & { readonly t: number } => {
    const { stands, floor } = places[b.kind];
    return ms<FALL.lands ? { x: EDGE-.02, y: k.hero.y, t: along(ms, FALL.down-20, FALL.lands) } : { x: stands, y: floor, t: along(ms, FALL.lands, FALL.ms) };
  };
  /** What stood in the pool as he got up (`rises`) on its way back up (`HAULS`), in ms: what he lets go of meanwhile comes down past it. */
  let hauls = 0;
  /**
   * The chain comes down for it with a rattle and has it; it is pulled taut, and the piece tips before it leaves the
   * ground; and up it goes, slowly and then not, stops hard under the beam and swings there till it is still.
   */
  const hauled = (b: Hung, home: Piece): { readonly piece: Piece; readonly chain: Spot } => {
    const ms = hauls-HAUL.apart*b.i, down = fallen(b, FALL.ms), has = along(ms, 0, HAUL.hooks), up = ms-HAUL.lifts, side = b.i%2 ? 1 : -1;
    const tips = .13*side*ease(along(ms, HAUL.hooks+40, HAUL.lifts)), t = along(up, 0, HAUL.takes), high = t*t*(2.2-1.2*t);
    const late = Math.max(0, up-HAUL.takes)/1000, stops = .02*Math.exp(-late*7)*Math.sin(late*26)*Number(up>HAUL.takes);
    const swings = up<=0 ? tips : (.13*side*Math.cos(up/1000*7.4))*Math.exp(-up/1000*1.5)*(1-along(hauls, HAULS_MS+SWINGS_ON*.7, HAULS_MS+SWINGS_ON));
    const piece = { x: between(down.x, home.x, ease(t)), y: between(down.y, home.y, high)+stops-.012*ease(along(ms, HAUL.hooks+40, HAUL.lifts))*(1-t), turn: swings, grown: between(down.grown, home.grown, high) };
    const rattles = has<1 ? .16*Math.sin(ms*.05)*(1-has) : 0;
    return { piece, chain: has<1 ? { x: between(home.x, down.x, has), y: between(-.1, down.y, has*has), turn: rattles } : { x: piece.x, y: piece.y, turn: 0 } };
  };
  const pose = (b: Hung): void => {
    const ms = b.falls*FALL.ms, down = b.falls>0, home = hangs(b, 0);
    let piece = down ? fallen(b, ms) : hangs(b, b.loose), chain: Spot = { ...piece, turn: 0 }, dust = down ? dusty(b, ms) : { x: places[b.kind].stands, y: places[b.kind].floor, t: 0 };
    if (down && ms>LETS) {
      // It lets go, whips and goes up out of the picture.
      const held = fallen(b, LETS), t = along(ms, LETS, FALL.ms);
      chain = { x: held.x, y: held.y-.07*Math.min(1, t*9)-.5*ease(along(t, .25, 1)), turn: .34*Math.sin(t*26)*(1-t)**2 };
    }
    if (hauls>0 && b.rises) { ({ piece, chain } = hauled(b, home)); dust = { x: piece.x, y: places[b.kind].floor, t: along(hauls-HAUL.apart*b.i, HAUL.lifts-40, HAUL.lifts+700)*.9 }; }
    const rigged = !down || ms<=LETS || (b.rises && hauls-HAUL.apart*b.i>=HAUL.hooks); b.held.mesh.visible = rigged; b.free.mesh.visible = !rigged;
    k.move(b.chain, chain); b.chain.rotation.z = chain.turn;
    k.move(b.pin, piece); b.pin.scale.setScalar((5-3.3)*.001*piece.grown);
    b.body.rotation.z = piece.turn;
    k.move(b.cloud, dust); b.dust.mesh.visible = dust.t > 0 && dust.t < 1;
    b.dust.mesh.scale.setScalar(.35+.75*Math.sqrt(dust.t)); (b.dust.mesh.material as T.Material).opacity = .9*(1-dust.t)**1.4;
  };
  const room = follows(MAKES_ROOM, (t) => { aside = t; placed(); for (const b of hung) pose(b); });
  const moves = (set: (b: typeof hung[number], t: number) => void) => (i: number): Move => (t) => { set(hung[i]!, t); pose(hung[i]!); };
  const loosens = moves((b, t) => { b.loose = t; }), falls = moves((b, t) => { if (b.falls<=0 && t>0) b.rises = false; b.falls = t; });
  return {
    fit(a: number) { aspect = a; placed(); for (const b of hung) pose(b); },
    play: { ...Object.fromEntries(KINDS.flatMap((kind, i) => [[`loose-${kind}`, loosens(i)], [`fall-${kind}`, falls(i)]])), [HAULS](t: number) {
      if (hauls === 0 && t>0) for (const b of hung) b.rises = b.falls>=1;
      hauls = t*(HAULS_MS+SWINGS_ON); for (const b of hung) pose(b);
    }, [ASIDE]: room.to },
    idle(time: number) {
      room.idle(time);
      for (const b of hung) if (b.falls<=0) { b.wind = time === 0 ? 0 : .017*Math.sin(time*.8+b.i*1.9); pose(b); }
    },
  };

}

/** The lord's floor at noon with nobody tipping sand on it, and his collection over it. */
export const hungPlace = {
  pictures: [...poolPictures, ...[ON, OFF, DUST].map(file)],
  world(): Place {
    const on = new T.Group(), k = pins(on), all = collection(k), was = new Map<string, number>();
    const place: Place = poolWorld(false, (root) => (root.add(on), {
      fit(a) { k.fit(a); all.fit(a); },
      animate(time) {
        all.idle(time);
        for (const [name, move] of Object.entries(all.play)) { const t = place.done(name); if (was.get(name) !== t) { was.set(name, t); (move as Move)(t); } }
      },
    }));
    return place;
  },
};
