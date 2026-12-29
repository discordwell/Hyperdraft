// The rooms that are not an act's hall, by the name in their backdrop's key (../../art.tsx `ROOMS`).
import type { RoomName } from "../brush.ts";
import type { Room } from "../room.ts";
import { bench } from "./bench.ts";
import { boiler_room } from "./boiler.ts";
import { brass_lift } from "./brass_lift.ts";
import { burned } from "./burned.ts";
import { canteen } from "./canteen.ts";
import { chamber } from "./chamber.ts";
import { cloakroom, coat_rack } from "./cloakroom.ts";
import { clockworks } from "./clockworks.ts";
import { control } from "./control.ts";
import { copier } from "./copier.ts";
import { corner, corner_balloons } from "./corner.ts";
import { crates } from "./crates.ts";
import { cube } from "./cube.ts";
import { cupboard } from "./cupboard.ts";
import { curtain } from "./curtain.ts";
import { dock } from "./dock.ts";
import { drains } from "./drains.ts";
import { filing } from "./filing.ts";
import { fire_door } from "./fire_door.ts";
import { flagpole } from "./flagpole.ts";
import { floodlights } from "./floodlights.ts";
import { garage } from "./garage.ts";
import { gatehouse } from "./gatehouse.ts";
import { wish_cell } from "./wish_cell.ts";
import { goods_lift } from "./goods_lift.ts";
import { gym } from "./gym.ts";
import { isolation } from "./isolation.ts";
import { kennels } from "./kennels.ts";
import { helipad } from "./helipad.ts";
import { kitchen, party } from "./kitchen.ts";
import { lab, lab_last } from "./lab.ts";
import { lamp_post } from "./lamp_post.ts";
import { last_van } from "./last_van.ts";
import { last_wall } from "./last_wall.ts";
import { laundry } from "./laundry.ts";
import { lengthwise } from "./lengthwise.ts";
import { levers } from "./levers.ts";
import { light_well } from "./light_well.ts";
import { lockers } from "./lockers.ts";
import { long_legs } from "./long_legs.ts";
import { meeting } from "./meeting.ts";
import { mirror } from "./mirror.ts";
import { next_door } from "./next_door.ts";
import { night_shift } from "./night_shift.ts";
import { nine } from "./nine.ts";
import { no_department } from "./no_department.ts";
import { old_wing } from "./old_wing.ts";
import { neighbours, own_cell } from "./own_cell.ts";
import { good_time, padded } from "./padded.ts";
import { paper_cell } from "./paper_cell.ts";
import { post_room } from "./post_room.ts";
import { photographed } from "./photographed.ts";
import { quiet } from "./quiet.ts";
import { radio_room } from "./radio.ts";
import { ramp } from "./ramp.ts";
import { rammed_door } from "./rammed_door.ts";
import { name_plate } from "./name_plate.ts";
import { rot } from "./rot.ts";
import { scanner } from "./scanner.ts";
import { service_lift } from "./service_lift.ts";
import { shadow_board } from "./shadow_board.ts";
import { showers } from "./showers.ts";
import { spare_room } from "./spare_room.ts";
import { speakers } from "./speakers.ts";
import { stair } from "./stair.ts";
import { storm_drains } from "./storm_drains.ts";
import { swing_doors } from "./swing_doors.ts";
import { tailor } from "./tailor.ts";
import { tank_yard } from "./tank.ts";
import { typing } from "./typing.ts";
import { ward } from "./ward.ts";
import { watchtower } from "./watchtower.ts";
import { white_room } from "./white_room.ts";

export const ROOMS: Readonly<Record<RoomName, Room>> = {
  laundry, boiler: boiler_room, padded, showers, isolation, fire_door, crates, cupboard, gym, lockers, nine,
  stair, drains, swing_doors,
  light_well, own_cell, neighbours, next_door,
  corner, corner_balloons, lengthwise, cloakroom, coat_rack, good_time,
  cube, bench, ramp, rammed_door,
  quiet, control, ward, radio: radio_room, levers, tank: tank_yard,
  filing, canteen, goods_lift, post_room, clockworks, rot,
  kitchen, party, service_lift, paper_cell, wish_cell, mirror,
  lamp_post, long_legs, last_van, flagpole, watchtower, gatehouse,
  brass_lift, garage, curtain, shadow_board, name_plate,
  copier, night_shift, spare_room,
  no_department, scanner,
  last_wall,
  old_wing,
  meeting, lab, lab_last, typing, speakers, tailor, burned, white_room,
  floodlights, kennels, storm_drains, dock, helipad,
  chamber,
  front_desk: photographed("front_desk"),
  visitors_book: photographed("visitors_book"),
  hot_desk: photographed("hot_desk"),
  exit_interview: photographed("exit_interview"),
  crafts: photographed("crafts"),
  visitor_parking: photographed("visitor_parking"),
  way_out: photographed("way_out"),
  queue_hall: photographed("queue_hall"),
  dog_avenue: photographed("dog_avenue"),
  darkroom: photographed("darkroom"),
  jumble_tent: photographed("jumble_tent"),
  underpass: photographed("underpass"),
};
