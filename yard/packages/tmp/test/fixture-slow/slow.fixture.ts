import { expect, it } from "vitest";

it("is not done in time", () => new Promise(() => undefined), 20);
it("holds", () => expect(1).toBe(1));
