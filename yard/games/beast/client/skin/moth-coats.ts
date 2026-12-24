// Which coat a Hall Moth wears (asked for, 2026-12-23): its wings take after the room it lives in, one coat to a room and
// never two in one. What each looks like is cast.ts's; its art's key says it behind a `+`, as a stance's does.

import { roomNamed, type RoomName } from "./brush.ts";

export type MothCoat = "block" | "linen" | "paper" | "soot";

/** The rooms whose moths are not the block's yellow. */
const WORN: Readonly<Partial<Record<RoomName, MothCoat>>> = {
  laundry: "linen", showers: "linen", isolation: "linen", nine: "linen",
  crates: "paper", cupboard: "paper",
  boiler: "soot", fire_door: "soot",
};
const MOTH = "enemy/beast_moth", MARK = "coat_";

/** The coat a room's moths wear, by its backdrop's key. */
export function coatIn(backdrop: string): MothCoat {
  const room = roomNamed(backdrop);
  return (room === null ? undefined : WORN[room]) ?? "block";
}
/** A figure's key as it stands in a room: a Hall Moth's with its coat, any other's as it is. */
export function dressedIn(backdrop: string, key: string): string {
  const coat = coatIn(backdrop);
  return coat !== "block" && key.split("+")[0] === MOTH ? `${key}+${MARK}${coat}` : key;
}
/** The coat a key says. */
export const coatOf = (key: string): MothCoat => (key.split("+").find((x) => x.startsWith(MARK))?.slice(MARK.length) ?? "block") as MothCoat;
