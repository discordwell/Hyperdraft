// Fights one fight as it is told to, away from the page (cost.ts).

import { book } from "../content/game.ts";
import { leftOf } from "../fight/cost.ts";
import type { Door } from "../fight/door.ts";
import type { Fought, Order } from "./cost.ts";

const page = self as unknown as { onmessage: ((e: MessageEvent<Order>) => void) | null; postMessage(done: Fought): void };
page.onmessage = ({ data: { key, meeting, seed } }) => page.postMessage({ key, left: leftOf(book.door as Door, meeting, seed) });
