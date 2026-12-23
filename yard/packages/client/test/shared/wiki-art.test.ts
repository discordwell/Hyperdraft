// The wiki names its pictures by the catalog's keys (packages/wiki/src/game.ts noirArt), and scripts/wiki-art.ts fills
// each from the art the game shows. Every key the wiki can ask for is a catalog key, so no picture the wiki shows is
// left without a file or a drawing.

import { describe, expect, it } from "vitest";
import { noir, wiki } from "@yard/content-noir";
import { paintOf } from "../../scripts/paint-names.ts";
import { buildCatalog } from "../../src/shared/assets/catalog.ts";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { noirArt } from "../../../wiki/src/game.ts";

describe("the wiki's pictures", () => {
  const keys = new Set(buildCatalog(noir.content).map((r) => r.key));
  const c = noir.content;

  it("are catalog keys for every card, relic, enemy and case", () => {
    const asked = [
      ...Object.keys(c.cards).map((id) => noirArt.card(id as never)),
      ...Object.keys(c.relics).map((id) => noirArt.relic(id as never)),
      ...Object.keys(c.enemies).flatMap((id) => {
        const look = noirArt.enemy(id as never);
        return [look.art, ...look.figures.map((f) => f.art)];
      }),
      ...Object.keys(c.cases).map((id) => noirArt.place(id)),
    ];
    expect(asked.filter((k) => !keys.has(k))).toEqual([]);
  });

  it("are catalog keys for every person with a portrait or a figure, and the people the story names outside the cases", () => {
    const ids = [...Object.keys(c.people), ...wiki.people.map((p) => p.id)];
    const pictures = ids.flatMap((id) => {
      const p = noirArt.person(id);
      return p === null ? [] : [p.art];
    });
    expect(pictures.length).toBeGreaterThan(10);
    expect(pictures.filter((k) => !keys.has(k))).toEqual([]);
  });

  // Every person but one painted into a place has a picture of their own (wiki-v2 look, defect 5). The wiki shows the
  // people the cases name and its own; a person who only speaks in a cutscene between acts is on no page: the county
  // clerk of Act 3's opening (story v3 7.3, a speaker only), whose bust the art run has not painted (`bust.clerk`).
  it("leave no person without a picture", () => {
    const cases = JSON.stringify(Object.values(c.cases));
    const onAPage = (id: string) => cases.includes(`"${id}"`) || wiki.people.some((p) => p.id === id);
    // The words table (2026-12-09) took the housekeeper's fight lines (cut, or Strand's), so she speaks only on lead cards
    // and in closes, which no wiki page reads yet (the wiki's, with W5 and W6). The shift boss speaks Section
    // Four's beat line again since Her Mark 4b (C3), so his case's page names him. The super, the motorman and the man on
    // the hose speak the same way: on a card or in a close, never in a fight.
    // Mayor Hale the person left the Ball's picture (Her Mark 4c, the split's ruling 5: his portrait in crepe stands there
    // as a thing); he stays defined for no case.
    expect(Object.keys(c.people).filter((id) => !onAPage(id))).toEqual(["housekeeper", "super", "motorman", "hale", "clerk", "man_on_the_hose"]);
    const none = Object.keys(c.people).filter((id) => onAPage(id) && noirArt.person(id) === null && !(id in noirArt.paintedIn));
    expect(none).toEqual([]);
  });

  // The hosted site's art folder is only there when the site runs, so its wiki was built all in drawings, and stayed so:
  // people and cards were line doodles where a painting existed. A drawing names the paintings that take its place.
  it("name their paintings when the art folder is not there at the build", async () => {
    await initAssets(noir.content, async () => null, async () => null);
    expect(paintOf(noirArt.card("haymaker" as never))).toMatch(/^ data-paint="\S+\.\w+"$/);
    const unnamed = Object.keys(c.cards).filter((id) => paintOf(noirArt.card(id as never)) === "");
    expect(unnamed).toEqual([]);
    // A person painted only at full length lends the portrait: the figure's name, and where the face is on it.
    expect(paintOf("bust/dunne")).toMatch(/ data-paint="\S+ \S+" data-head="[\d.]+ [\d.]+ [\d.]+"$/);
  });
});
