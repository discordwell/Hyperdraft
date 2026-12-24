// What the rules of the small fry do (mechanics/cage/foes; 2026-12-24), drawn in the room where it happens beside the other
// signs (signs.tsx): at the cage's bars what eats them and takes them, and who comes more; over a thing that it pops, falls
// over, is aimed over, or runs in by itself. What stands now is drawn whole; what only the card held would bring is chalk.

import type { ReactNode } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { BROOD } from "../mechanics/cage/foes/gull.ts";
import { SCREAM } from "../mechanics/cage/foes/balloons.ts";
import type { FoeSign } from "./shape.tsx";
import { Said, Tag, WalksIn, endingOf, tagAt, type Signed } from "./signs.tsx";

export type SmallFryProps = {
  readonly things: readonly Signed[];
  /** What the card held does as it plays (`PlayPreview.does`, or `sureOf` its plays over no thing yet). */
  readonly does: readonly FoeSign[];
  /** What the turn's end does, with the card held played, and as the turn stands. */
  readonly ends: readonly FoeSign[];
  readonly endsNow: readonly FoeSign[];
  /** Who runs in, in the things' own turn (`CageTurn.runs`), the same two ways. */
  readonly runs: readonly number[];
  readonly runsNow: readonly number[];
  /** Whom his aim would go over, of the card picked up (signs.tsx `Fates.over`). */
  readonly over: readonly number[];
  readonly cage: Rect;
  readonly stage: Rect;
  readonly u: number;
};

/** A tag at the cage's bars. */
type AtBars = { readonly key: string; readonly faint: boolean; readonly tip: TipWords; readonly attrs: Readonly<Record<string, string>>; readonly words: ReactNode };

const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;
/** The sum of a kind's numbers among some signs. */
const sumOf = (signs: readonly FoeSign[], kind: FoeSign["kind"]): number => signs.reduce((n, s) => n + (s.kind === kind ? (s.n ?? 1) : 0), 0);

export function SmallFry(props: SmallFryProps) {
  const { things, does, cage, stage, u } = props;
  const by = (ask: string): readonly Signed[] => things.filter((t) => t.x.foe?.ask === ask);
  const houses = by("hut").filter((t) => t.x.inCage), flies = by("scrap").filter((t) => !t.x.inCage);
  const eaten = sumOf(does, "eatsBar"), taken = sumOf(does, "strips"), more = does.filter((s) => s.kind === "brings").length;
  const mother = by("gull").find((t) => t.x.inCage && t.x.foe?.spent !== true), left = BROOD - (mother?.x.foe?.brought ?? 0);
  const g = 18 * u;
  const bars: readonly AtBars[] = [
    ...(eaten > 0
      ? [{ key: "eaten", faint: true, attrs: { "data-eaten": String(eaten) }, tip: { title: `${plural(eaten, "bar", "bars")} eaten`, line: "The houses in your cage eat a bar each once this card is done." }, words: <><Glyph name="cut" size={g} />{eaten} EATEN</> }]
      : houses.length > 0
        ? [{ key: "eats", faint: false, attrs: { "data-eats-bars": String(houses.length) }, tip: { title: `${plural(houses.length, "bar", "bars")} with each card`, line: `${houses.length === 1 ? "The house in your cage eats a bar" : "Each house in your cage eats a bar"} with every card you play.` }, words: <><Glyph name="cut" size={g} />{houses.length} A CARD</> }]
        : []),
    ...(taken > 0
      ? [{ key: "taken", faint: true, attrs: { "data-stripped": String(taken) }, tip: { title: `${plural(taken, "bar", "bars")} taken`, line: "SCP-1661 takes half of what this card puts up." }, words: <><Glyph name="noBars" size={g} />{taken} TAKEN</> }]
      : flies.length > 0 && does.length === 0
        ? [{ key: "half", faint: false, attrs: { "data-half-bars": String(flies.length) }, tip: { title: "Half of your bars", line: "SCP-1661 takes half of the bars each card puts up while one of them is loose. The number on the card is what stays up." }, words: <><Glyph name="bars" size={g} />HALF</> }]
        : []),
    ...(more > 0
      ? [{ key: "more", faint: true, attrs: { "data-brings": String(more) }, tip: { title: "One more gull", line: "It comes out of the one with the tag, straight into the cage: it pushes as hard, and counts as one more." }, words: <><Glyph name="runs" size={g} />ONE MORE</> }]
      : mother !== undefined && left > 0
        ? [{ key: "comes", faint: false, attrs: { "data-gulls-left": String(left) }, tip: { title: "One more with each card", line: `Every card you play now brings one more gull into the cage. ${left} more can come.` }, words: <><Glyph name="runs" size={g} />1 A CARD</> }]
        : []),
  ];
  const named = (kind: FoeSign["kind"]): readonly { readonly t: Signed; readonly s: FoeSign }[] => does.flatMap((s) => (s.kind === kind && "thing" in s.on ? things.filter((t) => "thing" in s.on && t.x.uid === s.on.thing).map((t) => ({ t, s })) : []));
  const over = new Set([...named("overIt").map(({ t }) => t.x.uid), ...props.over]);
  return (
    <>
      {bars.map((b, i) => (
        <Said key={b.key} tip={b.tip} attrs={{ ...b.attrs, ...(b.faint ? { "data-preview": "" } : {}) }} at={{ x: cage.x + cage.w / 2 - 74 * u, y: cage.y + Math.min(cage.h * 0.2, cage.h - 80 * u) + i * 36 * u, w: 148 * u, h: 32 * u }} style={{ display: "flex", justifyContent: "center" }}>
          <Tag faint={b.faint} u={u}>{b.words}</Tag>
        </Said>
      ))}
      {named("pops").map(({ t }) => (
        <Said key={`pops-${t.x.uid}`} tip={{ title: `It pops: Loud ${SCREAM}`, line: "The scream frightens everything else that isn't shut in, what is in your cage too." }} attrs={{ "data-pops": String(t.x.uid), "data-preview": "" }} at={tagAt(t, stage, u)} style={{ display: "flex", justifyContent: "center" }}>
          <Tag faint u={u}>POPS <Glyph name="loud" size={g} />{SCREAM}</Tag>
        </Said>
      ))}
      {named("topples").map(({ t }) => (
        <Said key={`falls-${t.x.uid}`} tip={{ title: "It falls over", line: "The ball runs in with this card, so this pin is out of the fight and pays nothing." }} attrs={{ "data-falls-over": String(t.x.uid), "data-preview": "" }} at={tagAt(t, stage, u)} style={{ display: "flex", justifyContent: "center" }}>
          <Tag faint u={u}>FALLS <Glyph name="prize" size={g} />0</Tag>
        </Said>
      ))}
      {things.filter((t) => over.has(t.x.uid)).map((t) => (
        <Said key={`over-${t.x.uid}`} tip={{ title: "Your aim goes over the cat", line: "What this card does to the one it's aimed at is lost. Its noise still finds him." }} attrs={{ "data-aim-over": String(t.x.uid), "data-preview": "" }} at={tagAt(t, stage, u)} style={{ display: "flex", justifyContent: "center" }}>
          <Tag faint u={u}>GOES OVER</Tag>
        </Said>
      ))}
      {endingOf("sorry", props.ends, props.endsNow).flatMap(({ s, faint }) =>
        things.filter((t) => t.x.uid === s.foe && !t.x.inCage).map((t) => (
          <WalksIn key={`sorry-${s.foe}`} t={t} faint={faint} cage={cage} stage={stage} u={u} tip={{ title: "It's sorry", line: `Its hit gets through to you, so it walks into the cage by itself after it, and pushes with ${t.x.push} at your next door. Block all of the hit, and it stays out.` }} />
        )),
      )}
      {things.filter((t) => props.runs.includes(t.x.uid) && !t.x.inCage).map((t) => {
        const faint = !props.runsNow.includes(t.x.uid);
        return (
          <Said key={`runs-${t.x.uid}`} tip={{ title: "It runs in after your turn", line: `What another of them does to it as your turn ends breaks it, and it runs into the cage. It pushes with ${t.x.push} at your next door.` }} attrs={{ "data-runs-after": String(t.x.uid), ...(faint ? { "data-preview": "" } : {}) }} at={tagAt(t, stage, u)} style={{ display: "flex", justifyContent: "center" }}>
            <Tag faint={faint} u={u}>RUNS IN <Glyph name="push" size={g} />{t.x.push}</Tag>
          </Said>
        );
      })}
    </>
  );
}
