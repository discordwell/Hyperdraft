// A fixture for the stage's tests: no game's, the shell's own. Two figure kinds on one stage table: a `duelist`, with a
// picture of every pose the stage knows (idle, attack, a second attack, contact, hit, recover, guard, stagger, defeat),
// and a `blob`, drawn as one stand-in with an idle alone, which must still idle, flinch and lunge. A tiny log of events
// whose cue table maps each to the shell's beats, an engine's fold and differ over a view of who stands and their
// health, and a scene a game's `views.stage` would hand the shell.

import type { ArtTable, Beat, Cue, CueTable, DefeatLook, Engine, FigureId, GameShape, HitLook, Log, StageFigure, StageScene, StageTable, Swing, Weight } from "../../src/game.ts";

export const DUELIST_POSES = ["idle", "attack", "attack2", "contact", "hit", "recover", "guard", "stagger", "defeat"] as const;

/**
 * The fixture's stage table: `duelist` with a picture of every pose, `blob` an idle stand-in; a test may give an art
 * other poses or other looks.
 */
export function fixtureTable(o: { readonly looks?: Readonly<Record<string, { readonly hit: HitLook; readonly defeat: DefeatLook; readonly bursts?: number }>>; readonly poses?: Readonly<Record<string, readonly string[]>> } = {}): StageTable {
  return {
    poses: (art) => o.poses?.[art] ?? (art === "duelist" ? DUELIST_POSES : ["idle"]),
    looks: (art) => o.looks?.[art] ?? (art === "duelist" ? { hit: "flash", defeat: "ink" } : { hit: "flash", defeat: "split" }),
    backdrop: (key) => (key === "picture" ? { picture: "bg/picture" } : { drawn: blocks }),
    pool: "rings",
  };
}

/** A grid of blocks for a box of any size: the drawn backdrop the tests and the fallback read. */
export function blocks(size: { readonly w: number; readonly h: number }): string {
  const cell = Math.max(8, Math.round(size.h / 12));
  const rows: string[] = [];
  for (let y = 0; y < size.h; y += cell) for (let x = 0; x < size.w; x += cell) rows.push(`<rect x="${x}" y="${y}" width="${cell - 1}" height="${cell - 1}" fill="#556070"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}" viewBox="0 0 ${size.w} ${size.h}">${rows.join("")}</svg>`;
}

/** The fixture's art table: a picture for every duelist pose, none for the blob (its stand-in draws). */
export const fixtureArt: ArtTable = {
  picture: (key) => (key === "bg/picture" ? "data:image/png;base64,iVBORw0KGgo=" : null),
  figure: (art, pose) => (art === "duelist" ? `data:image/svg+xml,duelist-${pose}` : null),
  standIn: () => (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}"><ellipse cx="${size.w / 2}" cy="${size.h / 2}" rx="${size.w / 2}" ry="${size.h / 2}" fill="#808080"/></svg>`,
};

/** The director's reads of the table (DirectorEnv's game half). */
export function tableEnv(table: StageTable = fixtureTable(), art: ArtTable = fixtureArt) {
  return { poses: table.poses, looks: table.looks, pictured: (a: string, pose: string) => art.figure(a, pose) !== null };
}

/** One figure of the fixture's cast. */
export type Cast = { readonly id: FigureId; readonly art?: "duelist" | "blob"; readonly weight?: Weight; readonly x?: number; readonly y?: number; readonly height?: number; readonly faces?: "left" | "right"; readonly kind?: StageFigure["kind"]; readonly dark?: boolean; readonly turned?: boolean; readonly ready?: string; readonly staysReady?: true; readonly rides?: FigureId; readonly lifts?: Readonly<Record<string, number>>; readonly lies?: StageFigure["lies"] };

/** The hero of the fixture: a duelist at 400, facing right. */
export const HERO: Cast = { id: "hero", art: "duelist", weight: "medium", x: 400, faces: "right" };

/** A scene at 1440 by 900 (scaled by `width`), the floor at 590, a hero and the cast facing it from the right. */
export function scene(cast: readonly Cast[], o: { readonly width?: number; readonly hero?: boolean; readonly heroAs?: Cast; readonly acting?: FigureId | null; readonly backdrop?: string } = {}): StageScene {
  const k = (o.width ?? 1440) / 1440;
  const all = o.hero === false ? cast : [o.heroAs ?? HERO, ...cast];
  return {
    rect: { x: 0, y: 0, w: 1440 * k, h: 900 * k },
    backdrop: o.backdrop ?? "blocks",
    figures: all.map(
      (c): StageFigure => ({
        id: c.id,
        art: c.art ?? "duelist",
        faces: c.faces ?? "left",
        feet: { x: (c.x ?? 900 + 160 * cast.indexOf(c)) * k, y: (c.y ?? 590) * k },
        height: (c.height ?? 340) * k,
        weight: c.weight ?? "medium",
        kind: c.kind ?? "fighter",
        dark: c.dark ?? false,
        ...(c.turned === undefined ? {} : { turned: c.turned }),
        ...(c.ready === undefined ? {} : { ready: c.ready }),
        ...(c.staysReady === undefined ? {} : { staysReady: c.staysReady }),
        ...(c.rides === undefined ? {} : { rides: c.rides }),
        ...(c.lifts === undefined ? {} : { lifts: c.lifts }),
        ...(c.lies === undefined ? {} : { lies: c.lies }),
      }),
    ),
    acting: o.acting === undefined ? (o.hero === false ? null : "hero") : o.acting,
    bandTop: 654 * k,
  };
}

// ---------------------------------------------------------------------------
// A game's log, its view and its cue table, for the replay's tests.

export type FxEvent =
  | { readonly e: "strike"; readonly who: FigureId; readonly at: readonly FigureId[]; readonly hits: number; readonly swing: Swing; readonly past?: true; /** The game moves it, and what it strikes with is so long on its way. */ readonly own?: number; /** It strikes from its place. */ readonly stays?: true }
  /** `holds`: its cue goes on for so long after it; `home`: as the hit beat has it. */
  | { readonly e: "hurt"; readonly who: FigureId; readonly amount: number; readonly blocked?: boolean; readonly holds?: number; readonly home?: number }
  /** A number that changes with the cue before it, which nothing on the stage shows. */
  | { readonly e: "hp"; readonly who: FigureId; readonly hp: number }
  | { readonly e: "fall"; readonly who: FigureId; readonly how: "fall" | "flee" }
  /** A killing blow: the hit and the fall on one cue, so the fall lands on the blow's frame. */
  | { readonly e: "kill"; readonly who: FigureId; readonly amount: number }
  /** A figure goes over and lies where it stood, still on the board: an `enter` from the floor gets it up. */
  | { readonly e: "down"; readonly who: FigureId }
  /** The blow that fells a figure, on whose cue it goes over; its `fall` comes later in the log. `force`: a blow built up to. */
  | { readonly e: "fell"; readonly who: FigureId; readonly amount: number; readonly force?: number; readonly pause?: number; readonly next?: number }
  /** The fight is won: the picture changes. */
  | { readonly e: "won" }
  | { readonly e: "enter"; readonly who: FigureId; readonly from: "left" | "right" | "floor" }
  | { readonly e: "brace"; readonly who: FigureId; readonly n: number }
  | { readonly e: "mark"; readonly who: FigureId; readonly glyph: string; readonly n: number; readonly by?: FigureId; readonly pieces?: number }
  /** A figure's pose for a card; `hold`: the time the cue holds before what follows; the rest as the pose beat has them. */
  | { readonly e: "play"; readonly who: FigureId; readonly pose: string; readonly hold?: number; readonly ms?: number; readonly after?: number; readonly at?: readonly FigureId[]; readonly stays?: true }
  /** A count that a press ends. */
  | { readonly e: "count"; readonly ms: number; readonly over?: true }
  /** What follows goes by at `rate`; `ends`: a press ends the stretch. */
  | { readonly e: "pace"; readonly rate: number; readonly ends?: true }
  /** Several moves in one cue, each begun `after` its start (the pose beat's own). */
  | { readonly e: "line"; readonly who: FigureId; readonly moves: readonly { readonly pose: string; readonly ms: number; readonly after: number }[] }
  | { readonly e: "move"; readonly gap?: number; readonly behind?: true; readonly turns?: true; readonly uid: number; readonly from: string; readonly to: string }
  /** The engine's own word on a card, which no beat of the fixture's shows. */
  | { readonly e: "cardMoved"; readonly card: number; readonly from: string; readonly to: string };

/** Who stands, their health and weight, and who acts: what the fixture's views draw from. */
export type FxView = { readonly hp: Readonly<Record<FigureId, number>>; readonly weight: Readonly<Record<FigureId, Weight>>; readonly gone: readonly FigureId[]; readonly turn: FigureId | null };

export type FxShape = GameShape & { readonly event: FxEvent; readonly view: FxView; readonly obs: FxView; readonly state: FxView };

export function view(cast: readonly Cast[], hero = true): FxView {
  const all = hero ? [HERO, ...cast] : cast;
  return { hp: Object.fromEntries(all.map((c) => [c.id, 20])), weight: Object.fromEntries(all.map((c) => [c.id, c.weight ?? "medium"])), gone: [], turn: null };
}

export function fold(v: FxView, e: FxEvent): FxView {
  switch (e.e) {
    case "hp":
      return { ...v, hp: { ...v.hp, [e.who]: e.hp } };
    case "fall":
    case "kill":
      return { ...v, gone: [...v.gone, e.who] };
    case "enter":
      return { ...v, hp: { ...v.hp, [e.who]: 20 }, gone: v.gone.filter((g) => g !== e.who) };
    default:
      return v;
  }
}

export const fixtureEngine: Pick<Engine<FxShape>, "fold" | "differ"> = {
  fold,
  differ: (a, b) => (JSON.stringify(a) === JSON.stringify(b) ? null : `${JSON.stringify(a)} != ${JSON.stringify(b)}`),
};

/** The fixture's cue table: an `act:<who>` block turns the light to who acts; each event is the beat it names. */
export const fixtureCues: CueTable<FxShape> = {
  beats(cue: Cue<FxEvent>, at): readonly Beat[] {
    if (cue.t === "block") return cue.edge === "start" && cue.block.block === "act" ? [{ beat: "turn", who: cue.block.label }] : [];
    if (cue.t === "panel") return cue.edge === "start" ? [{ beat: "hold", ms: 1000 }] : [];
    const e = cue.event;
    const w = (who: FigureId): Weight => at.view.weight[who] ?? "medium";
    switch (e.e) {
      case "strike":
        return [{ beat: "attack", who: e.who, at: e.at, hits: e.hits, swing: e.swing, weight: w(e.who), ...(e.past === true ? { past: true } : {}), ...(e.stays === true ? { stays: true } : {}), ...(e.own === undefined ? {} : { own: true, flies: e.own }) }];
      case "hurt":
        return [{ beat: "hit", who: e.who, amount: e.amount, blocked: e.blocked === true, by: null, ...(e.home === undefined ? {} : { home: e.home }) }, ...(e.holds === undefined ? [] : [{ beat: "hold", ms: e.holds } as const])];
      case "count":
        return [{ beat: "hold", ms: e.ms, press: e.over === true ? "over" : "ends" }];
      case "pace":
        return [{ beat: "pace", rate: e.rate, ...(e.ends === true ? { press: "ends" } : {}) } as const];
      case "hp":
        return [];
      case "fall":
        return [{ beat: "defeat", who: e.who, how: e.how, weight: w(e.who) }];
      case "kill":
        return [
          { beat: "hit", who: e.who, amount: e.amount, blocked: false, by: null },
          { beat: "defeat", who: e.who, how: "fall", weight: w(e.who) },
        ];
      case "down":
        return [{ beat: "defeat", who: e.who, how: "down", weight: w(e.who) }];
      case "fell":
        return [
          { beat: "hit", who: e.who, amount: e.amount, blocked: false, by: null, ...(e.force === undefined ? {} : { force: e.force }), ...(e.pause === undefined ? {} : { pause: e.pause }), ...(e.next === undefined ? {} : { next: e.next }) },
          { beat: "defeat", who: e.who, how: "down", weight: w(e.who) },
        ];
      case "won":
        return [{ beat: "cut" }];
      case "enter":
        return [{ beat: "arrive", who: e.who, from: e.from }];
      case "brace":
        return [{ beat: "guard", who: e.who, amount: e.n }];
      case "mark":
        return [{ beat: "status", who: e.who, glyph: e.glyph, delta: e.n, ...(e.by === undefined ? {} : { by: e.by }), ...(e.pieces === undefined ? {} : { pieces: e.pieces }) }];
      case "play":
        return [
          { beat: "pose", who: e.who, pose: e.pose, ...(e.ms === undefined ? {} : { ms: e.ms }), ...(e.after === undefined ? {} : { after: e.after }), ...(e.at === undefined ? {} : { at: e.at }), ...(e.stays === undefined ? {} : { stays: e.stays }) },
          ...(e.hold === undefined ? [] : [{ beat: "hold", ms: e.hold } as const]),
        ];
      case "line":
        return e.moves.map((m) => ({ beat: "pose", who: e.who, ...m }) as const);
      case "move":
        return [{ beat: "card", uid: e.uid, from: e.from, to: e.to, ...(e.gap === undefined ? {} : { gap: e.gap }), ...(e.behind === undefined ? {} : { behind: e.behind }), ...(e.turns === undefined ? {} : { turns: e.turns }) }];
      case "cardMoved":
        return [];
    }
  },
  panels: () => [],
};

/** A card played out of the hand: it leaves at once, does what `children` say, and lies in `to`. */
export function played(uid: number, children: Log<FxEvent>, to = "discard"): Log<FxEvent> {
  return [{ block: "play", label: "", children: [{ e: "cardMoved", card: uid, from: "hand", to: "resolving" }, ...children, { e: "cardMoved", card: uid, from: "resolving", to }] }];
}

/** An act: `who`'s block, its blow on `at` with `hits` hits of `amount`, and the health each leaves. */
export function act(who: FigureId, at: FigureId, o: { readonly hits?: number; readonly amount?: number; readonly swing?: Swing; readonly blocked?: boolean; readonly own?: number; readonly stays?: true } = {}): Log<FxEvent> {
  const hits = o.hits ?? 1;
  const amount = o.amount ?? 6;
  const children: FxEvent[] = [{ e: "strike", who, at: [at], hits, swing: o.swing ?? "blow", ...(o.own === undefined ? {} : { own: o.own }), ...(o.stays === true ? { stays: true } : {}) }];
  for (let i = 0; i < hits; i++) children.push({ e: "hurt", who: at, amount, ...(o.blocked === true ? { blocked: true } : {}) }, { e: "hp", who: at, hp: 20 - (o.blocked === true ? 0 : amount * (i + 1)) });
  return [{ block: "act", label: who, children }];
}

/**
 * The scene a fixture view draws: the cast minus who is gone. `closeUp`: those left stand in the first places, as a
 * row closes up when one of it falls (each cast figure's own `x` is then left out). `stays`: the cast whose defeat is no
 * death (a game's caged foes): gone from the fight, each stays in the scene where it stood, as `down`.
 */
export function sceneOf(cast: readonly Cast[], v: FxView, o: { readonly width?: number; readonly heroAs?: Cast; readonly closeUp?: boolean; readonly stays?: readonly FigureId[] } = {}): StageScene {
  const left = cast.filter((c) => !v.gone.includes(c.id) || o.stays?.includes(c.id) === true).map((c) => (v.gone.includes(c.id) ? { ...c, kind: "down" as const } : c));
  const s = scene(
    o.closeUp === true ? left.map((c, i) => ({ ...c, x: 900 + 160 * i })) : left,
    { ...(o.width === undefined ? {} : { width: o.width }), ...(o.heroAs === undefined ? {} : { heroAs: o.heroAs }), acting: v.turn ?? "hero" },
  );
  return s;
}
