// The Crawler of Glow Moss, on Hard (2026-12-24, as asked: a room is to ask from turn three on what a standing row of walls does
// not answer by itself). It bites down from where it hangs, so only the wall under it meets it, and it crawls one block nearer
// each turn. Seven recorded fights cost 5 health, five of them at most 5.

import type { Foe } from "./foe.ts";
import { crawler } from "./crawler.ts";

export const grazer: Foe = {
  ...crawler,
  says: (hard) => `${crawler.says(hard)}${hard ? " Only the wall under it meets its blows." : ""}`,
  brief: (hard) => (hard ? "Only cards under it or hitting every foe can hit it. It crawls nearer each turn, and only the wall under it meets its blows." : crawler.brief!(hard)),
  wholeKind: true,
  unmet: (x) => (x.hard ? x.c.built.filter((b) => x.me.at! < b.at || x.me.at! >= b.at + b.width).map((b) => b.uid) : []),
};
