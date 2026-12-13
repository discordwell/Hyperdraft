// The frame fixture's wiki data, crediting the planted bible's line (planted/credit.ts) on its credits page.
import type { PackWikiData } from "../../../../packages/wiki/src/pack.ts";
import { CREDITED } from "./credit.ts";

export const wikiData: PackWikiData = { differ: { lede: "", standard: [], different: [] }, terms: [], sectionTitles: {}, credits: CREDITED };
