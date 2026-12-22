// What the sound reads of Moult's own rules (mechanics/moult.ts).

import { viewOf as read } from "../../mechanics/moult.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import type { Json } from "../../../../packages/core/src/index.ts";

export { MOULT } from "../../mechanics/kinds.ts";
export const viewOf = (fight: { readonly mech?: Readonly<Record<string, Json>> | undefined } | null): MoultView | null => (fight === null ? null : read(fight));
