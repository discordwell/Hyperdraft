import type { Build } from '../kit.ts';
import { forgeAhead } from './forge-ahead.ts';
import { sculpture } from './scp_173.ts';
import { shapeAhead } from './ahead.ts';
import { layer } from './scp_3199.ts';
import { reptile } from './scp_682.ts';
import { hunter } from './scp_939.ts';
import { littleBear } from './bear.ts';
import { sewer } from './scp_1048.ts';
import { scp1471 } from './scp_1471.ts';
import { clockworks } from './scp_914.ts';
import { scp2006 } from './scp_2006.ts';
import { oldAI } from './scp_079.ts';
import { spider } from './spider.ts';
import { part } from './scp_3125.ts';
import { unlocked } from './gate_two.ts';
import { doorman } from './doorman.ts';
import { director } from './o5.ts';
import { actor } from './scp_035.ts';
import { starved } from './scp_096.ts';
import { oldMan } from './scp_106.ts';

// Those out of clay are shaped beside the page before anybody meets one.
shapeAhead();

forgeAhead();

/**
 * The big, well-known SCPs as they are being made anew (2026-12-24), a file each, by the key behind `enemy/` and `beast_`
 * (`scp_096`, `a3_scp_682`). cast.ts reads this list last: a line here stands in the place of the figure's first builder,
 * which goes from its own file then. Five of them stand in bodies out of the figure workshop (body/foes.ts): what is here
 * is how those stand and what they do.
 */
export const BIG: Readonly<Record<string, Build>> = { scp_173: sculpture, a2_scp_3199: layer, a3_scp_682: reptile, scp_939: hunter, bear: littleBear, scp_1048: sewer, a2_scp_1471: scp1471, villain: doorman, a3_gate_two: unlocked, director, a3_scp_035: actor, scp_096: starved, a2_scp_106: oldMan, a2_scp_914: clockworks, scp_2006: scp2006, scp_3125: part, a3_spider: spider, a3_scp_079: oldAI };
