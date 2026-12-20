// The input last used (app/input.ts; DESIGN 1.3): the page's root says "mouse", "touch" or "keys" as the player last
// pressed, a pen counts as a finger, a modifier key alone or a script's pointer of no kind changes nothing, and words
// read it through `inputKind`. Keycaps still show only after a key (KEYCAP_CSS reads "keys" alone).

import { describe, expect, it } from "vitest";
import { INPUT_ATTR, KEYCAP_CSS, inputKind, kindOfPointer, trackInput } from "../src/app/input.ts";

/** A document as `trackInput` reads one: its root's attributes, and the events it hears. */
function doc() {
  const attrs = new Map<string, string>();
  const target = new EventTarget();
  const documentElement = { getAttribute: (n: string) => attrs.get(n) ?? null, setAttribute: (n: string, v: string) => void attrs.set(n, v) };
  return { d: Object.assign(target, { documentElement }) as unknown as Document, attrs };
}

const press = (pointerType: string) => Object.assign(new Event("pointerdown"), { pointerType });
const key = (k: string) => Object.assign(new Event("keydown"), { key: k });

describe("the input last used", () => {
  it("is on the page's root from the start, and follows the mouse, a finger, a pen and the keys", () => {
    const { d, attrs } = doc();
    const stop = trackInput(d);
    // Node has no coarse pointer: the device's own is a mouse.
    expect(attrs.get(INPUT_ATTR)).toBe("mouse");
    d.dispatchEvent(press("touch"));
    expect(attrs.get(INPUT_ATTR)).toBe("touch");
    expect(inputKind()).toBe("touch");
    d.dispatchEvent(key("Shift"));
    expect(attrs.get(INPUT_ATTR)).toBe("touch");
    d.dispatchEvent(key("Enter"));
    expect(attrs.get(INPUT_ATTR)).toBe("keys");
    d.dispatchEvent(press(""));
    expect(attrs.get(INPUT_ATTR)).toBe("keys");
    d.dispatchEvent(press("pen"));
    expect(inputKind()).toBe("touch");
    d.dispatchEvent(press("mouse"));
    expect(attrs.get(INPUT_ATTR)).toBe("mouse");
    expect(inputKind()).toBe("mouse");
    stop();
    d.dispatchEvent(press("touch"));
    expect(attrs.get(INPUT_ATTR)).toBe("mouse");
  });

  it("names a pointer's kind, and none for a pointer of no kind", () => {
    expect([kindOfPointer("mouse"), kindOfPointer("touch"), kindOfPointer("pen"), kindOfPointer("")]).toEqual(["mouse", "touch", "touch", null]);
  });

  it("shows keycaps after a key alone, as before", () => {
    expect(KEYCAP_CSS).toContain(`:root:not([${INPUT_ATTR}="keys"]) .keycap { display: none !important; }`);
  });
});
