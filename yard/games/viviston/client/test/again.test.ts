// The comic of a run opened again from the page of the end, or from the menu.
import { beforeEach, expect, it, vi } from "vitest";

const pages = ["act1", "act1b", "act2", "Z"].map((id) => ({ id, panels: [] }));
vi.mock("../comic/chapter/told.ts", () => ({ runPages: () => ({ pages, fresh: pages.slice(2) }), actEnds: () => pages.slice(0, 2) }));
vi.mock("../comic/reader.tsx", () => ({ comes: () => Promise.resolve(), Reader: () => null }));
const { album, closeAlbum } = await import("../comic/album.ts"), { actIsOver, readsRun, tellsAct } = await import("../comic/open.tsx");
beforeEach(() => { const kept = new Map<string, string>(); vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) }); });

const obs = { city: 7, day: 20 } as unknown as Parameters<typeof readsRun>[0] & object, opened = async (): Promise<number> => { readsRun(obs); await vi.waitFor(() => expect(album()).not.toBeNull()); const at = album()!.at ?? 0; closeAlbum(); return at; };

// Four of four closed it after its first page: they had read that (2026-12-27).
it("opens at the first page that was not read, and at the first of all where every one of them was", async () => {
  expect(await opened()).toBe(0);
  actIsOver({ log: {}, end: obs, over: false } as unknown as Parameters<typeof actIsOver>[0]); tellsAct(() => undefined); await vi.waitFor(() => expect(album()).not.toBeNull());
  for (const { id } of album()!.pages) album()!.sees!(id); closeAlbum(); expect(await opened()).toBe(2);
  for (const { id } of pages) { readsRun(obs); await vi.waitFor(() => expect(album()).not.toBeNull()); album()!.sees!(id); closeAlbum(); } expect(await opened()).toBe(0);
});
