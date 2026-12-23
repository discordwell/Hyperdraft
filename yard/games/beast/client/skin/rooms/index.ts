// Act 1's rooms that are not the hall, by the name in their backdrop's key (../../art.tsx `ROOMS`).
import type { RoomName } from "../brush.ts";
import type { Room } from "../room.ts";
import { boiler_room } from "./boiler.ts";
import { laundry } from "./laundry.ts";
import { padded } from "./padded.ts";

export const ROOMS: Readonly<Record<RoomName, Room>> = { laundry, boiler: boiler_room, padded };
