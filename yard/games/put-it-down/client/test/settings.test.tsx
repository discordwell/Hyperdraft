// The settings on the piano's front (settings.tsx): whatever the shell's drawer lets one set or go to is there, under the same name.

import { createElement } from "react";
import { expect, it } from "vitest";
import { Settings } from "../../../../packages/shell/src/ui/Settings.tsx";
import client from "../index.tsx";
import { drawn } from "./drawn.tsx";

const Own = client.views.settings!;
/** Every control by its name. The cue that more is below is of a list that scrolls, and the piano does not. */
const names = (html: string): readonly string[] => [...html.matchAll(/data-(?:setting|control)="([^"]+)"/g)].map((m) => m[1]!).filter((n) => n !== "scroll-more").sort();
/** A key that sets something has its setting's name twice: as a setting and as a control. */
const once = (all: readonly string[]): readonly string[] => [...new Set(all)];

it.each([[1440, 800], [1920, 1080], [1280, 692], [1024, 768], [844, 390], [740, 340]] as const)("at %i by %i it has every control of the shell's drawer, and one choice of each row is on", (w, h) => {
  const form = w < 1000 ? "phone" : "desk", own = drawn({ w, h }, form, (p) => createElement(Own, p)), shells = drawn({ w, h }, form, () => createElement(Settings));
  expect(names(shells).length).toBeGreaterThan(15);
  expect(once(names(own))).toEqual(once(names(shells)));
  expect(own.match(/ aria-checked="true"/g)).toHaveLength(own.match(/role="radiogroup"/g)!.length);
});

it("each row says which keys are its own", () => {
  const html = drawn({ w: 1440, h: 800 }, "desk", (p) => createElement(Own, p));
  const owned = [...html.matchAll(/aria-owns="([^"]+)"/g)].flatMap((m) => m[1]!.split(" "));
  expect(owned.length).toBeGreaterThan(10);
  for (const id of owned) expect(html).toContain(`id="${id}"`);
});

it("on a phone it is the piano too, with the volumes from 0 to 100 on its board", () => {
  const html = drawn({ w: 844, h: 390 }, "phone", (p) => createElement(Own, p));
  expect(html.match(/pid-white/g)!.length).toBeGreaterThan(15);
  expect([...html.matchAll(/<input[^>]*type="range"[^>]*>/g)].map(([tag]) => [/data-setting="(\w+)"/.exec(tag)![1], /min="0"/.test(tag), /max="100"/.test(tag)])).toEqual([["music", true, true], ["effects", true, true]]);
});
