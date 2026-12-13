/**
 * The `?` sheet on a Minecraft game page describes this game. It used to
 * describe another one: an End raid track, an Ender Dragon to beat and a
 * discard pile that reshuffles, none of which the engine has.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { RulesSheet } from '../../components/lab/RulesSheet';

function openSheetOnGamePage() {
  render(
    <MemoryRouter initialEntries={['/game/m1/mc']}>
      <RulesSheet />
    </MemoryRouter>,
  );
  fireEvent.keyDown(document, { key: '?' });
  return screen.getByTestId('lab-rules-sheet');
}

describe('Minecraft rules sheet', () => {
  it('covers the avatar, biomes, cells, Workers, Beds, oil counters and how a game ends', () => {
    const sheet = openSheetOnGamePage();

    for (const heading of ['Winning and losing', 'Avatar', 'Materials and biomes', 'Workers', 'Your 3×3', 'Beds', 'Oil counters']) {
      expect(screen.getByText(heading, { selector: 'h2' })).toBeInTheDocument();
    }
    expect(sheet).toHaveTextContent('A player loses when their avatar drops to 0 HP with no Bed, when they reach 5 oil counters, or when they must draw from an empty deck.');
    expect(sheet).toHaveTextContent('Forest (1 wood), Hills (1 stone) and Cave (1 stone, 1 iron)');
    expect(sheet).toHaveTextContent('The bottom row is the front.');
  });

  it('names nothing the engine does not have', () => {
    const sheet = openSheetOnGamePage();

    for (const phrase of ['End raid', 'Ender Dragon', 'graveyard', 'reshuffle', 'priority']) {
      expect(sheet).not.toHaveTextContent(new RegExp(phrase, 'i'));
    }
  });
});
