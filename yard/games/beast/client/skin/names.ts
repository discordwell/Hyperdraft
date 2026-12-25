// The art keys of figures the page knows by name, apart from the cast that builds them (cast.ts), which comes behind the
// title (site.tsx).

/** The art key SCP-3125 stands as, on the 2D stage and in the cast. */
export const SMUDGE = "enemy/scp_3125";

/** The art key the Director stands as (client/art.tsx draws her in code; big/o5.ts has how she stands). */
export const DIRECTOR = "enemy/beast_director";

/** The Doorman at the front gate keeps the Porter's art key (big/doorman.ts). */
export const PORTER = "enemy/villain";

/** The door of SCP-3125's room (../room-door.ts; scp_3125.ts builds it), open; with the stance `closed`, shut. */
export const ROOM_DOOR_ART = "enemy/beast_a3_door";

/** SCP-2317 in the open cage (scp_2317.ts), and its hand as it hits, a figure of its own so that it is drawn over the bars. */
export const HUGE_ONE = "enemy/beast_a3_scp_2317", HUGE_HAND = `${HUGE_ONE}_hand`;

/** SCP-457 in the Doorman's furnace (scp_457.ts), arch and door with him. */
export const BURNING = "enemy/beast_a3_scp_457";

/** The side door one more waits behind on Hard (../side-door.ts; side_door.ts builds it). */
export const SIDE_DOOR = "enemy/beast_side_door";

/** The box on the floor while those who came for FREE PIZZA! stand at it (mechanics/cage/let-in.ts; pizza_box.ts builds it). */
export const PIZZA_BOX = "enemy/beast_pizza_box";

/** The first cast's figures by the short names Act 1 has for them. */
export const FIRST_NAMES: Readonly<Record<string, string>> = {
  moth: "hall_moth", hands: "drain_hands", rats: "rat_swarm", chair: "office_chair",
  monitor: "hall_monitor", guard: "office_guard", eyes: "thousand_eyes", counting: "boss_1", player: "hero",
};
