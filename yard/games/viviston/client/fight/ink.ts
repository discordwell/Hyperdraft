// The board's colours and its writing on a canvas.

import { raw } from "../theme.ts";

export const C = {
  chalk: raw("chalk"), bone: raw("bone"), flesh: raw("flesh"), wine: raw("wine"), plum: raw("plum"), lagoon: raw("lagoon"), sheen: raw("sheen"), steel: raw("steel"), gun: raw("gun"), lamp: raw("lamp"), abyss: raw("abyss"),
  /** Will hurt. Lighter than on paper, because it stands on dark water. */
  hurt: "#ff5b45", wound: "#b3122c", good: "#a9ecc6",
} as const;

const SERIF = '"Averia Serif", Georgia, serif', SANS = '"Averia Sans", "Trebuchet MS", sans-serif', ORDER = '"Bodoni", "Bodoni 72", Didot, serif';
export type Face = "serif" | "sans" | "order";
const FACE: Readonly<Record<Face, string>> = { serif: SERIF, sans: SANS, order: ORDER };

/** Writes with a dark edge, so that it can be read on her and on the water. */
export function write(g: CanvasRenderingContext2D, text: string | number, x: number, y: number, px: number, color: string = C.chalk, align: CanvasTextAlign = "center", face: Face = "serif", weight = 700): void {
  g.font = `${weight} ${px}px ${FACE[face]}`;
  g.textAlign = align;
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = Math.max(2.5, px / 4.6);
  g.strokeStyle = "rgba(9,16,18,.82)";
  g.strokeText(String(text), x, y);
  g.fillStyle = color;
  g.fillText(String(text), x, y);
}

const folded = new Map<string, readonly string[]>();
/** The text in lines no wider than `w`. */
export function fold(g: CanvasRenderingContext2D, text: string, w: number, px: number, face: Face = "sans", weight = 400): readonly string[] {
  const key = `${text}|${Math.round(w)}|${Math.round(px * 4)}|${face}|${weight}`;
  const had = folded.get(key);
  if (had !== undefined) return had;
  g.font = `${weight} ${px}px ${FACE[face]}`;
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const more = line === "" ? word : `${line} ${word}`;
    if (g.measureText(more).width > w && line !== "") { lines.push(line); line = word; } else line = more;
  }
  if (line !== "") lines.push(line);
  if (folded.size > 400) folded.clear();
  folded.set(key, lines);
  return lines;
}

/** A drop of blood with its middle here. */
export function drop(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string = C.hurt): void {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y - r * 1.5);
  g.bezierCurveTo(x + r * 0.55, y - r * 0.55, x + r, y - r * 0.05, x + r, y + r * 0.3);
  g.arc(x, y + r * 0.3, r, 0, Math.PI);
  g.bezierCurveTo(x - r, y - r * 0.05, x - r * 0.55, y - r * 0.55, x, y - r * 1.5);
  g.fill();
}
