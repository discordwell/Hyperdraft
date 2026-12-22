/**
 * The Yu-Gi-Oh! card panel stays inside the window and Escape closes a pinned one (play note
 * break 10). happy-dom lays nothing out, so the bound is read from the panel's classes; the
 * measured check is the browser's.
 */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { CardData } from '../../types';
import { useCardPreviewStore } from '../../hooks/useCardPreview';
import YGOCardDetailPanel from './YGOCardDetailPanel';

const DARK_MAGICIAN = {
  id: 'f-dm', name: 'Dark Magician', mana_cost: null, types: ['YGO_MONSTER'], subtypes: [], power: null,
  toughness: null, text: 'The ultimate wizard in terms of attack and defense.', tapped: false, counters: {},
  damage: 0, controller: 'p-me', owner: 'p-me', level: 7, atk: 2500, def_val: 2100, attribute: 'DARK',
  ygo_monster_type: 'Normal', image_url: 'https://example.invalid/dm.jpg',
} as CardData;

afterEach(() => {
  cleanup();
  useCardPreviewStore.getState().clearAll();
});

describe('YGOCardDetailPanel', () => {
  it('closes a pinned panel on Escape', () => {
    render(<YGOCardDetailPanel />);
    act(() => useCardPreviewStore.getState().pin(DARK_MAGICIAN));
    expect(screen.getByText('Dark Magician')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useCardPreviewStore.getState().pinnedCard).toBeNull();
  });

  it('caps its height to the window above the hand and lets a hovered panel pass clicks', () => {
    render(<YGOCardDetailPanel />);
    act(() => useCardPreviewStore.getState().setHover(DARK_MAGICIAN));
    const panel = screen.getByTestId('ygo-card-panel');
    expect(panel.className).toMatch(/max-h-\[calc\(100vh-[\d.]+rem\)\]/);
    expect(panel.className).not.toMatch(/top-1\/2/);
    expect(panel.className).toMatch(/pointer-events-none/);
    expect(screen.getByText(/ultimate wizard/).parentElement?.className).toMatch(/overflow-y-auto/);
  });
});
