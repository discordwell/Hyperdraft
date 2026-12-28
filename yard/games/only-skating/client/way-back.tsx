// The way back as this game lists it (packages/shell/src/ui/WayBack.tsx; the owner, 2026-12-24): UNDO held opens a stack of
// the paper strips it is one of itself, a strip a line (sheet.ts `[data-way-strip]`). On each stand whoever she met there, or
// the thing the place was, the few words for it, and the health she had: what one goes back for is seen before one goes.
// Where she chose something it is what she went away with, by its picture and its name: that is the choice one goes back for.

import type { ReactNode } from "react";
import { cardLabel } from "../../../packages/core/src/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey, WayLine } from "../../../packages/shell/src/game.ts";
import { didBy } from "../../../packages/shell/src/session/did.ts";
import type { Stood } from "../../../packages/shell/src/session/stood.ts";
import { stoodAt } from "../../../packages/shell/src/session/stood.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Img } from "../../../packages/shell/src/ui/Img.tsx";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import type { Kind } from "../mechanics/types.ts";
import type { SmallCard } from "./card-plus.tsx";
import { CardPicture, smallCard } from "./card-plus.tsx";
import { useThing } from "./cost.tsx";
import { mapGlyphs } from "./grid.tsx";
import type { Shape, SkateObs } from "./shape.tsx";
import { ART, giftArt, godGlyph, offerOf, readHub } from "./shape.tsx";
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

/** What a step got her at a stop, one of it: its name where a card or a part came to her, else what she did there; and its picture, where it has one. */
type Got = { readonly says: string; readonly art: SmallCard | null };
type Moment = { readonly obs: SkateObs; readonly step: string | null };
/** The ways out of a choice with nothing taken. */
const LEAVES: ReadonlySet<string> = new Set(["skipCard", "leaveRelic", "finishStudy"]);
const doneAt = ({ obs, step }: Moment) => obs.legal.find((l) => l.key === step)?.action;
const leaves = (m: Moment): boolean => (m.step !== null && readHub(m.step)?.t === "walk") || LEAVES.has(doneAt(m)?.t ?? "");

/** Told by what she has before the step and after it, so that whatever gives her something says so. */
function gotBy(engine: Parameters<typeof didBy<Shape>>[0], from: Moment, to: SkateObs): readonly Got[] {
  const { obs, step } = from, action = doneAt(from);
  if (step === null || action === undefined || action.t === "travel") return [];
  const hub = readHub(step), did = didBy(engine, obs, step as ActionKey).did.replace(PRICE, "");
  if (hub !== null) return hub.t === "take" ? [{ says: did, art: { art: giftArt(hub.id), fixed: false } }] : [];
  if (action.t === "offDuty") return action.what === "rest" ? [{ says: did, art: null }] : [];
  const was = obs.run, now = to.run, had = new Map(was.deck.map((c) => [c.uid, c])), named = (c: (typeof was.deck)[number]): Got => ({ says: cardLabel(c), art: smallCard(c) });
  const came = [
    ...now.deck.filter((c) => !had.has(c.uid)).map(named),
    ...now.relics.filter((r) => !was.relics.some((x) => x.relic === r.relic)).map((r): Got => ({ says: r.name, art: { art: ART.part(r.relic), fixed: false } })),
  ];
  if (came.length > 0) return came;
  const fixed = now.deck.filter((c) => had.get(c.uid)?.tier !== c.tier);
  if (fixed.length > 1) return fixed.map(named);
  const one = fixed[0] ?? was.deck.find((c) => !now.deck.some((x) => x.uid === c.uid));
  // Coins are no thing of hers by name.
  return one !== undefined ? [{ says: did, art: smallCard(one) }] : action.t === "takeThing" ? [{ says: did, art: null }] : [];
}

/** What she went away with from the stop a line begins, up to the next line; `none`: with nothing, though something was offered. */
function useGot(line: WayLine<Shape>["line"], obs: SkateObs): { readonly got: readonly Got[]; readonly none: boolean } {
  const store = useStore(), way = store.wayList(), at = stood(obs), next = way?.list.lines.filter((l) => l.at > line.at).at(-1)?.at;
  if (way === null || next === undefined || at === null || "turn" in at) return { got: [], none: false };
  const steps = Array.from({ length: next - line.at + 1 }, (_, i) => way.on(line.at + i) as Moment);
  const got = steps.slice(0, -1).flatMap((m, i) => gotBy(store.game.engine as never, m, steps[i + 1]!.obs));
  return { got, none: got.length === 0 && steps.slice(0, -1).some(leaves) };
}

/** The most heads on a strip: a fifth man is one of a crowd. */
const HEADS = 4;
/** A strip's height with the gap under it, a head on it and how far the next man's lies over it at the least, the room for them, and the letters, in px of the page. */
const Z = { desk: { h: 40, head: 32, lap: 13, side: 82, f: 25, hp: 23 }, phone: { h: 44, head: 32, lap: 14, side: 78, f: 17, hp: 16 } } as const;
export const WAY = { desk: { wide: 390, tall: Z.desk.h }, phone: { wide: 300, tall: Z.phone.h } } as const;
/** How much wider than high a card's picture is where it stands alone. */
const WIDE = 1.4;

/** Whoever or whatever a moment is known by, `z.head` high, and what she got there. */
function Known(props: { readonly line: WayLine<Shape>["line"]; readonly got: readonly Got[]; readonly none: boolean } & Moment): ReactNode {
  const { line, obs, step, none } = props, z = Z[useForm()], art = useStore().game.art, s = obs.screen;
  const thing = (name: string): ReactNode => {
    const url = art.picture(name);
    return url !== null && <Img src={url} data-known={name} style={{ width: z.head, height: z.head, objectFit: name.startsWith("person/") ? "cover" : "contain", objectPosition: "50% 0" }} />;
  };
  const picture = (of: SmallCard, w: number = z.head): ReactNode => <span data-got={of.art} style={{ position: "relative", width: w, height: z.head }}><CardPicture of={of} w={w} h={z.head} /></span>;
  /** One over the other's edge, all in the room there is: four stand closer, whose last one's head was on the first letter. */
  const row = (all: readonly ReactNode[]): ReactNode => {
    const shown = all.slice(0, HEADS), lap = Math.max(z.lap, z.head - (z.side - 4 - z.head) / Math.max(1, shown.length - 1));
    return shown.map((x, i) => <span key={i} style={{ display: "flex", marginLeft: i === 0 ? 0 : -lap }}>{x}</span>);
  };
  if (line.name === "Now" || line.name === "Where you were") return thing(HER);
  // On Hard a line is a step: the card played.
  const played = line.says.startsWith("Before ") ? obs.legal.find((l) => l.key === step)?.action : undefined;
  if (played?.t === "play" && s.view === "encounter") {
    const card = smallCard(s.hand.find((c) => c.uid === played.card));
    if (card !== null) return picture(card, z.head * WIDE);
  }
  if (s.view === "encounter") return row(s.enemies.filter((e) => e.hp > 0).map((e) => <FoeSign foe={String(e.enemy)} size={z.head} />));
  const at = stood(obs), sign = at?.sign, stop = at !== null && "stop" in at ? at : null;
  const arts = props.got.flatMap((g) => g.art ?? []), got = arts.map((a) => picture(a, arts.length === 1 ? z.head * WIDE : z.head));
  const glyph = (name: string): ReactNode => <Glyph name={name} style={{ width: z.head, height: z.head }} />;
  const gods = stop?.stop === "the dark gods" ? godsAt(obs) : [];
  if (gods.length > 0) return row(got.length > 0 ? got : gods.slice(0, 2).map((g) => glyph(godGlyph(g))));
  if (stop?.chart === true) return glyph("map");
  if (sign !== undefined && PLACES[sign] !== undefined) return row([thing(PLACES[sign]), ...got]);
  if (stop?.stop !== REWARD) return row([glyph(sign ?? "map"), ...got]);
  // What a fight paid, by whom she won it from: what she took of it, and the coins while she has yet to choose.
  const map = obs.run.map, from = map?.stops.find((x) => x.id === map.at), who = from === undefined ? null : leadOf(caseAt(from)?.enemies ?? []);
  return row([...(who === null ? [] : [<FoeSign foe={who} size={z.head} />]), ...(got.length > 0 || (none && who !== null) ? got : [thing("thing/hide_gold")])]);
}

/** What a thing cost, at the end of a step's name ("bought Showboat for 37"): it is left off a strip, which has no room for it. */
const PRICE = / for \d+$/;

const first = (s: string): string => `${s.slice(0, 1).toUpperCase()}${s.slice(1)}`;

/** One strip: who or what it was, the words, and her health there. */
export function WayStrip({ line, obs, step }: WayLine<Shape>) {
  const z = Z[useForm()], { got, none } = useGot(line, obs);
  // On Hard a line is a step already, and says what she did.
  const words = line.says.startsWith("Before ") ? line.name.replace(PRICE, "") : none ? "Took nothing" : got.length > 0 ? first(got.map((g) => g.says).join(", ")) : line.name;
  return (
    <span data-way-strip="" className="display" style={{ ["--paper-of" as string]: useThing("paper"), height: z.h - 4, fontSize: z.f }}>
      <span aria-hidden="true" style={{ display: "flex", flex: "none", alignItems: "center", justifyContent: "center", width: z.side }}><Known line={line} obs={obs} step={step} got={got} none={none} /></span>
      <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{words}</span>
      <span aria-hidden="true" data-way-health={obs.run.hp} style={{ display: "inline-flex", flex: "none", alignItems: "center", gap: 3, fontSize: z.hp }}><Glyph name="health" style={{ width: "1em", height: "1em" }} />{obs.run.hp}</span>
    </span>
  );
}
