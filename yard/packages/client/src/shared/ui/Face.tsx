// A face in a disc: who comes in on an arrival chip (ui-v2 D12), and a cast
// enemy's person on its plate (ui-v2-additions section 4, rule 146). A face is
// a picture, not a name (ui-v2 D8: plates carry no names). An enemy's face is
// cut from its idle painting; a person's is their bust. Until the art is there
// the disc holds the hat glyph, so nothing is guessed from a drawing.

import type { CSSProperties } from "react";
import { artManifest, castsFigures, catalogRow, resolveAsset } from "../assets/resolve.ts";
import { Sym } from "./Sym.tsx";

/**
 * Where each painted enemy's head is in its idle canvas: the centre's x as a share of the canvas's width, its y and
 * the disc's radius as shares of its height (measured on style B's finals for the ui-v2 mocks, final/tools/screen.js
 * HEADS). A kind not listed is cut over its feet near the top.
 */
const HEADS: Readonly<Record<string, readonly [number, number, number]>> = {
  ragpicker: [0.43, 0.22, 0.075],
  // 2026-12-04 (screen look 1, defect 10): the Debtor and the Ragman cut to the face, not the cap: at a tab's size the
  // wider cuts were 10 px blobs of hat.
  mugger: [0.295, 0.225, 0.06],
  goon: [0.46, 0.11, 0.08],
  // 2026-12-05: the rat's canvas cropped round its body (art top-up 2), and the Debtor's seven figures (top-up 3), each
  // read off its idle on a 0.05 grid and drawn back as a disc (screen A4).
  sewer_rat: [0.23, 0.51, 0.17],
  debtor_june: [0.433, 0.125, 0.065],
  debtor_leon: [0.43, 0.108, 0.062],
  debtor_haller: [0.52, 0.115, 0.062],
  debtor_stanley: [0.374, 0.11, 0.062],
  debtor_yard_man_1: [0.28, 0.13, 0.065],
  debtor_yard_man_2: [0.335, 0.135, 0.065],
  debtor_yard_man_3: [0.32, 0.085, 0.062],
  peacoat: [0.4, 0.1, 0.07],
  pickpocket: [0.47, 0.11, 0.08],
  big_sal: [0.47, 0.13, 0.075],
  ragman: [0.465, 0.19, 0.062],
  yard_bull: [0.55, 0.11, 0.08],
};

const disc = (size: number, ring: string): CSSProperties => ({ width: size, height: size, flex: "none", borderRadius: "50%", border: `2px solid ${ring}`, background: "var(--paper)", overflow: "hidden", position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--on-paper)" });

/**
 * An enemy kind's face, or a cast figure's (`char/debtor_june`), `size` pixels across, ringed in `ring` (a token). A kind
 * drawn as the people it is cast as (the Debtor, art top-up 3) has no face of its own until one of them comes in: its
 * disc holds the hat glyph, a person not yet known, never the Mugger whose art it wore before.
 */
export function EnemyFace(props: { readonly enemy: string; readonly act: number; readonly size: number; readonly ring?: string; readonly style?: CSSProperties }) {
  const ring = props.ring ?? "var(--ink)";
  const key = `char/${props.enemy}/idle`;
  const r = catalogRow(key) === null || castsFigures(props.enemy) ? null : resolveAsset(key, props.act);
  // A derived enemy (the Debtor) wears its parent's painting, so its canvas is the parent's.
  const kind = r?.status === "real" && r.row.parent !== null ? (catalogRow(r.row.parent)?.contentId ?? props.enemy) : props.enemy;
  const art = artManifest()?.characters[kind];
  if (r === null || r.status !== "real" || r.url === null || art === undefined)
    return (
      <span data-face={props.enemy} aria-hidden="true" style={{ ...disc(props.size, ring), ...props.style }}>
        <Sym name="hat" size={props.size * 0.7} />
      </span>
    );
  const [cw, ch] = art.canvas;
  const [hx, hy, hr] = HEADS[kind] ?? [art.anchor / cw, 0.11, 0.08];
  const k = props.size / (2 * hr * ch);
  return (
    <span
      data-face={props.enemy}
      aria-hidden="true"
      style={{ ...disc(props.size, ring), backgroundImage: `url(${r.url})`, backgroundRepeat: "no-repeat", backgroundSize: `${cw * k}px ${ch * k}px`, backgroundPosition: `${-(hx * cw * k - props.size / 2)}px ${-(hy * ch * k - props.size / 2)}px`, ...props.style }}
    />
  );
}

/** A person's bust in a disc, its top third (the face), ringed in `ring`. */
export function PersonFace(props: { readonly person: string; readonly act: number; readonly size: number; readonly ring?: string; readonly style?: CSSProperties }) {
  const r = catalogRow(`bust/${props.person}`) === null ? null : resolveAsset(`bust/${props.person}`, props.act);
  return (
    <span data-face={props.person} aria-hidden="true" style={{ ...disc(props.size, props.ring ?? "var(--paper)"), ...props.style }}>
      {r?.url != null ? <img src={r.url} alt="" draggable={false} style={{ position: "absolute", left: "-15%", top: "-6%", width: "130%", height: "auto" }} /> : <Sym name="hat" size={props.size * 0.7} />}
    </span>
  );
}
