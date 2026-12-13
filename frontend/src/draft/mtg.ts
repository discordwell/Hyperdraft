import { matchAPI } from '../services/api';
import type { DraftGame } from '.';

// Counted 2026-12-12 from the list the server serves (`/match/decks`, `ALL_DECKS` in
// src/decks): 46 decks whose cards come from 15 Magic sets (WOE LCI MKM OTJ BIG BLB DSK
// FDN DFT TKR EOE ECL SPM TLA FIN) and 3 fan-made sets (Fae but Mid, Temporal Horizons,
// the custom Avatar set). MTG-4 cuts this list; recount these lines when it does.
const DECKS = 46;
const MAGIC_SETS = 15;
const FAN_SETS = 3;

export const MTG: DraftGame = {
  id: 'mtg',
  blurb: `Magic with the stack and priority. ${DECKS} decks from ${MAGIC_SETS} Magic sets and ${FAN_SETS} fan-made ones.`,
  rack: {
    subtitle: `${MAGIC_SETS} Magic sets · ${FAN_SETS} fan-made sets`,
    stat: `${DECKS} decks`,
    pickerStats: [
      { k: String(DECKS), v: 'decks' },
      { k: String(MAGIC_SETS), v: 'Magic sets' },
      { k: String(FAN_SETS), v: 'fan-made sets' },
      { k: '20', v: 'life' },
    ],
  },
  rulesSheet: 'mtg',
  difficulties: ['medium', 'hard'],
  watchBot: true,
  decks: {
    kind: 'served',
    load: async () => {
      const { decks } = await matchAPI.listDecks();
      const options = decks.map((d) => ({ value: d.id, label: `${d.name} · ${d.archetype}` }));
      const pick = (id: string) => (decks.find((d) => d.id === id) ?? decks[0])?.id ?? '';
      return {
        player: { label: 'Your deck', options },
        opponent: { label: 'Opponent deck', options },
        initial: { player: pick('azorius_simulacrum_netdeck'), opponent: pick('mono_red_netdeck') },
      };
    },
  },
  // The three LLM and Ultra presets start Magic bot games (the bot-game route's default
  // mode). They moved here unchanged from Home.tsx; MTG-13 decides them.
  botPresets: {
    title: 'Advanced duels',
    panels: [
      {
        eyebrow: 'Ultra mirror',
        tone: 'sodium',
        title: 'Heuristic ultra mirror',
        body:
          'Heuristic ultra vs itself for balance smoke tests, or Claude Code (via subprocess) piloting one seat against the heuristic ultra.',
        presets: [
          {
            label: 'Ultra vs Ultra',
            failure: 'Failed to start Ultra vs Ultra',
            request: ({ playerDeck, opponentDeck }) => ({
              bot1_deck_id: playerDeck || undefined,
              bot2_deck_id: opponentDeck || undefined,
              bot1_brain: 'heuristic',
              bot2_brain: 'heuristic',
              bot1_name: 'Ultra Bot A',
              bot2_name: 'Ultra Bot B',
              bot1_difficulty: 'ultra',
              bot2_difficulty: 'ultra',
              delay_ms: 900,
              max_replay_frames: 5000,
            }),
          },
          {
            label: 'Claude vs Ultra',
            failure: 'Failed to start Claude vs Ultra',
            request: ({ playerDeck, opponentDeck, text, flags }) => ({
              bot1_deck_id: playerDeck || undefined,
              bot2_deck_id: opponentDeck || undefined,
              bot1_brain: 'claude_code',
              bot2_brain: 'heuristic',
              bot1_model: text.claudexModel || undefined,
              bot1_name: 'Claude',
              bot2_name: 'Ultra Bot',
              bot1_difficulty: 'ultra',
              bot2_difficulty: 'ultra',
              record_prompts: flags.recordPrompts,
              delay_ms: 900,
              max_replay_frames: 5000,
            }),
          },
        ],
      },
      {
        eyebrow: 'LLM duel',
        tone: 'plasma',
        title: 'Claude Code vs OpenAI',
        body:
          'Per-decision LLM mode. One seat shells out to claude -p (uses local OAuth, no API key); the other needs OPENAI_API_KEY in the container env.',
        textInputs: [
          { key: 'claudexModel', label: 'Claudex model', initial: 'claude-opus-4-7' },
          { key: 'gptModel', label: 'GPT model', initial: 'gpt-5.3' },
        ],
        flags: [{ key: 'recordPrompts', label: 'Record prompts in replay' }],
        presets: [
          {
            label: 'Watch Claude vs GPT',
            failure: 'Failed to start LLM duel',
            request: ({ playerDeck, opponentDeck, difficulty, text, flags }) => ({
              bot1_deck_id: playerDeck || undefined,
              bot2_deck_id: opponentDeck || undefined,
              bot1_brain: 'claude_code',
              bot2_brain: 'openai',
              bot1_model: text.claudexModel || undefined,
              bot2_model: text.gptModel,
              bot1_name: 'Claude',
              bot2_name: 'GPT-5.3',
              bot1_difficulty: difficulty,
              bot2_difficulty: difficulty,
              bot2_temperature: 0.2,
              record_prompts: flags.recordPrompts,
              delay_ms: 800,
              max_replay_frames: 5000,
            }),
          },
        ],
      },
    ],
  },
};
