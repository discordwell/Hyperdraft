/**
 * SCPGameView with the real useSCPGame hook: controls from the server's offers, placement, Activate,
 * the rez and discard prompts, the newest state, the socket's refusal, hover and right-click, the log,
 * the ending, the read-only board, the no-match screens and `?` on /scp.
 *
 * The socket is mocked as connected and silent, so the board renders from the store's `scp` payload;
 * the match API is mocked so actions, the route bootstrap and Rematch can answer or refuse.
 */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../types';

vi.mock('../hooks/useSocket', () => ({ useSocket: () => ({ isConnected: true }) }));

const api = vi.hoisted(() => ({
  getState: vi.fn(),
  submitAction: vi.fn(),
  create: vi.fn(),
  start: vi.fn(),
}));

vi.mock('../services/api', () => ({ matchAPI: api }));

import { SCPGameView } from './SCPGameView';
import { SCPBoard } from '../components/game/SCPBoard';
import { RulesSheet } from '../components/lab/RulesSheet';
import { useGameStore } from '../stores/gameStore';

type Raw = Record<string, unknown>;

const TARGETS = { containment: 6, liberation: 7, breach: 24 };
const DIRECTOR_TEXT = '1 action, 1 Funding: draw a card.';

function offer(id: string, label: string, request: Raw, disabledReason: string | null = null): Raw {
  return { id, kind: id.split(':')[0], label, disabled_reason: disabledReason, request };
}

const plays = (card: string, short: string, places: string[]) =>
  places.map((place) => {
    const [kind, name] = place.split('/');
    const where = kind === 'new' ? 'new cell' : kind === 'cell' ? `cell ${name}` : name === 'hq' ? 'HQ' : name[0].toUpperCase() + name.slice(1);
    return offer(`play:${card}:${place}`, `${short} to ${where}`,
      { action_type: 'SCP_PLAY', card_id: card, scp_target: place.split('/') });
  });

/** The offers of alice's turn: Gain, Draw, each play with its places, Advance and Contain, Activate, End turn. */
function turnOffers(over: { directorReason?: string | null; gainReason?: string | null } = {}): Raw[] {
  return [
    offer('gain', 'Gain 2 Funding', { action_type: 'SCP_GAIN' }, over.gainReason ?? null),
    offer('draw', 'Draw a card', { action_type: 'SCP_DRAW' }),
    ...plays('h1', 'Blast Door', ['new', 'cell/1', 'cell/2', 'central/hq', 'central/research', 'central/archives']),
    ...plays('h2', 'SCP-169', ['new', 'cell/2']),
    offer('play:h3', 'Play Emergency Lockdown', { action_type: 'SCP_PLAY', card_id: 'h3' }),
    offer('advance:a1', 'Advance cell 1', { action_type: 'SCP_ADVANCE', anomaly_id: 'a1' }),
    offer('contain:a1', 'Contain cell 1', { action_type: 'SCP_CONTAIN', anomaly_id: 'a1' }),
    offer('activate:s1', 'Activate Site Director', { action_type: 'SCP_ACTIVATE', card_id: 's1' }, over.directorReason ?? null),
    offer('end_turn', 'End turn', { action_type: 'SCP_END_TURN' }),
  ];
}

function seat(faction: 'foundation' | 'insurgency', extra: Raw = {}): Raw {
  return {
    faction, credits: 5, ap: 4, containment_points: 0, liberation_points: 0, total_breach: 0, exposed: 0,
    cells: [], centrals: { hq: [], research: [], archives: [] }, rig: [], assets: [],
    hand: null, hand_count: 5, hand_limit: 5, deck_count: 30, discard_count: 0, identity: null, contained: [], ...extra,
  };
}

const door = { id: 'l1', name: 'Blast Door', rezzed: false, hidden: false, ltype: 'barrier', strength: 4, rez: 4, text: 'End the run.' };

/** The server's `scp` payload for the human Foundation (alice) against the bot. */
function scp(over: { me?: Raw; top?: Raw } = {}): Raw {
  return {
    foundation_id: 'alice', insurgency_id: 'bot', viewer_faction: 'foundation', active_player: 'alice',
    your_turn: true, game_over: false, winner: null, win_reason: null,
    targets: TARGETS, foundation_reachable: 20, run: null, legal: turnOffers(),
    me: seat('foundation', {
      identity: 'Site-19 Command',
      hand_limit: 6,
      hand: [
        { id: 'h1', name: 'Blast Door', hidden: false, kind: 'SCP_LAYER', text: 'End the run.', cost: 0, ltype: 'barrier', strength: 4, rez: 4 },
        { id: 'h2', name: 'SCP-169 Containment Leviathan', hidden: false, kind: 'SCP_ANOMALY', text: 'Keter 5/3.', cost: 2, threshold: 5, value: 3, trap: false },
        { id: 'h3', name: 'Emergency Lockdown', hidden: false, kind: 'SCP_OPERATION', text: 'Gain 3 Funding.', cost: 1 },
      ],
      hand_count: 3,
      cells: [
        { id: 1, anomaly: { id: 'a1', advancement: 4, name: 'SCP-0863 Anomalous Specimen', hidden: false, threshold: 4, value: 2, trap: false, text: 'Euclid 4/2.' }, layers: [door] },
        { id: 2, anomaly: null, layers: [{ ...door, id: 'l2' }] },
      ],
      assets: [{ id: 's1', name: 'Site Director', hidden: false, kind: 'SCP_ASSET', text: DIRECTOR_TEXT, cost: 2 }],
      ...over.me,
    }),
    opponent: seat('insurgency', { identity: 'Black Queen Cell' }),
    ...over.top,
  };
}

function gameState(payload: Raw | null, gameMode = 'scp', extra: Raw = {}): GameState {
  return {
    match_id: 'm1', game_mode: gameMode, scp: payload,
    players: { alice: { id: 'alice', name: 'Alice' }, bot: { id: 'bot', name: 'AI Opponent' } },
    ...extra,
  } as unknown as GameState;
}

function Where() {
  const location = useLocation();
  return <div data-testid="where">{location.pathname}</div>;
}

function renderAt(path: string) {
  const page = <><SCPGameView /><RulesSheet /><Where /></>;
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/game/:matchId/scp" element={page} />
        <Route path="/scp" element={page} />
        <Route path="/draft" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );
}

// happy-dom's `window.localStorage` has no methods, and the store saves the
// connection there, so each test gets an in-memory Storage.
function installLocalStorage() {
  const items = new Map<string, string>();
  const storage: Storage = {
    get length() { return items.size; },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (i) => Array.from(items.keys())[i] ?? null,
    removeItem: (key) => { items.delete(key); },
    setItem: (key, value) => { items.set(key, String(value)); },
  };
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true, writable: true });
}

function liveMatch(payload: Raw, extra: Raw = {}) {
  useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: gameState(payload, 'scp', extra) });
}

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const sent = () => api.submitAction.mock.calls.map(([, request]) => request);

beforeEach(() => {
  installLocalStorage();
  useGameStore.setState({ matchId: null, playerId: null, gameState: null });
  useGameStore.getState().setError(null);
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('SCPGameView refusals and moves in flight', () => {
  it('shows the server reason after a refused Draw, until the next accepted move', async () => {
    liveMatch(scp());
    api.submitAction
      .mockResolvedValueOnce({ success: false, message: 'Not your turn to act' })
      .mockResolvedValueOnce({
        success: true, message: 'Action accepted', new_state: gameState(scp({ me: { credits: 7, ap: 3 } })),
      });
    renderAt('/game/m1/scp');
    expect(screen.queryByRole('alert')).toBeNull();

    fireEvent.click(button('Draw'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Not your turn to act');

    fireEvent.click(button('Gain'));
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(api.submitAction).toHaveBeenCalledTimes(2);
    expect(sent()).toEqual([
      { action_type: 'SCP_DRAW', player_id: 'alice' }, { action_type: 'SCP_GAIN', player_id: 'alice' }]);
  });

  it('sends one request for clicks made before the first response', async () => {
    liveMatch(scp());
    let answer: (value: unknown) => void = () => {};
    api.submitAction.mockReturnValue(new Promise((resolve) => { answer = resolve; }));
    renderAt('/game/m1/scp');

    fireEvent.click(button('Gain'));
    fireEvent.click(button('Gain'));
    fireEvent.click(button('End turn'));
    expect(api.submitAction).toHaveBeenCalledTimes(1);

    answer({ success: true, message: 'Action accepted', new_state: gameState(scp()) });
    await waitFor(() => expect(button('Gain')).toBeEnabled());
  });

  it('shows a disabled offer with the server reason on hover, and draws no control it does not offer', () => {
    liveMatch(scp({ top: { legal: turnOffers({ gainReason: 'No actions left' }).filter((o) => o.id !== 'draw') } }));
    renderAt('/game/m1/scp');
    expect(button('Gain')).toBeDisabled();
    fireEvent.mouseEnter(button('Gain').parentElement!);
    expect(screen.getByRole('tooltip')).toHaveTextContent('No actions left');
    expect(screen.queryByRole('button', { name: 'Draw' })).toBeNull();
  });
});

describe('SCPGameView placement', () => {
  const placeButtons = () => screen.queryAllByRole('button', { name: / to (new cell|cell \d|HQ|Research|Archives)$/ });

  it('lights a new cell and the empty walled cell for an anomaly, and nothing else', () => {
    liveMatch(scp());
    renderAt('/game/m1/scp');
    expect(placeButtons()).toEqual([]);

    fireEvent.click(button('SCP-169 Containment Leviathan'));
    expect(placeButtons().map((b) => b.getAttribute('aria-label'))).toEqual(['SCP-169 to cell 2', 'SCP-169 to new cell']);
    expect(within(screen.getByRole('region', { name: 'Cell 2' })).getByRole('button', { name: 'SCP-169 to cell 2' })).toBeEnabled();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(placeButtons()).toEqual([]);
  });

  it('lights every cell and the three centrals for a layer, and HQ sends its offer', async () => {
    liveMatch(scp());
    api.submitAction.mockResolvedValue({ success: true, message: 'Action accepted', new_state: gameState(scp()) });
    renderAt('/game/m1/scp');

    fireEvent.click(button('Blast Door'));
    expect(placeButtons()).toHaveLength(6);
    fireEvent.click(within(screen.getByRole('region', { name: 'HQ' })).getByRole('button', { name: 'Blast Door to HQ' }));
    expect(sent()).toEqual([{ action_type: 'SCP_PLAY', card_id: 'h1', scp_target: ['central', 'hq'], player_id: 'alice' }]);
    await waitFor(() => expect(placeButtons()).toEqual([]));
  });

  it('plays an operation from the Play control, and a second click on the card clears it', () => {
    liveMatch(scp());
    api.submitAction.mockResolvedValue({ success: true, message: 'Action accepted', new_state: gameState(scp()) });
    renderAt('/game/m1/scp');
    fireEvent.click(button('Emergency Lockdown'));
    expect(placeButtons()).toEqual([]);
    fireEvent.click(button('Play Emergency Lockdown'));
    expect(sent()).toEqual([{ action_type: 'SCP_PLAY', card_id: 'h3', player_id: 'alice' }]);

    fireEvent.click(button('Emergency Lockdown'));
    fireEvent.click(button('Emergency Lockdown'));
    expect(screen.queryByRole('button', { name: 'Play Emergency Lockdown' })).toBeNull();
  });

  it('says why on hover when a card is offered only disabled', () => {
    const legal = turnOffers().map((o) => (String(o.id).startsWith('play:h2') ? { ...o, disabled_reason: 'Not enough Funding' } : o));
    liveMatch(scp({ top: { legal } }));
    renderAt('/game/m1/scp');
    const leviathan = button('SCP-169 Containment Leviathan');
    expect(leviathan).toBeDisabled();
    fireEvent.mouseEnter(leviathan.parentElement!);
    // One tooltip: the reason, then the card's rules text (FE-5).
    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
    expect(screen.getByRole('tooltip').firstElementChild).toHaveTextContent(/^Not enough Funding$/);
  });
});

describe('SCPGameView Activate', () => {
  it("sends Site Director's offer", () => {
    liveMatch(scp());
    api.submitAction.mockResolvedValue({ success: true, message: 'Action accepted', new_state: gameState(scp()) });
    renderAt('/game/m1/scp');
    fireEvent.click(button('Activate Site Director'));
    expect(sent()).toEqual([{ action_type: 'SCP_ACTIVATE', card_id: 's1', player_id: 'alice' }]);
  });

  it('shows the server reason on hover when the offer is disabled', () => {
    liveMatch(scp({ top: { legal: turnOffers({ directorReason: 'Not enough Funding' }) } }));
    renderAt('/game/m1/scp');
    const activate = button('Activate Site Director');
    expect(activate).toBeDisabled();
    fireEvent.mouseEnter(activate.parentElement!);
    // One tooltip: the reason, then the card's rules text (FE-5).
    expect(screen.getAllByRole('tooltip')).toHaveLength(1);
    expect(screen.getByRole('tooltip').firstElementChild).toHaveTextContent(/^Not enough Funding$/);
  });
});

describe('SCPGameView prompts', () => {
  const rezLegal = [
    offer('rez:l1', 'Rez Blast Door for 4', { action_type: 'SCP_ACTIVATE', ability_id: 'rez:l1' }),
    offer('decline:l1', 'Leave Blast Door unrezzed', { action_type: 'SCP_ACTIVATE', ability_id: 'decline:l1' }),
  ];

  it("asks the rez during the bot's run, lights the layer and its cell, and Rez sends the offer", () => {
    liveMatch(scp({ top: {
      your_turn: false, active_player: 'bot', legal: rezLegal, run: { target: ['cell', '1'], layer: 'l1', pending: 'rez' },
    } }));
    api.submitAction.mockResolvedValue({ success: true, message: 'Action accepted', new_state: gameState(scp()) });
    renderAt('/game/m1/scp');

    expect(screen.getByRole('status')).toHaveTextContent('Rez Blast Door?');
    expect(document.querySelector('[data-card="l1"]')).toHaveAttribute('data-lit');
    expect(document.querySelector('[data-card="l2"]')).not.toHaveAttribute('data-lit');
    expect(screen.getByRole('region', { name: 'Cell 1' })).toHaveAttribute('data-lit');
    expect(button('Leave Blast Door unrezzed')).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'End turn' })).toBeNull();

    fireEvent.click(button('Rez Blast Door for 4'));
    expect(sent()).toEqual([{ action_type: 'SCP_ACTIVATE', ability_id: 'rez:l1', player_id: 'alice' }]);
  });

  it('asks each discard by a click on a hand card, with the limit in the banner', () => {
    const legal = ['h1', 'h2', 'h3'].map((id, k) => offer(`discard:${id}`,
      `Discard ${['Blast Door', 'SCP-169 Containment Leviathan', 'Emergency Lockdown'][k]}`,
      { action_type: 'SCP_ACTIVATE', ability_id: `discard:${id}` }));
    liveMatch(scp({ top: { legal } }));
    api.submitAction.mockResolvedValue({ success: true, message: 'Action accepted', new_state: gameState(scp()) });
    renderAt('/game/m1/scp');

    expect(screen.getByRole('status')).toHaveTextContent('Discard down to 6');
    fireEvent.click(button('Discard SCP-169 Containment Leviathan'));
    expect(sent()).toEqual([{ action_type: 'SCP_ACTIVATE', ability_id: 'discard:h2', player_id: 'alice' }]);
  });
});

// Two states the server sent an Insurgency person (SCP-8 step 2), from a seeded match made through /create with
// Black Queen Cell against Site-19 Containment: its main decision, and the break stop of its run on cell 2.
const SERVED = {"person":"1c772123","bot":"c263f07d","door":"76a08f5d","cell":2,"main":{"foundation_id":"c263f07d","insurgency_id":"1c772123","legal":[{"id":"gain","kind":"gain","label":"Gain 2 Cells","disabled_reason":null,"request":{"action_type":"SCP_GAIN"}},{"id":"draw","kind":"draw","label":"Draw a card","disabled_reason":null,"request":{"action_type":"SCP_DRAW"}},{"id":"play:eb4e9593","kind":"play","label":"Play Black Market","disabled_reason":null,"request":{"action_type":"SCP_PLAY","card_id":"eb4e9593"}},{"id":"play:b9fc65d0","kind":"play","label":"Play Data Heist","disabled_reason":null,"request":{"action_type":"SCP_PLAY","card_id":"b9fc65d0"}},{"id":"play:f6783e26","kind":"play","label":"Play Black Budget","disabled_reason":null,"request":{"action_type":"SCP_PLAY","card_id":"f6783e26"}},{"id":"play:ac7b861a","kind":"play","label":"Play Ghost","disabled_reason":null,"request":{"action_type":"SCP_PLAY","card_id":"ac7b861a"}},{"id":"play:ce798c30","kind":"play","label":"Play Leak to the Press","disabled_reason":null,"request":{"action_type":"SCP_PLAY","card_id":"ce798c30"}},{"id":"play:e73074e2","kind":"play","label":"Play Extraction","disabled_reason":null,"request":{"action_type":"SCP_PLAY","card_id":"e73074e2"}},{"id":"play:314e8982","kind":"play","label":"Play Field Infiltrator","disabled_reason":null,"request":{"action_type":"SCP_PLAY","card_id":"314e8982"}},{"id":"infiltrate:cell/1","kind":"infiltrate","label":"Run cell 1","disabled_reason":null,"request":{"action_type":"SCP_INFILTRATE","scp_target":["cell","1"]}},{"id":"infiltrate:cell/2","kind":"infiltrate","label":"Run cell 2","disabled_reason":null,"request":{"action_type":"SCP_INFILTRATE","scp_target":["cell","2"]}},{"id":"infiltrate:central/hq","kind":"infiltrate","label":"Run HQ","disabled_reason":null,"request":{"action_type":"SCP_INFILTRATE","scp_target":["central","hq"]}},{"id":"infiltrate:central/research","kind":"infiltrate","label":"Run Research","disabled_reason":null,"request":{"action_type":"SCP_INFILTRATE","scp_target":["central","research"]}},{"id":"infiltrate:central/archives","kind":"infiltrate","label":"Run Archives","disabled_reason":null,"request":{"action_type":"SCP_INFILTRATE","scp_target":["central","archives"]}},{"id":"end_turn","kind":"end_turn","label":"End turn","disabled_reason":null,"request":{"action_type":"SCP_END_TURN"}}],"run":null,"viewer_faction":"insurgency","active_player":"1c772123","your_turn":true,"game_over":false,"winner":null,"win_reason":null,"targets":{"containment":6,"liberation":7,"breach":24},"foundation_reachable":null,"me":{"faction":"insurgency","credits":7,"ap":4,"containment_points":0,"liberation_points":0,"total_breach":0,"exposed":0,"cells":[],"centrals":{"hq":[],"research":[],"archives":[]},"hand_limit":5,"contained":[],"hand":[{"id":"eb4e9593","name":"Black Market","hidden":false,"kind":"SCP_EVENT","text":"Gain 2 Cells.","cost":0},{"id":"b9fc65d0","name":"Data Heist","hidden":false,"kind":"SCP_EVENT","text":"Trash the top 2 of the Foundation's deck, then draw a card.","cost":1},{"id":"f6783e26","name":"Black Budget","hidden":false,"kind":"SCP_TOOL","text":"1 action: gain 3 Cells.","cost":1},{"id":"ac7b861a","name":"Ghost","hidden":false,"kind":"SCP_OPERATIVE","text":"Breaks Sensors. Power 1; +1 power per 1 Cell.","cost":1,"breaks":"sensor","power":1,"boost":1},{"id":"ce798c30","name":"Leak to the Press","hidden":false,"kind":"SCP_EVENT","text":"Total Breach +2.","cost":1},{"id":"e73074e2","name":"Extraction","hidden":false,"kind":"SCP_EVENT","text":"Draw 2 cards.","cost":1},{"id":"314e8982","name":"Field Infiltrator","hidden":false,"kind":"SCP_OPERATIVE","text":"Breaks Barriers. Power 2; +1 power per 1 Cell.","cost":1,"breaks":"barrier","power":2,"boost":1}],"hand_count":7,"deck_count":34,"discard_count":0,"rig":[],"assets":[],"identity":"Black Queen Cell"},"opponent":{"faction":"foundation","credits":13,"ap":0,"containment_points":0,"liberation_points":0,"total_breach":0,"exposed":0,"cells":[{"id":1,"anomaly":{"id":"e7c2f59b","advancement":1,"name":"[FACE-DOWN]","hidden":true},"layers":[{"id":"36d48185","name":"[FACE-DOWN]","rezzed":false,"hidden":true}]},{"id":2,"anomaly":{"id":"ed63fb53","advancement":0,"name":"[FACE-DOWN]","hidden":true},"layers":[{"id":"76a08f5d","name":"Blast Door","rezzed":true,"hidden":false,"ltype":"barrier","strength":4,"rez":4,"text":"Barrier 4/4. End the infiltration."}]}],"centrals":{"hq":[],"research":[],"archives":[]},"hand_limit":6,"contained":[],"hand":null,"hand_count":3,"deck_count":34,"discard_count":0,"rig":[],"assets":[{"id":"c62996db","name":"[REDACTED]","kind":null,"hidden":true}],"identity":"Site-19 Command"}},"break":{"foundation_id":"c263f07d","insurgency_id":"1c772123","legal":[{"id":"break:76a08f5d","kind":"break","label":"Break Blast Door: 2 Cells","disabled_reason":null,"request":{"action_type":"SCP_ACTIVATE","ability_id":"break:76a08f5d"}},{"id":"decline:76a08f5d","kind":"decline","label":"Let Blast Door fire","disabled_reason":null,"request":{"action_type":"SCP_ACTIVATE","ability_id":"decline:76a08f5d"}}],"run":{"target":["cell","2"],"layer":"76a08f5d","pending":"break"},"viewer_faction":"insurgency","active_player":"1c772123","your_turn":true,"game_over":false,"winner":null,"win_reason":null,"targets":{"containment":6,"liberation":7,"breach":24},"foundation_reachable":null,"me":{"faction":"insurgency","credits":6,"ap":2,"containment_points":0,"liberation_points":0,"total_breach":0,"exposed":0,"cells":[],"centrals":{"hq":[],"research":[],"archives":[]},"hand_limit":5,"contained":[],"hand":[{"id":"eb4e9593","name":"Black Market","hidden":false,"kind":"SCP_EVENT","text":"Gain 2 Cells.","cost":0},{"id":"b9fc65d0","name":"Data Heist","hidden":false,"kind":"SCP_EVENT","text":"Trash the top 2 of the Foundation's deck, then draw a card.","cost":1},{"id":"f6783e26","name":"Black Budget","hidden":false,"kind":"SCP_TOOL","text":"1 action: gain 3 Cells.","cost":1},{"id":"ac7b861a","name":"Ghost","hidden":false,"kind":"SCP_OPERATIVE","text":"Breaks Sensors. Power 1; +1 power per 1 Cell.","cost":1,"breaks":"sensor","power":1,"boost":1},{"id":"ce798c30","name":"Leak to the Press","hidden":false,"kind":"SCP_EVENT","text":"Total Breach +2.","cost":1},{"id":"e73074e2","name":"Extraction","hidden":false,"kind":"SCP_EVENT","text":"Draw 2 cards.","cost":1}],"hand_count":6,"deck_count":34,"discard_count":0,"rig":[{"id":"314e8982","name":"Field Infiltrator","hidden":false,"kind":"SCP_OPERATIVE","text":"Breaks Barriers. Power 2; +1 power per 1 Cell.","cost":1,"breaks":"barrier","power":2,"boost":1}],"assets":[],"identity":"Black Queen Cell"},"opponent":{"faction":"foundation","credits":13,"ap":0,"containment_points":0,"liberation_points":0,"total_breach":0,"exposed":0,"cells":[{"id":1,"anomaly":{"id":"e7c2f59b","advancement":1,"name":"[FACE-DOWN]","hidden":true},"layers":[{"id":"36d48185","name":"[FACE-DOWN]","rezzed":false,"hidden":true}]},{"id":2,"anomaly":{"id":"ed63fb53","advancement":0,"name":"[FACE-DOWN]","hidden":true},"layers":[{"id":"76a08f5d","name":"Blast Door","rezzed":true,"hidden":false,"ltype":"barrier","strength":4,"rez":4,"text":"Barrier 4/4. End the infiltration."}]}],"centrals":{"hq":[],"research":[],"archives":[]},"hand_limit":6,"contained":[],"hand":null,"hand_count":3,"deck_count":34,"discard_count":0,"rig":[],"assets":[{"id":"c62996db","name":"[REDACTED]","kind":null,"hidden":true}],"identity":"Site-19 Command"}}};

function servedMatch(payload: Raw) {
  useGameStore.setState({
    matchId: 'm1', playerId: SERVED.person,
    gameState: {
      match_id: 'm1', game_mode: 'scp', scp: payload,
      players: { [SERVED.person]: { id: SERVED.person, name: 'Person' }, [SERVED.bot]: { id: SERVED.bot, name: 'AI Opponent' } },
    } as unknown as GameState,
  });
}

describe('SCPGameView for an Insurgency person, on states the server sent', () => {
  it("runs the Foundation's cells and centrals and plays a breaker from hand, on its own turn", async () => {
    servedMatch(SERVED.main);
    api.submitAction.mockImplementation(async () => ({
      success: true, message: 'Action accepted', new_state: useGameStore.getState().gameState,
    }));
    renderAt('/game/m1/scp');
    expect(screen.getByRole('status')).toHaveTextContent('Your turn');
    for (const cell of SERVED.main.opponent.cells) {
      expect(within(screen.getByRole('region', { name: `Cell ${cell.id}` })).getByRole('button', { name: 'Run' })).toBeEnabled();
    }
    expect(SERVED.main.legal.filter((o) => o.kind === 'infiltrate').map((o) => o.id)).toEqual([
      ...SERVED.main.opponent.cells.map((c) => `infiltrate:cell/${c.id}`),
      'infiltrate:central/hq', 'infiltrate:central/research', 'infiltrate:central/archives']);
    fireEvent.click(within(screen.getByRole('region', { name: `Cell ${SERVED.cell}` })).getByRole('button', { name: 'Run' }));
    await waitFor(() => expect(button('Gain')).toBeEnabled());
    const breaker = SERVED.main.me.hand.find((c) => c.name === 'Field Infiltrator')!;
    fireEvent.click(button('Field Infiltrator'));
    fireEvent.click(button('Play Field Infiltrator'));
    await waitFor(() => expect(api.submitAction).toHaveBeenCalledTimes(2));
    expect(sent()).toEqual([
      { action_type: 'SCP_INFILTRATE', scp_target: ['cell', String(SERVED.cell)], player_id: SERVED.person },
      { action_type: 'SCP_PLAY', card_id: breaker.id, player_id: SERVED.person },
    ]);
  });

  it('asks the break at a rezzed layer of its run, lights the layer, and each button sends its offer', async () => {
    servedMatch(SERVED.break);
    api.submitAction.mockImplementation(async () => ({
      success: true, message: 'Action accepted', new_state: useGameStore.getState().gameState,
    }));
    renderAt('/game/m1/scp');
    expect(screen.getByRole('status')).toHaveTextContent('Break Blast Door?');
    expect(document.querySelector(`[data-card="${SERVED.door}"]`)).toHaveAttribute('data-lit');
    expect(screen.getByRole('region', { name: `Cell ${SERVED.cell}` })).toHaveAttribute('data-lit');
    expect(screen.queryByRole('button', { name: 'End turn' })).toBeNull();
    fireEvent.click(button('Break Blast Door: 2 Cells'));
    await waitFor(() => expect(button('Let Blast Door fire')).toBeEnabled());
    fireEvent.click(button('Let Blast Door fire'));
    await waitFor(() => expect(api.submitAction).toHaveBeenCalledTimes(2));
    expect(sent()).toEqual([
      { action_type: 'SCP_ACTIVATE', ability_id: `break:${SERVED.door}`, player_id: SERVED.person },
      { action_type: 'SCP_ACTIVATE', ability_id: `decline:${SERVED.door}`, player_id: SERVED.person },
    ]);
  });
});

describe('SCPGameView regressions', () => {
  it("keeps a state pushed while End Turn was out over End Turn's own answer", async () => {
    // Regression (PLAN §4.10 item 12): the answer, the state before the bot's turn, overwrote the push.
    liveMatch(scp());
    let answer: (value: unknown) => void = () => {};
    api.submitAction.mockReturnValue(new Promise((resolve) => { answer = resolve; }));
    renderAt('/game/m1/scp');

    fireEvent.click(screen.getByRole('button', { name: /end turn/i }));
    const pushed = gameState(scp({ me: { credits: 9 }, top: { your_turn: false, active_player: 'bot', legal: [] } }));
    act(() => useGameStore.setState({ gameState: pushed }));
    const older = gameState(scp({ top: { your_turn: false, active_player: 'bot', legal: [] } }));
    await act(async () => answer({ success: true, message: 'Turn ended', new_state: older }));

    expect(useGameStore.getState().gameState).toBe(pushed);
  });

  it('shows a refusal that came by socket, and the next move clears it', async () => {
    // Regression (PLAN §4.9 item 13): useSocket writes ui.error, which no SCP page read.
    liveMatch(scp());
    api.submitAction.mockResolvedValue({ success: true, message: 'Action accepted', new_state: gameState(scp()) });
    renderAt('/game/m1/scp');
    act(() => useGameStore.getState().setError('Not your turn to act'));
    expect(screen.getByRole('alert')).toHaveTextContent('Not your turn to act');

    fireEvent.click(screen.getByRole('button', { name: /^gain/i }));
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(useGameStore.getState().ui.error).toBeNull();
  });

  it("shows an asset's rules text on hover and opens the Inspector on right-click", () => {
    // Regression (PLAN §4.9 item 14): the chip was a disabled button with a native title.
    liveMatch(scp({ top: { legal: [], your_turn: false, active_player: 'bot' } }));
    renderAt('/game/m1/scp');
    expect(screen.queryByRole('tooltip')).toBeNull();

    fireEvent.mouseEnter(screen.getByText('Site Director'));
    expect(screen.getByRole('tooltip')).toHaveTextContent(DIRECTOR_TEXT);

    fireEvent.contextMenu(screen.getByText('Site Director'));
    const inspector = screen.getByRole('dialog', { name: 'Site Director' });
    expect(inspector).toHaveTextContent(DIRECTOR_TEXT);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Site Director' })).toBeNull();
  });

  it("keeps a card's flavor off the board and its hover, and shows it in the Inspector on right-click", () => {
    // Regression (PLAN §4.14 item 44): Honeypot Cell's flavor was in its rules text, on every hover.
    const flavor = 'Dressed as a fat Euclid.';
    const lodge = 'Deny the Foundation its containment supply.';
    const honeypot = { id: 'h9', name: 'SCP-4011 Honeypot Cell', hidden: false, kind: 'SCP_ANOMALY',
      text: 'TRAP. On access, deal 3 damage.', flavor, cost: 1, threshold: 4, value: 0, trap: true };
    liveMatch(scp({
      me: { hand: [honeypot], hand_count: 1 },
      top: { legal: [], your_turn: false, active_player: 'bot',
        opponent: seat('insurgency', { identity: 'Black Lodge Cell', identity_flavor: lodge }) },
    }));
    const { container } = renderAt('/game/m1/scp');
    expect(container.innerHTML).not.toContain(flavor);
    expect(container.innerHTML).not.toContain(lodge);
    fireEvent.mouseEnter(screen.getByText(honeypot.name));
    const tips = screen.getAllByRole('tooltip').map((t) => t.textContent);
    // One tooltip: a disabled face's reason, then its rules text (FE-5); never the flavor.
    expect(tips.join(' ')).toContain(honeypot.text);
    expect(tips.join(' ')).not.toContain(flavor);

    fireEvent.contextMenu(screen.getByText(honeypot.name));
    const inspector = screen.getByRole('dialog', { name: honeypot.name });
    expect(inspector).toHaveTextContent(honeypot.text);
    expect(inspector).toHaveTextContent(flavor);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.body.innerHTML).not.toContain(flavor);

    fireEvent.contextMenu(screen.getByText('Black Lodge Cell'));
    expect(screen.getByRole('dialog', { name: 'Black Lodge Cell' })).toHaveTextContent(lodge);
  });
});

describe('SCPGameView log', () => {
  it("draws SCP's own icon for a line the kit has no icon for", () => {
    const log = [{ turn: 2, text: 'Insurgency freed SCP-1190 Sealed Vault: Value 1', event_type: 'scp_free', player: 'bot', icon: 'free' }];
    liveMatch(scp(), { game_log: log });
    renderAt('/game/m1/scp');
    expect(screen.getByRole('img', { name: 'Free' })).toHaveTextContent('🔓');
  });
});

describe('SCPGameView ending', () => {
  // Targets other than the engine's, so the sentence is seen to take its number from the state.
  const ending = { containment: 5, liberation: 8, breach: 20 };
  const config = { mode: 'human_vs_bot', game_mode: 'scp', player_deck_id: 'site19' };

  it.each([
    ['containment', 'alice', 'You win', 'The Foundation contained 5 points.'],
    ['liberation', 'bot', 'You lose', 'The Insurgency freed 8 points.'],
    ['total_breach', 'bot', 'You lose', 'Total Breach reached 20.'],
    ['burnout', 'alice', 'You win', 'The Insurgency took damage with no cards in hand.'],
    ['foundation_collapse', 'bot', 'You lose', 'The Foundation can no longer reach 5 Containment.'],
  ])('names the winner and the cause in words for %s', (reason, winner, heading, cause) => {
    liveMatch(scp({ top: { game_over: true, your_turn: false, winner, win_reason: reason, targets: ending, legal: [] } }));
    renderAt('/game/m1/scp');

    const end = screen.getByRole('dialog');
    expect(within(end).getByRole('heading')).toHaveTextContent(heading);
    expect(end).toHaveTextContent(cause);
    expect(end).toHaveTextContent('Containment0/5');
    expect(end.textContent).not.toContain('_');
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('starts the same match again from Rematch', async () => {
    liveMatch(scp({ top: { game_over: true, your_turn: false, winner: 'alice', win_reason: 'containment', legal: [] } }),
      { match_config: config });
    api.create.mockResolvedValue({ match_id: 'm2', player_id: 'alice2' });
    api.start.mockResolvedValue({ status: 'started', match_id: 'm2' });
    api.getState.mockResolvedValue(gameState(scp()));
    renderAt('/game/m1/scp');

    fireEvent.click(button('Rematch'));
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/game/m2/scp'));
    expect(api.create).toHaveBeenCalledWith(config);
    expect(api.start).toHaveBeenCalledWith('m2');
    expect(useGameStore.getState().matchId).toBe('m2');
  });

  it('goes back to the Draft from Back to Draft, with no Rematch when the state has no match_config', () => {
    liveMatch(scp({ top: { game_over: true, your_turn: false, winner: 'bot', win_reason: 'liberation', legal: [] } }));
    renderAt('/game/m1/scp');
    expect(screen.queryByRole('button', { name: 'Rematch' })).toBeNull();
    fireEvent.click(button('Back to Draft'));
    expect(screen.getByTestId('where')).toHaveTextContent('/draft');
  });
});

describe('SCPBoard, read-only', () => {
  it('names the cause in words and draws no control', () => {
    const state = gameState(scp({ top: { game_over: true, your_turn: false, winner: 'bot', win_reason: 'foundation_collapse' } }));
    render(<SCPBoard gameState={state} playerId={null} readOnly />);
    expect(screen.getByRole('status')).toHaveTextContent('Game over. The Foundation can no longer reach 6 Containment.');
    expect(document.body.textContent).not.toContain('foundation_collapse');
    expect(screen.queryAllByRole('button')).toEqual([]);
    expect(document.querySelector('[data-card="a1"]')).not.toBeNull();
  });
});

describe('SCPGameView with no match', () => {
  it('says "No match open." at /scp with an empty store, and goes back to Draft', () => {
    renderAt('/scp');
    expect(screen.getByText('No match open.')).toBeInTheDocument();
    expect(button(/Back to HYPERDRAFT main/)).toHaveTextContent('← Home');

    fireEvent.click(button('Back to Draft'));
    expect(screen.getByTestId('where')).toHaveTextContent('/draft');
  });

  it('says "No match open." at /scp when the store holds another game', () => {
    useGameStore.setState({ matchId: 'mc1', playerId: 'alice', gameState: gameState(null, 'minecraft') });
    renderAt('/scp');
    expect(screen.getByText('No match open.')).toBeInTheDocument();
    expect(button('Back to Draft')).toBeInTheDocument();
  });

  it('says "Match not found." when the server has no such match', async () => {
    api.getState.mockRejectedValue(new Error('404'));
    renderAt('/game/gone/scp');
    expect(await screen.findByText('Match not found.')).toBeInTheDocument();
    expect(button('Back to Draft')).toBeInTheDocument();
    expect(button(/Back to HYPERDRAFT main/)).toHaveTextContent('← Home');
    expect(api.getState).toHaveBeenCalledWith('gone');
  });

  it('keeps "Connecting…" and "← Home" for a route match whose socket has not answered', async () => {
    api.getState.mockResolvedValue(gameState(scp()));
    useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: null });
    renderAt('/game/m1/scp');
    await waitFor(() => expect(api.getState).toHaveBeenCalledWith('m1'));
    expect(screen.getByText('Connecting…')).toBeInTheDocument();
    expect(button(/Back to HYPERDRAFT main/)).toHaveTextContent('← Home');
    expect(screen.queryByRole('button', { name: 'Back to Draft' })).toBeNull();
  });

  // The store restores the last match from localStorage, so a reload skips the route bootstrap.
  it('says "Match not found." on a reload of a match the server no longer has', async () => {
    api.getState.mockRejectedValue(new Error('404'));
    useGameStore.setState({ matchId: 'm1', playerId: 'alice', gameState: null });
    renderAt('/game/m1/scp');
    expect(await screen.findByText('Match not found.')).toBeInTheDocument();
    expect(button('Back to Draft')).toBeInTheDocument();
  });

  it('says "No match open." at /scp when the saved match is gone', async () => {
    api.getState.mockRejectedValue(new Error('404'));
    useGameStore.setState({ matchId: 'old', playerId: 'alice', gameState: null });
    renderAt('/scp');
    expect(await screen.findByText('No match open.')).toBeInTheDocument();
    expect(api.getState).toHaveBeenCalledWith('old');
  });

  it('opens the SCP rules sheet with ? on /scp', () => {
    renderAt('/scp');
    fireEvent.keyDown(document, { key: '?' });
    expect(screen.getByRole('dialog', { name: 'SCP: Subvert rules sheet' })).toBeInTheDocument();
  });
});
