// What everybody is called who brings a lead or says something, by his portrait: his name where the game knows it, and
// otherwise what he is. It stands by his face on a lead card and on a case's last page, so nobody has to be guessed.

import type { Content, EnemyId, PersonId } from "@yard/core";

/** Those the game's own people and foes do not name. */
const called: Readonly<Record<string, string>> = {
  carmine: "Carmine, the barber",
  cobbler: "Feld, the cobbler",
  company_doctor: "The company doctor",
  daly: "Mrs. Daly, the cook",
  dominic: "Dominic, the sexton",
  fulton_kid: "A kid off Fulton Street",
  haller: "Fritz Haller",
  harbor_cop: "The harbor cop",
  irma_krantz: "Irma Krantz",
  kowalczyk: "Mrs. Kowalczyk",
  neighbor: "A neighbor",
  night_man: "The hotel night man",
  nightbird: "A nightbird",
  ostrow: "Emil Ostrow, photographer",
  pit_miner: "A miner",
  pour_man: "One of the three",
  road_kid: "The road kid",
  sal_boy: "Big Sal's boy",
  sandhog: "A miner",
  stevedore: "The stevedore",
  striker: "A striker",
  telegram_boy: "The telegram boy",
  truck_driver: "The driver",
  vendor: "The newsstand man",
  yard_man: "The yard man",
};

/** The name that goes with a portrait ("bust/cobbler"), or null for a picture that is nobody's. */
export function nameOf(content: Content, art: string): string | null {
  if (!art.startsWith("bust/")) return null;
  const id = art.slice("bust/".length);
  return called[id] ?? content.people[id as PersonId]?.name ?? content.enemies[id as EnemyId]?.name ?? null;
}
