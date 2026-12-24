// The way back as this game lists it (packages/shell/src/ui/WayBack.tsx; the owner, 2026-12-24): UNDO held opens a stack of
// the paper strips it is one of itself, a strip a line (sheet.ts `[data-way-strip]`). On each stand whoever she met there, or
// the thing the place was, the few words for it, and the health she had: what one goes back for is seen before one goes.

import type { ReactNode } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { WayLine } from "../../../packages/shell/src/game.ts";
import type { Stood } from "../../../packages/shell/src/session/stood.ts";
import { stoodAt } from "../../../packages/shell/src/session/stood.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import type { Kind } from "../mechanics/types.ts";
import { CardPicture, smallCard } from "./card-plus.tsx";
import { useThing } from "./cost.tsx";
import { mapGlyphs } from "./grid.tsx";
import type { Shape, SkateObs } from "./shape.tsx";
import { godGlyph, offerOf, readHub } from "./shape.tsx";
import { FoeSign, HER, PLACES, caseAt, leadOf } from "./stop-figure.tsx";

/** What a fight paid, as the shell calls it too. */
const REWARD = "the reward";

/** The gods whose blessings are offered on this page. */
const godsAt = (o: SkateObs): readonly Kind[] => [...new Set(offerOf(o).flatMap((h) => { const x = readHub(h.key as string); return x?.t === "take" ? [blessingDef(x.id).god] : []; }))];

/** Where a moment stood. A stop's own page is the shell's to name; the dark gods with their offer at a fight's place, or at a page's edge, are nobody's stop on the map. */
export function stood(o: SkateObs): Stood | null {
  const said = stoodAt<Shape>({ stopGlyphs: mapGlyphs }, o);
  if (said === null || "turn" in said) return said;
  const { view } = o.screen, rest = said.sign !== undefined && PLACES[said.sign] !== undefined;
  if (view === "study" && !rest) return { stop: REWARD };
  return view === "board" && !rest && godsAt(o).length > 0 ? { stop: "the dark gods" } : said;
}

/** The most heads on a strip: a fifth man is one of a crowd. */
const HEADS = 4;
/** A strip's height with the gap under it, a head on it and how far the next man's lies over it at the least, the room for them, and the letters, in px of the page. */
const Z = { desk: { h: 40, head: 32, lap: 13, side: 82, f: 25, hp: 23 }, phone: { h: 44, head: 32, lap: 14, side: 78, f: 17, hp: 16 } } as const;
export const WAY = { desk: { wide: 390, tall: Z.desk.h }, phone: { wide: 300, tall: Z.phone.h } } as const;

/** Whoever or whatever a moment is known by, `z.head` high. */
function Known(props: { readonly line: WayLine<Shape>["line"]; readonly obs: SkateObs; readonly step: string | null }): ReactNode {
  const { line, obs, step } = props, z = Z[useForm()], art = useStore().game.art, s = obs.screen;
  const thing = (name: string): ReactNode => {
    const url = art.picture(name);
    return url !== null && <img src={url} alt="" draggable={false} data-known={name} style={{ width: z.head, height: z.head, objectFit: name.startsWith("person/") ? "cover" : "contain", objectPosition: "50% 0" }} />;
  };
  if (line.name === "Now" || line.name === "Where you were") return thing(HER);
  // On Hard a line is a step: the card played.
  const played = line.says.startsWith("Before ") ? obs.legal.find((l) => l.key === step)?.action : undefined;
  if (played?.t === "play" && s.view === "encounter") {
    const card = smallCard(s.hand.find((c) => c.uid === played.card));
    if (card !== null) return <span style={{ position: "relative", width: z.head * 1.4, height: z.head }}><CardPicture of={card} w={z.head * 1.4} h={z.head} /></span>;
  }
  if (s.view === "encounter") {
    const stand = s.enemies.filter((e) => e.hp > 0).slice(0, HEADS);
    // Four stand closer: the last one's head was on the first letter.
    const lap = Math.max(z.lap, z.head - (z.side - 4 - z.head) / Math.max(1, stand.length - 1));
    return stand.map((e, i) => <span key={e.uid} style={{ display: "flex", marginLeft: i === 0 ? 0 : -lap }}><FoeSign foe={String(e.enemy)} size={z.head} /></span>);
  }
  const at = stood(obs), sign = at?.sign, gods = at !== null && "stop" in at && at.stop === "the dark gods" ? godsAt(obs) : [];
  if (gods.length > 0) return gods.slice(0, 2).map((g) => <Glyph key={g} name={godGlyph(g)} style={{ width: z.head, height: z.head }} />);
  if (at !== null && "stop" in at && at.chart === true) return <Glyph name="map" style={{ width: z.head, height: z.head }} />;
  if (sign !== undefined && PLACES[sign] !== undefined) return thing(PLACES[sign]);
  if (at === null || !("stop" in at) || at.stop !== REWARD) return <Glyph name={sign ?? "map"} style={{ width: z.head, height: z.head }} />;
  // What a fight paid, by whom she won it from.
  const map = obs.run.map, from = map?.stops.find((x) => x.id === map.at), who = from === undefined ? null : leadOf(caseAt(from)?.enemies ?? []);
  return (
    <>
      {who !== null && <FoeSign foe={who} size={z.head} />}
      <span style={{ display: "flex", marginLeft: who === null ? 0 : -z.lap }}>{thing("thing/hide_gold")}</span>
    </>
  );
}

/** What a thing cost, at the end of a step's name ("bought Showboat for 37"): it is left off a strip, which has no room for it. */
const PRICE = / for \d+$/;

/** One strip: who or what it was, the words, and her health there. */
export function WayStrip({ line, obs, step }: WayLine<Shape>) {
  const z = Z[useForm()];
  return (
    <span data-way-strip="" className="display" style={{ ["--paper-of" as string]: useThing("paper"), height: z.h - 4, fontSize: z.f }}>
      <span aria-hidden="true" style={{ display: "flex", flex: "none", alignItems: "center", justifyContent: "center", width: z.side }}><Known line={line} obs={obs} step={step} /></span>
      <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{line.name.replace(PRICE, "")}</span>
      <span aria-hidden="true" data-way-health={obs.run.hp} style={{ display: "inline-flex", flex: "none", alignItems: "center", gap: 3, fontSize: z.hp }}><Glyph name="health" style={{ width: "1em", height: "1em" }} />{obs.run.hp}</span>
    </span>
  );
}
