// Whoever stands on a page: beasts and her as the fight's painter left them (stage/pictures.ts), people as theirs did,
// all at one measure, her own height standing, with their feet on one line.

import { useState } from "react";
import { game } from "../../content/index.ts";
import { usePainting } from "../book/Painting.tsx";
import { INK } from "../inks.ts";
import { standIn, tallOf } from "../stage/outline.ts";
import { PICTURES } from "../stage/pictures.ts";
import type { PersonId } from "../../content/people.ts";
import { LEAVES } from "../stage/leaves.ts";
import { usePace } from "./goes.tsx";
import { PAINTED, PLATES, SHAPES } from "./pictures.ts";

/** `tall`: against her height. `wide`: against its own height; a person's is a guess, their picture says it as it comes. */
export type Stands = { readonly of: string; readonly url: string; readonly tall: number; readonly wide: number; /** Not painted yet: its bare drawing, which stands on vellum and never on a field. */ readonly drawn: boolean; /** One that is painted, as the pen has it: so it stands beside one that is not. */ readonly pen?: string };

/** A figure of the fight by its art key, or nothing where it is not painted. */
export function painted(of: string, key: string): readonly Stands[] {
  // The stage has her great arm apart from her, on its pin; a page has her whole.
  if (key === "hero/idle" && PLATES[HER] !== undefined) return [{ of, url: PLATES[HER]!, tall: 1, wide: SHAPES[HER]!, drawn: false, pen: PLATES[`${HER}-pen`]! }];
  const pic = PICTURES[key];
  return pic === undefined ? [] : [{ of, url: pic.url, tall: pic.tall, wide: pic.w / pic.h, drawn: !(key in LEAVES) }];
}
const HER = "page/her";
/** How far down her picture her belt is, in percent. */
const BELT = 46;

/** How tall each of them is beside her, and how wide to their height. */
const PEOPLE_ARE: Readonly<Partial<Record<PersonId, readonly [tall: number, wide: number]>>> = { loy: [0.98, 0.27], pask: [0.96, 0.52], cheale: [0.95, 0.51], lugg: [0.97, 0.64], walkelin: [1.04, 0.42] };
export function person(id: string): readonly Stands[] {
  const url = PLATES[`person/${id}`];
  const [tall, wide] = PEOPLE_ARE[id as PersonId] ?? [0.97, 0.5];
  return url === undefined ? [] : [{ of: `person-${id}`, url, tall, wide, drawn: !PAINTED.has(`person/${id}`) }];
}

const PENNED = new Map<string, string>();
/** A cut shape as the pen would draw it: brown lines round every piece of it, and nothing within them. */
function penned(key: string, cut: HTMLCanvasElement): string {
  const had = PENNED.get(key);
  if (had !== undefined) return had;
  const thick = cut.height / 150, to = document.createElement("canvas"), c = to.getContext("2d")!;
  [to.width, to.height] = [cut.width, cut.height];
  for (let i = 0; i < 16; i++) c.drawImage(cut, thick * Math.cos((i * Math.PI) / 8), thick * Math.sin((i * Math.PI) / 8));
  c.globalCompositeOperation = "source-in";
  c.fillStyle = INK.line;
  c.fillRect(0, 0, to.width, to.height);
  c.globalCompositeOperation = "destination-out";
  c.drawImage(cut, 0, 0);
  const url = to.toDataURL();
  PENNED.set(key, url);
  return url;
}

const restOf = (foe: string): string => `foe/${foe.replaceAll("_", "-")}/rest`;
/** The bosses of an act that are painted, one of whom a run meets. */
export const bossesOf = (act: number): readonly Stands[] => Object.values(game.content.cases).filter((c) => c.act === act && c.tier === "boss").flatMap((c) => painted("foe", restOf(c.enemies[0]!.enemy)));

/** A beast, painted or in outline. */
export function beast(foe: string): Stands {
  const key = restOf(foe), [pic] = painted("foe", key);
  if (pic !== undefined) return { ...pic, tall: pic.tall * tallOf(foe) };
  const { canvas, w, h } = standIn(key);
  return { of: "foe", url: penned(key, canvas), tall: tallOf(foe), wide: w / h, drawn: true };
}

/** She stands on the page of a phone held upright, between its sentence and what it asks for (the shell's app/Upright.tsx). */
export function Upright() {
  return <div className="m-standing" style={{ inset: "0 18px" }}>{painted("her", "hero/idle").map((her) => <Figure key={her.of} of={her} tall={`min(var(--room-h), (var(--room-w) - 36px) / ${(her.tall * her.wide).toFixed(4)})`} alive={false} />)}</div>;
}

export type Room = { readonly w: number; readonly h: number };

/** One before the other: `front` low at the side it is of (0 the left, 1 the right), and whoever is behind stands higher, at the other, and is over it. */
export function Before(props: { readonly front: Stands; readonly behind: Stands; readonly side: 0 | 1; readonly room: Room }) {
  const { front, behind, side, room } = props, up = 0.13 * room.h;
  const one = Math.min((room.w * 1.04) / (behind.tall * behind.wide), (room.h - up) / behind.tall, (0.62 * room.w) / (front.tall * front.wide), (0.6 * room.h) / front.tall);
  const at = (f: Stands, bottom: number, of: 0 | 1) => ({ height: f.tall * one, position: "absolute", bottom, ...(of === 0 ? { left: 0 } : { right: 0 }) }) as const;
  return (
    <div className="m-standing" aria-hidden="true" style={{ width: room.w, height: room.h }}>
      <div style={{ position: "relative", width: room.w, height: room.h }}>
        <span className="m-figure" style={at(behind, up, side === 0 ? 1 : 0)}><img src={behind.url} alt="" draggable={false} /></span>
        <span className="m-figure" style={at(front, 0, side)}><img src={front.url} alt="" draggable={false} /></span>
      </div>
    </div>
  );
}

/** When a chest first rose on this page. Two pages that show her keep one breath: it goes by the clock, not by when a page came. */
let breathes = 0;
function Chest({ url }: { readonly url: string }) {
  const [since] = useState(() => performance.now() - (breathes ||= performance.now()));
  return <img className="m-chest" src={url} decoding="sync" alt="" draggable={false} style={{ animationDelay: `${-since}ms` }} />;
}
/** One of them, `tall` high. As wide as its picture will be while that is on its way; it breathes once it is here. */
function Figure({ of: f, tall, alive }: { readonly of: Stands; readonly tall: number | string; readonly alive: boolean }) {
  const here = usePainting(f.url, { fit: "fill" });
  return (
    <span className="m-figure" data-of={f.of} style={{ height: tall }}>
      <img ref={here.ref} src={here.src} alt="" draggable={false} onLoad={here.onLoad} onError={here.onError} style={here.coming ? { ...here.style, aspectRatio: f.wide } : undefined} />
      {alive && !here.coming && <Chest url={f.url} />}
    </span>
  );
}

/** They stand side by side, as large as the room takes them. */
export function Figures(props: { readonly of: readonly Stands[]; readonly room: Room; readonly className?: string; readonly breathes?: boolean }) {
  const { of, room } = props, alive = usePace() > 0 && props.breathes === true;
  if (of.length === 0) return null;
  const one = Math.min(room.w / of.reduce((w, f) => w + f.tall * f.wide * 0.94, 0), room.h / Math.max(...of.map((f) => f.tall)));
  return (
    <div className={`m-standing ${props.className ?? ""}`} aria-hidden="true" style={{ width: room.w, height: room.h }}>
      {of.map((f) => <Figure key={f.of} of={f} tall={f.tall * one} alive={alive} />)}
    </div>
  );
}

/** Her breath, as in the fight (stage/company.ts): what is over her belt rises from it and settles, and the rest of her stands. */
export const BREATH_CSS = `
.m-figure:has(> .m-chest) > img:first-child { clip-path: inset(${BELT}% 0 0 0); }
.m-figure > .m-chest { position: absolute; inset: 0; clip-path: inset(-3% -3% ${99.8 - BELT}% -3%); transform-origin: 50% ${BELT}%; will-change: transform; animation: m-breath 1650ms ease-in-out infinite alternate; }
@keyframes m-breath { to { transform: scaleY(1.017) skewX(-.3deg); } }
`;
