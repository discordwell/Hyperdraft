// The pictures of the events. A painter makes each of them (`event/<id>`), and it is shown by being there. Until it is,
// the page has a place out of the fights' grounds with whoever is spoken of standing on it, large, and the leaf left bare
// round them as in a fight.

import type { EventAt } from "../../mechanics/road.ts";
import { Painting } from "../book/Painting.tsx";
import { GROUNDS, ON_FOOT } from "../book/pictures.ts";
import { INK } from "../inks.ts";
import { Beside, onPhone, pictureOf, type Props } from "./page.tsx";
import { PAINTED } from "./pictures.ts";
import { beast, painted, person, type Room, type Stands } from "./figures.tsx";

/** One who stands there. `x`: the middle of them, of the frame's width; `high`: of its height, less where they would not fit across; `up`: their feet, of its height; `over`: on their back, and tipped so many degrees to lie level. */
type One = { readonly x?: number; readonly high?: number; readonly up?: number; readonly turned?: true; readonly over?: number };
/** `at`: which part of the ground is in the middle, of its width; `near`: how much larger it is than the frame is high. `who`: those behind first. */
type Where = { readonly ground: string; readonly at: number; readonly near?: number; readonly who?: readonly (One & { readonly of: string })[] };

const EVENTS: Readonly<Record<string, Where>> = {
  heap: { ground: "hanger-wood", at: 0.45, who: [{ of: "foe:pismire", x: 0.66, high: 0.17, up: 0.21 }, { of: "foe:pismire", x: 0.47 }] },
  scales: { ground: "hanger-wood", at: 0.12, who: [{ of: "pask", x: 0.52, high: 0.74 }] },
  stones: { ground: "chalk-hole", at: 0.83, who: [{ of: "her", x: 0.5, high: 0.74 }] },
  trestle: { ground: "fallen-oak", at: 0.89, who: [{ of: "lugg", x: 0.44, high: 0.72 }] },
  crown: { ground: "hasp-stair", at: 0.12, who: [{ of: "her", x: 0.5, high: 0.74 }] },
  foot: { ground: "hasp-front", at: 0.115, near: 1.3, who: [{ of: "foe:slater", x: 0.62, high: 0.3 }] },
  lick: { ground: "chalk-hole", at: 0.42, who: [{ of: "foe:wallfish", x: 0.5 }] },
  squires: { ground: "hollow-beech", at: 0.3, who: [{ of: "foe:squire", x: 0.5, high: 0.62 }] },
  weight: { ground: "fallen-oak", at: 0.6, who: [{ of: "foe:stag", x: 0.5, up: 0.015, over: 24 }] },

  yard: { ground: "hasp-front", at: 0.862, who: [{ of: "cheale", x: 0.37, high: 0.7 }] },
  dent: { ground: "hasp-stair", at: 0.15, who: [{ of: "cheale", x: 0.52, high: 0.74 }] },
  butter: { ground: "hasp-kitchen", at: 0.3, who: [{ of: "foe:victuallers-man", x: 0.5, high: 0.78 }] },
  locks: { ground: "hasp-front", at: 0.5, who: [{ of: "foe:dubber", x: 0.6, high: 0.46 }] },
  cupboard: { ground: "hasp-stair", at: 0.87, who: [{ of: "cast", x: 0.67, high: 0.5, up: 0.12 }, { of: "cheale", x: 0.33, high: 0.7 }] },
  acres: { ground: "king-back", at: 0.2, who: [{ of: "walkelin", x: 0.52, high: 0.78 }] },
  left: { ground: "hasp-kitchen", at: 0.85, who: [{ of: "lugg", x: 0.5, high: 0.74 }] },
  steps: { ground: "hasp-stair", at: 0.5, who: [{ of: "loy-as-her", x: 0.5, high: 0.66 }] },

  clerk: { ground: "king-door", at: 0.31, who: [{ of: "clerk", x: 0.5, high: 0.72 }] },
  rooms: { ground: "king-stairs", at: 0.14, who: [{ of: "cast", x: 0.5, high: 0.66 }] },
  vinegar: { ground: "king-stairs", at: 0.65 },
  neck: { ground: "king-back", at: 0.42, who: [{ of: "pask", x: 0.52, high: 0.74 }] },
  saw: { ground: "king-door", at: 0.655, who: [{ of: "lugg", x: 0.66, high: 0.62 }] },
  notice: { ground: "king-door", at: 0.52, who: [{ of: "her", x: 0.5, high: 0.72 }] },
  four: { ground: "king-stairs", at: 0.88 },
};

/** Whoever it is, where they are painted. */
const paintedAs = (of: string): Stands | undefined => (of === "her" ? painted(of, "hero/idle")[0] : of === "soft" ? painted(of, "hero/soft")[0] : of === "cast" ? painted(of, "cast/stand")[0] : of.startsWith("foe:") ? beast(of.slice(4)) : person(of)[0]);

function Placed(props: { readonly of: Where; readonly room: Room; readonly rim: number }) {
  const { of, room } = props, near = of.near ?? 1;
  // All of the grounds are three times as wide as they are high, near enough: none shows its end.
  const half = room.w / (2.97 * room.h * near) / 2, at = Math.min(1 - half, Math.max(half, of.at));
  return (
    <div className="m-place" data-alone={of.who === undefined || of.who.every((one) => paintedAs(one.of)?.drawn !== false) ? "" : undefined} style={{ ["--rim" as string]: `${props.rim}px` }}>
      <Painting url={GROUNDS[`ground/${of.ground}`]!} lies={ON_FOOT} style={{ height: `${100 * near}%`, aspectRatio: "auto 2.97", translate: `${-100 * at}% 0` }} />
      {(of.who ?? []).map((one, i) => {
        const it = paintedAs(one.of);
        if (it === undefined || it.drawn) return null;
        const high = Math.min((one.high ?? 1) * room.h, (0.9 * room.w) / it.wide);
        return <Painting key={i} className="m-who" url={it.url} lies={{ fit: "fill" }} style={{ height: high, left: (one.x ?? 0.5) * room.w, bottom: (one.up ?? 0.035) * room.h, scale: `${one.turned === true ? -1 : 1} ${one.over === undefined ? 1 : -1}`, rotate: `${one.over ?? 0}deg` }} />;
      })}
    </div>
  );
}

/** Every address an event's picture is made of. */
export function madeOf(id: string): readonly (string | undefined)[] {
  const of = EVENTS[id];
  return PAINTED.has(`event/${id}`) ? [pictureOf(`event/${id}`)] : of === undefined ? [] : [GROUNDS[`ground/${of.ground}`], ...(of.who ?? []).map((one) => paintedAs(one.of)).filter((it) => it?.drawn === false).map((it) => it!.url)];
}

/** The shape of a painted one's frame, its width for its height: that of most of them. */
const TALL = 0.58;

/** The picture beside an event, and beside what came of it. */
export function WhereAt(props: { readonly id: EventAt["id"]; readonly box: Props["box"]; readonly act: number }) {
  const { id, box, act } = props, of = EVENTS[id], own = PAINTED.has(`event/${id}`);
  return <Beside box={box} act={act} {...(own ? { picture: `event/${id}`, shape: TALL } : of === undefined ? {} : { placed: (room: Room) => <Placed of={of} room={room} rim={onPhone(box) ? 1 : 2} /> })} from={1018} fromPhone={592} under={50} />;
}

/** The leaf is left bare round them, as in a fight (stage/paint.ts, SPARED). */
const RIM = [["var(--rim)", "0"], ["calc(-1 * var(--rim))", "0"], ["0", "var(--rim)"], ["0", "calc(-1 * var(--rim))"]].map(([x, y]) => `drop-shadow(${x} ${y} 0 ${INK.chalk})`).join(" ");
export const WHERE_CSS = `
.m-beside:not([data-drawn]) > .m-picture[data-of^="event/"] { object-fit: contain; }
.m-beside > .b-floor + .m-picture { translate: 0 calc(-10 * var(--u)); } [data-form="phone"] .m-beside > .b-floor + .m-picture { translate: 0 -3px; } [data-form="phone"] .m-beside > .b-floor:has(+ .m-picture) { height: 26px; background-size: auto 26px; }
.m-place { overflow: hidden; }
.m-place > img { position: absolute; left: 50%; bottom: 0; width: auto; max-width: none; user-select: none; }
/* Behind somebody a ground is washed pale (tools/plates.mjs). With nobody before it, most of that is taken off again. */
.m-place[data-alone] > img { filter: brightness(.86) contrast(1.55); }
.m-place > .m-who { translate: -50% 0; filter: ${RIM}; }
`;
