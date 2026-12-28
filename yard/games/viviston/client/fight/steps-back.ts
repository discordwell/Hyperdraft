// The signs of the page lie over the board: those that lie on something that has come out over a hand step back as long as that is there, and are as they were at once when it goes
// (2026-12-27: before Absolute, on a phone, "-1 light" lay on the number of the first ring).
import type { Spot } from "./arms-types.ts";

type Room = Spot & { readonly w: number; readonly h: number };
let back: HTMLElement[] = [];
export function stepsBack(rooms: readonly Room[]): void {
  for (const el of back) el.style.opacity = ""; back = []; if (rooms.length === 0 || typeof document === "undefined") return;
  for (const el of document.querySelectorAll<HTMLElement>(".hfs-tag")) { const b = el.getBoundingClientRect(); if (b.width > 0 && rooms.some((q) => Math.abs(q.x - (b.left + b.right) / 2) < (q.w + b.width) / 2 && Math.abs(q.y - (b.top + b.bottom) / 2) < (q.h + b.height) / 2)) { el.style.opacity = "0.15"; back.push(el); } }
}
