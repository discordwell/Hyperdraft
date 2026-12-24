/** What gives something to one of your own is not ringed like what takes it away (the fourth critic, 23 December 2026: four counters of a Gearhulk, in the red of an exile). */
import { expect, it } from 'vitest';
import { gives } from './gift';

it.each([
  ['Verdurous Gearhulk', 'Trample\nWhen this creature enters, distribute four +1/+1 counters among any number of target creatures you control.'],
  ['Travel Preparations', 'Put a +1/+1 counter on each of up to two target creatures.\nFlashback {1}{W}'],
  ['Briarhorn', 'Flash\nWhen this creature enters, target creature gets +3/+3 until end of turn.\nEvoke {1}{G}'],
  ['Epic Confrontation', 'Target creature you control gets +1/+2 until end of turn. It fights target creature you don\'t control.'],
  ['Temur Battle Rage', 'Target creature gains double strike until end of turn.'],
  ['a way of Valorous Stance', '• Target creature gains indestructible until end of turn.'],
  ['Bonesplitter', 'Equipped creature gets +2/+0.\nEquip {1}'],
  ['Rancor', 'Enchant creature\nEnchanted creature gets +2/+0 and has trample.'],
])('%s gives', (_, text) => expect(gives(text)).toBe(true));

it.each([
  ['Journey to Nowhere', 'When this enchantment enters, exile target creature.\nWhen this enchantment leaves the battlefield, return the exiled card to the battlefield under its owner\'s control.'],
  ['Walking Ballista', 'This creature enters with X +1/+1 counters on it.\n{4}: Put a +1/+1 counter on this creature.\nRemove a +1/+1 counter from this creature: It deals 1 damage to any target.'],
  ['Sower of Temptation', 'Flying\nWhen this creature enters, gain control of target creature for as long as this creature remains on the battlefield.'],
  ['Lightning Helix', 'Lightning Helix deals 3 damage to any target and you gain 3 life.'],
  ['Claustrophobia', 'Enchant creature\nWhen this Aura enters, tap enchanted creature.\nEnchanted creature doesn\'t untap during its controller\'s untap step.'],
  ['Kor Skyfisher', 'Flying\nWhen this creature enters, return a permanent you control to its owner\'s hand.'],
  ['Mana Leak', 'Counter target spell unless its controller pays {3}.'],
])('%s does not', (_, text) => expect(gives(text)).toBe(false));
