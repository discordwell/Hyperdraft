import { beforeEach, onTestFinished, vi } from "vitest";
import { PAGES } from "../laid.tsx";

await PAGES.want();
// The files share a worker, so what a test put in a browser's place goes with it; after a page of its own has (page.tsx `stands`).
beforeEach(() => onTestFinished(() => void vi.unstubAllGlobals()));
