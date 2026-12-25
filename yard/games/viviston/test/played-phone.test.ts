// All that is allowed is done on the board, with a finger on a phone, and with the keys (`played.ts`).
import { vi } from "vitest";
import { browser } from "./page.ts";
import { played } from "./played.ts";

vi.mock("../client/art.ts", () => ({ painted: () => null }));
vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
vi.mock("../look/art.ts", async (original) => (await import("./page.ts")).pictures(await original<object>()));
browser();
played(true);
