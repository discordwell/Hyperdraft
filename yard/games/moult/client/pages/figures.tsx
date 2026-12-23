// Whoever stands on a page: beasts and her as the fight's painter left them (stage/pictures.ts), people as theirs did,
// all at one measure, her own height standing, with their feet on one line and one hard shadow each.

import { useViewport } from "../../../../packages/shell/src/app/viewport.ts";
import { standIn, tallOf } from "../stage/outline.ts";
import { PICTURES } from "../stage/pictures.ts";
import type { PersonId } from "../../content/people.ts";
import { PLATES } from "./pictures.ts";

/** `tall`: against her height. `wide`: against its own height; a person's is a guess, their picture says it as it comes. */
export type Stands = { readonly of: string; readonly url: string; readonly tall: number; readonly wide: number };

/** A figure of the fight by its art key, or nothing where it is not painted. */
export function painted(of: string, key: string): readonly Stands[] {
  const pic = PICTURES[key];
  return pic === undefined ? [] : [{ of, url: pic.url, tall: pic.tall, wide: pic.w / pic.h }];
}

/** How tall each of them is beside her, and how wide to their height. */
const PEOPLE_ARE: Readonly<Partial<Record<PersonId, readonly [tall: number, wide: number]>>> = { loy: [0.98, 0.27], pask: [0.96, 0.52], cheale: [0.95, 0.51], lugg: [0.97, 0.64], walkelin: [1.04, 0.42] };
export function person(id: string): readonly Stands[] {
  const url = PLATES[`person/${id}`];
  const [tall, wide] = PEOPLE_ARE[id as PersonId] ?? [0.97, 0.5];
  return url === undefined ? [] : [{ of: `person-${id}`, url, tall, wide }];
}

/** A beast, painted or in outline. */
export function beast(foe: string): Stands {
  const key = `foe/${foe.replaceAll("_", "-")}/rest`, [pic] = painted("foe", key);
  if (pic !== undefined) return { ...pic, tall: pic.tall * tallOf(foe) };
  const { canvas, w, h } = standIn(key);
  return { of: "foe", url: canvas.toDataURL(), tall: tallOf(foe), wide: w / h };
}

/** She stands there, on a page of a phone held upright, over the words at its foot. */
export function Upright() {
  const { w, h } = useViewport();
  return <div className="m-upright"><Figures of={painted("her", "hero/idle")} room={{ w: w - 36, h: h - 300 }} /></div>;
}

/** They stand side by side, as large as the room takes them. */
export function Figures(props: { readonly of: readonly Stands[]; readonly room: { readonly w: number; readonly h: number }; readonly className?: string }) {
  const { of, room } = props;
  if (of.length === 0) return null;
  const one = Math.min(room.w / of.reduce((w, f) => w + f.tall * f.wide * 0.94, 0), room.h / Math.max(...of.map((f) => f.tall)));
  return (
    <div className={`m-standing ${props.className ?? ""}`} aria-hidden="true" style={{ width: room.w, height: room.h }}>
      {of.map((f) => (
        <span key={f.of} className="m-figure" data-of={f.of} style={{ height: f.tall * one }}>
          <img className="m-shade" src={f.url} alt="" draggable={false} />
          <img src={f.url} alt="" draggable={false} />
        </span>
      ))}
    </div>
  );
}
