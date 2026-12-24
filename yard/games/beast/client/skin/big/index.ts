import type { Build } from '../kit.ts';
import { oldAI } from './scp_079.ts';
import { spider } from './spider.ts';
import { part } from './scp_3125.ts';

/**
 * The big, well-known SCPs as they are being made anew (2026-12-24), a file each, by the key behind `enemy/` and `beast_`
 * (`scp_096`, `a3_scp_682`). cast.ts reads this list last: a line here stands in the place of the figure's first builder,
 * which goes from its own file then.
 */
export const BIG: Readonly<Record<string, Build>> = { scp_3125: part, a3_spider: spider, a3_scp_079: oldAI };
