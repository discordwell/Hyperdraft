// Every happening of the Unknown stops, by its scene in the story.

import { ACT1_EVENTS } from "./act1.ts";
import { ACT2_EVENTS } from "./act2.ts";
import { ACT3_EVENTS } from "./act3.ts";
import type { EventRow } from "./rows.ts";

export type EventKey = keyof typeof ACT1_EVENTS | keyof typeof ACT2_EVENTS | keyof typeof ACT3_EVENTS;
export const EVENTS: Readonly<Record<EventKey, EventRow>> = { ...ACT1_EVENTS, ...ACT2_EVENTS, ...ACT3_EVENTS };
export const EVENT_KEYS = Object.keys(EVENTS) as readonly EventKey[];
export const isEvent = (key: string): key is EventKey => Object.hasOwn(EVENTS, key);
