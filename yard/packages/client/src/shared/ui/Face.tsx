// A face in a disc: who comes in on an arrival chip (ui-v2 D12), and a cast
// enemy's person on its plate (ui-v2-additions section 4, rule 146). A face is
// a picture, not a name (ui-v2 D8: plates carry no names). An enemy's face is
// cut from its idle painting; a person's is their bust. Until the art is there,
// or where it never came, the disc holds the hat glyph, so nothing is guessed
// from a drawing and no disc is empty.

import type { CSSProperties } from "react";
import { useLater } from "../app/later.tsx";
import { DRAWINGS } from "../app/parts.ts";
import { usePicturesWait } from "../app/people-first.ts";
import { HEADS, PERSON_FACE_FIGURE, PERSON_HEADS, faceFigure } from "../assets/heads.ts";
import { artManifest, castsFigures, catalogRow, isReal, resolveAsset, undrawn } from "../assets/resolve.ts";
import type { KnownEnemy } from "../app/store.ts";
import { artIdOf, firstOf, hasOwnFace } from "../assets/catalog.ts";
import { FACE_SIDE } from "../assets/carried.ts";
import { faceCopyOf, pictureIn } from "../assets/small-copy.ts";
import { Art } from "./Art.tsx";
import { Laid } from "./Laid.tsx";
import { Sym } from "./Sym.tsx";

/** A bust's file where it is drawn `across` CSS pixels wide. */
const bustIn = (url: string, across: number): string => pictureIn(url, { w: across, h: across }).url;

const disc = (size: number, ring: string): CSSProperties => ({ width: size, height: size, flex: "none", borderRadius: "50%", border: `2px solid ${ring}`, background: "var(--paper)", overflow: "hidden", position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--on-paper)" });

/**
 * An enemy kind's face, or a cast figure's (`char/debtor_june`), `size` pixels across, ringed in `ring` (a token). A kind
 * drawn as the people it is cast as (the Debtor, art top-up 3) has no face of its own until one of them comes in: its
 * disc holds the hat glyph, a person not yet known, never the Mugger whose art it wore before.
 */
export function EnemyFace(props: { readonly enemy: string; readonly act: number; readonly size: number; readonly ring?: string; readonly style?: CSSProperties }) {
  const ring = props.ring ?? "var(--ink)";
  const waits = usePicturesWait();
  // Somebody of the new fights has his own face, cut from his painting, whoever's body he stands in.
  if (hasOwnFace(props.enemy) && isReal(`bust/${props.enemy}`)) return <PersonFace person={props.enemy} act={props.act} size={props.size} ring={ring} {...(props.style === undefined ? {} : { style: props.style })} />;
  const key = `char/${props.enemy}/idle`;
  const r = catalogRow(key) === null || castsFigures(props.enemy) ? null : resolveAsset(key, props.act);
  // A derived enemy (the Debtor) wears its parent's painting, so its canvas is the parent's.
  const kind = r?.status === "real" && r.row.parent !== null ? (catalogRow(r.row.parent)?.contentId ?? artIdOf(props.enemy)) : props.enemy;
  const art = artManifest()?.characters[kind];
  if (r === null || r.status !== "real" || r.url === null || art === undefined)
    return (
      <span data-face={props.enemy} aria-hidden="true" style={{ ...disc(props.size, ring), ...props.style }}>
        <Sym name="hat" size={props.size * 0.7} />
      </span>
    );
  const hat = <Sym name="hat" size={props.size * 0.7} />;
  const cut = 2 * props.size * (typeof devicePixelRatio === "number" ? devicePixelRatio : 1) > FACE_SIDE ? null : faceCopyOf(r.url);
  if (cut !== null)
    return <Laid url={cut} without={hat} data-face={props.enemy} aria-hidden="true" style={{ ...disc(props.size, ring), backgroundSize: `${2 * props.size}px`, backgroundPosition: "center", ...props.style }} />;
  const [cw, ch] = art.canvas;
  const [hx, hy, hr] = HEADS[kind] ?? art.head ?? [art.anchor / cw, 0.11, 0.08];
  const k = props.size / (2 * hr * ch);
  return (
    <Laid
      url={waits ? null : r.url}
      without={hat}
      data-face={props.enemy}
      aria-hidden="true"
      style={{ ...disc(props.size, ring), backgroundSize: `${cw * k}px ${ch * k}px`, backgroundPosition: `${-(hx * cw * k - props.size / 2)}px ${-(hy * ch * k - props.size / 2)}px`, ...props.style }}
    />
  );
}

/**
 * Whether an enemy kind has a portrait of its own under its period name (`bust/<kind>`, BUILD-WORDS section 4's chrome:
 * the Yard Bull's badge and lantern, the Mack's razor), painted on disk.
 */
export function hasKindFace(enemy: string): boolean {
  if (catalogRow(`bust/${enemy}`) === null) return false;
  return resolveAsset(`bust/${enemy}`, 1)?.status === "real";
}

/**
 * The figure whose face stands on a foe's plate instead of his kind's (art top-up 3: a cast with no portrait, "a yard man",
 * shows the face of the figure it is drawn as), or null. The second man of a trade shows his where the first shows one.
 */
export function plateFigure(known: Pick<KnownEnemy, "enemy" | "figure"> | undefined): string | null {
  const figure = known?.figure ?? null;
  return figure === null || (firstOf(figure) !== null && !hasKindFace(known!.enemy)) ? null : figure;
}

/**
 * A kind's portrait in a disc (W13's plate busts): most of the bust, about its top 85%, so the prop that says what the
 * name means (the razor, the badge, the bottle) stays in the disc and is not cut to the face.
 */
export function KindFace(props: { readonly enemy: string; readonly act: number; readonly size: number; readonly ring?: string }) {
  const r = resolveAsset(`bust/${props.enemy}`, props.act);
  return (
    <span data-face={props.enemy} data-kind-face="true" aria-hidden="true" style={disc(props.size, props.ring ?? "var(--paper)")}>
      {r?.url != null ? <img src={bustIn(r.url, 1.08 * props.size)} alt="" draggable={false} style={{ position: "absolute", left: "-4%", top: "2%", width: "108%", height: "auto" }} /> : <Sym name="hat" size={props.size * 0.7} />}
    </span>
  );
}

/**
 * A person's bust in a disc, its top third (the face), ringed in `ring`. Where no bust is painted but the person's figure
 * is (Harlan Dunne at the rally, Her Mark 4b W13; Alderman Ashworth at the lectern, heads.ts PERSON_FACE_FIGURE), the face
 * is cut from the figure (heads.ts PERSON_HEADS), as an enemy's is from its idle; else the drawn bust stands in.
 */
export function PersonFace(props: { readonly person: string; readonly act: number; readonly size: number; readonly ring?: string; readonly style?: CSSProperties }) {
  const r = catalogRow(`bust/${props.person}`) === null ? null : resolveAsset(`bust/${props.person}`, props.act);
  const head = PERSON_HEADS[props.person];
  const figure = PERSON_FACE_FIGURE[props.person] ?? props.person;
  const fig = r?.status === "real" || head === undefined || catalogRow(`person/${figure}`) === null ? null : resolveAsset(`person/${figure}`, props.act);
  const canvas = artManifest()?.people[figure]?.canvas;
  useLater(DRAWINGS, undrawn(r) && fig?.status !== "real");
  const waits = usePicturesWait();
  if (fig !== null && fig.status === "real" && fig.url !== null && head !== undefined && canvas !== undefined) {
    const [cw, ch] = canvas;
    const [hx, hy, hr] = head;
    const k = props.size / (2 * hr * ch);
    return (
      <Laid
        url={waits ? null : fig.url}
        without={<Sym name="hat" size={props.size * 0.7} />}
        data-face={props.person}
        data-face-from="figure"
        aria-hidden="true"
        style={{ ...disc(props.size, props.ring ?? "var(--paper)"), backgroundSize: `${cw * k}px ${ch * k}px`, backgroundPosition: `${-(hx * cw * k - props.size / 2)}px ${-(hy * ch * k - props.size / 2)}px`, ...props.style }}
      />
    );
  }
  return (
    <span data-face={props.person} aria-hidden="true" style={{ ...disc(props.size, props.ring ?? "var(--paper)"), ...props.style }}>
      {r?.url != null ? <img src={bustIn(r.url, 1.3 * props.size)} alt="" draggable={false} style={{ position: "absolute", left: "-15%", top: "-6%", width: "130%", height: "auto" }} /> : <Sym name="hat" size={props.size * 0.7} />}
    </span>
  );
}

/**
 * A portrait of someone with no bust painted, cut from their own painting, head and shoulders, as a square's background:
 * from the enemy's idle (the Ragman, Big Sal) or the person's figure; null when nothing of them is painted, or their
 * bust is.
 */
function portraitCut(key: string, act: number): { readonly url: string; readonly style: CSSProperties } | null {
  const who = key.startsWith("bust/") ? key.slice("bust/".length) : null;
  const from = who === null || isReal(key) ? null : faceFigure(who);
  if (from === null || !isReal(from.key)) return null;
  const canvas = artManifest()?.[from.kind][from.id]?.canvas;
  const url = resolveAsset(from.key, act)?.url ?? null;
  if (canvas === undefined || url === null) return null;
  const [x, y, r] = from.head;
  const [cw, ch] = canvas;
  // Twice the face's own disc across, the face a little above the middle.
  const h = 1 / (4 * r);
  const w = (h * cw) / ch;
  const at = (share: number, size: number, to: number) => `${((to - share * size) / (1 - size)) * 100}%`;
  return { url, style: { backgroundSize: `${w * 100}% ${h * 100}%`, backgroundPosition: `${at(x, w, 0.5)} ${at(y, h, 0.42)}` } };
}

/** Who a picture shows, filling its box: the painting, a portrait cut from their figure where no bust is painted, or the drawing that stands in. */
export function Portrait(props: { readonly art: string; readonly act: number; readonly fit?: "cover" | "contain" }) {
  const cut = portraitCut(props.art, props.act);
  if (cut === null) return <Art assetKey={props.art} act={props.act} fit={props.fit ?? "cover"} />;
  return <Laid url={cut.url} data-asset={props.art} data-face-from="figure" style={{ display: "block", width: "100%", height: "100%", ...cut.style }} />;
}
