// The pictures drawn in code, for every catalog row with no painting. A page whose art folder has every person and place
// asks for them when a card first wants one (ui/Art.tsx); any other has them before its first screen (game.tsx).

import type { CardSymbol, Content } from "@yard/core";
import { emblemSvg } from "./draw/emblem.ts";
import { motifSvg } from "./draw/motif.ts";
import { dutySvg, panelSvg } from "./draw/plate.ts";
import { hubSvg } from "./draw/hub.ts";
import { stagePropSvg } from "./draw/stage-props.ts";
import { personBustSvg, personFigureSvg } from "../../assets/busts.ts";
import { figureSvg } from "../../assets/figures.ts";
import { actPlateSvg, casePlateSvg, districtPlateSvg } from "../../assets/plates.ts";
import { ALT_FIGURES, DRAWN_AS_ENEMY, FIGURES } from "../../assets/cast.ts";
import type { DistrictId } from "../../assets/settings.ts";
import type { Draws } from "./resolve.ts";
import { drawWith } from "./resolve.ts";

const svgOf: Draws = (row, act, content) => {
  let svg: string | null = null;
  switch (row.kind) {
    case "char":
      svg = figureSvg(row.contentId, row.role ?? "bruiser", row.pose ?? "idle", row.act ?? act);
      break;
    case "person": {
      const enemy = DRAWN_AS_ENEMY[row.contentId];
      const drawable = (FIGURES as readonly string[]).includes(row.contentId) || (ALT_FIGURES as readonly string[]).includes(row.contentId);
      // The stations' figures (catalog HUB_FIGURES) have no drawing: the bust stands in for them (hub/city.ts figureOf).
      svg = enemy !== undefined ? figureSvg(enemy, "minion", "idle", act) : drawable ? personFigureSvg(row.contentId as (typeof FIGURES)[number], row.facing, act) : null;
      break;
    }
    case "bust":
      svg = personBustSvg(row.contentId, act);
      break;
    case "bgCase":
      svg = casePlateSvg(row.contentId, row.act ?? act);
      break;
    case "bgDistrict":
      svg = districtPlateSvg(row.contentId as DistrictId, act);
      break;
    case "bgAct":
      svg = actPlateSvg(row.act ?? act);
      break;
    case "scene":
      svg = null;
      break;
    case "fx":
      svg = stagePropSvg(row.contentId);
      break;
    case "card": {
      const def = content?.cards[row.contentId as keyof Content["cards"]];
      const symbols: readonly CardSymbol[] = def === undefined || def.type === "junk" ? [] : def.symbols;
      svg = def === undefined ? null : motifSvg(def, symbols, act);
      break;
    }
    case "relic": {
      const def = content?.relics[row.contentId as keyof Content["relics"]];
      svg = def === undefined ? null : emblemSvg(def, act);
      break;
    }
    case "panel":
      svg = panelSvg(row.contentId);
      break;
    case "duty":
      svg = dutySvg(row.contentId);
      break;
    case "hub":
      svg = hubSvg(row.key);
      break;
  }
  return svg;
};

drawWith(svgOf);
