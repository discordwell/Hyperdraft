/**
 * The `?` sheet on the SCP deck builder teaches the game the engine runs. It used to
 * teach a retired SCP game: Secrecy, Breach 12, Ethics Debt, Personnel and a
 * Paperwork Queue, none of which the engine has.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { RulesSheet } from '../../components/lab/RulesSheet';

function openSheetOnGamePage() {
  render(
    <MemoryRouter initialEntries={['/deckbuilder/scp']}>
      <RulesSheet />
    </MemoryRouter>,
  );
  fireEvent.keyDown(document, { key: '?' });
  return screen.getByTestId('lab-rules-sheet');
}

describe('SCP rules sheet', () => {
  it('teaches the turn, anomalies, layers, runs and every way a game ends, with the engine numbers', () => {
    const sheet = openSheetOnGamePage();

    for (const heading of ['Goal', 'Your turn', 'Anomalies', 'Layers', 'Runs', 'Identities']) {
      expect(screen.getByText(heading, { selector: 'h2' })).toBeInTheDocument();
    }
    for (const sentence of [
      'You play the faction of the deck you pick; the bot plays the other.',
      'The Foundation moves first and wins at Containment 6, or when the Insurgency burns out.',
      "The Chaos Insurgency wins at Liberation 7, Total Breach 24, or collapse: the Foundation's Containment plus the Value of every anomaly left in its hand, deck and cells is below 6 while the Insurgency holds 2 or more cards.",
      'You start with 5 Funding.',
      'Each turn you get 4 actions, your assets pay out, and you draw 1. Unspent actions are lost.',
      'One action each: gain 2 Funding; draw a card; play a card for its Funding cost; advance your anomaly for 1 Funding; contain an anomaly whose heat has reached its threshold.',
      'At the end of your turn, you discard down to 5 cards (6 with Site-19 Command), and you pick them.',
      'Contained at its threshold, it scores its Value: Safe 3 → 1, Euclid 4 → 2, Keter 5 → 3.',
      'A sentry trashes a breaker, or deals 1 damage if there is none; Kill-on-Sight Order deals 2 damage.',
      'Liberation and Total Breach rise by its Value (Breach 5 for Worldspine Wurm and Keter Horror).',
      'A run on HQ trashes a random card from your hand, on Research your top 2 cards, and on Archives draws the Insurgency 1 card.',
      'Overseer Council: +1 damage while the Insurgency is exposed. Black Queen Cell: +1 Liberation per free. Sarkic Cult: +1 Breach per breach card.',
    ]) {
      expect(sheet).toHaveTextContent(sentence);
    }
  });

  it('names nothing from the retired game', () => {
    const sheet = openSheetOnGamePage();

    for (const phrase of ['Secrecy', 'Ethics Debt', 'Personnel', 'Paperwork', 'Site Floor', 'Banished', 'mandate']) {
      expect(sheet).not.toHaveTextContent(new RegExp(phrase, 'i'));
    }
  });
});
