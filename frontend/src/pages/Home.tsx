/**
 * Home — the Draft page (`/draft`): the rack of card games and the match builder.
 *
 * Each game's Draft config (its line, rack row, deck lists, bot levels, rules
 * sheet and extra bot matches) is `draft/<game>.ts`; this page renders the
 * selected game from DRAFT_GAMES and holds no per-game branch. The lab visual
 * (paper + ink + one sodium accent, Instrument Serif masthead) follows
 * docs/design/brand.md. Help is the Rules button and the `?` key, which open
 * the selected game's rules sheet (docs/draft-door/PLAN.md §3.3 item 7).
 */

import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { matchAPI, botGameAPI } from '../services/api';
import { useGameStore } from '../stores/gameStore';
import { useDiscoveryStore } from '../stores/discoveryStore';
import { getMode, type GameModeId } from '../components/brand';
import { EngineRack } from '../components/lab/EngineRack';
import { SectionHead } from '../components/lab';
import { getLabEngine } from '../components/lab/engineMeta';
import { openRulesSheet, usePageRulesSheet } from '../components/lab/RulesSheet';
import {
  DIFFICULTY_LABEL,
  DRAFT_GAMES,
  type BotPreset,
  type DeckChoice,
  type DeckList,
  type DraftDifficulty,
  type HeroVariant,
} from '../draft';
import { DOOR, ROGUELIKE } from '../routes';
import './home.css';

/** A game's two deck picks. */
interface Seats {
  player: string;
  opponent: string;
}

interface VariantPick {
  variant: string | null;
  hero: string;
}

const GAMES = Object.values(DRAFT_GAMES);

function initialSeats(): Partial<Record<GameModeId, Seats>> {
  const seats: Partial<Record<GameModeId, Seats>> = {};
  for (const game of GAMES) {
    if (game.decks.kind === 'fixed') seats[game.id] = game.decks.choice.initial;
  }
  return seats;
}

function initialVariants(): Partial<Record<GameModeId, VariantPick>> {
  const picks: Partial<Record<GameModeId, VariantPick>> = {};
  for (const game of GAMES) {
    if (!game.variants) continue;
    const first = game.variants.options.find((v) => v.id === game.variants?.initial);
    picks[game.id] = { variant: game.variants.initial, hero: first?.heroes[0] ?? '' };
  }
  return picks;
}

const PRESET_PANELS = GAMES.flatMap((game) => game.botPresets?.panels ?? []);

function initialPresetText(): Record<string, string> {
  return Object.fromEntries(
    PRESET_PANELS.flatMap((panel) => panel.textInputs ?? []).map((input) => [input.key, input.initial]),
  );
}

function initialPresetFlags(): Record<string, boolean> {
  return Object.fromEntries(PRESET_PANELS.flatMap((panel) => panel.flags ?? []).map((flag) => [flag.key, false]));
}

export function Home() {
  const navigate = useNavigate();
  const setConnection = useGameStore((s) => s.setConnection);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gameMode, setGameMode] = useState<GameModeId>('mtg');
  const [playerName, setPlayerName] = useState('Player');
  const [difficulty, setDifficulty] = useState<DraftDifficulty>('medium');
  const [servedDecks, setServedDecks] = useState<Partial<Record<GameModeId, DeckChoice>>>({});
  const [seats, setSeats] = useState(initialSeats);
  const [variants, setVariants] = useState(initialVariants);
  const [presetText, setPresetText] = useState(initialPresetText);
  const [presetFlags, setPresetFlags] = useState(initialPresetFlags);
  const [presetsOpen, setPresetsOpen] = useState(false);
  // A3 — matchbuilder progressive disclosure. The deck form is hidden behind
  // a `Customize ↓` toggle; the default path is a single primary CTA that
  // opens a match with the rack-selected engine and its default decks.
  const [builderOpen, setBuilderOpen] = useState(false);

  // A1 — discovery state. Reads the persisted set of played engines and
  // surfaces a rotating "you haven't tried <X>" eyebrow + sodium NEW pills
  // on rack rows. Locked to one pick per visit so it does not re-roll on
  // every render; recomputed only when the played-engines set changes.
  const playedEngines = useDiscoveryStore((s) => s.playedEngines);
  const pickUnplayed = useDiscoveryStore((s) => s.pickUnplayed);
  const unplayedSuggestion = useMemo(
    () => (playedEngines.length > 0 ? pickUnplayed() : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [playedEngines.length, pickUnplayed],
  );

  useEffect(() => {
    for (const game of GAMES) {
      if (game.decks.kind !== 'served') continue;
      game.decks
        .load()
        .then((choice) => {
          setServedDecks((d) => ({ ...d, [game.id]: choice }));
          setSeats((s) => ({ ...s, [game.id]: choice.initial }));
        })
        .catch(console.error);
    }
  }, []);

  const game = DRAFT_GAMES[gameMode];
  usePageRulesSheet(game.rulesSheet);
  const labMode = getLabEngine(gameMode);
  const selectedMode = getMode(gameMode)!;
  const gameName = labMode?.name ?? selectedMode.name;
  const deckChoice =
    game.decks.kind === 'fixed' ? game.decks.choice : game.decks.kind === 'served' ? servedDecks[gameMode] : undefined;
  const seatPicks = seats[gameMode] ?? { player: '', opponent: '' };
  const variantPick = variants[gameMode];

  /** Runs one start request; `start` resolves to the route to open. */
  const launch = async (failure: string, start: () => Promise<string>) => {
    setIsLoading(true);
    setError(null);
    try {
      navigate(await start());
    } catch (err) {
      setError(err instanceof Error ? err.message : failure);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartGame = () =>
    launch('Failed to create game', async () => {
      const response = await matchAPI.create({
        mode: 'human_vs_bot',
        game_mode: gameMode,
        variant: variantPick?.variant ?? undefined,
        hero_class: variantPick && variantPick.variant !== null ? variantPick.hero : undefined,
        player_name: playerName,
        ai_difficulty: difficulty,
        player_deck_id: seatPicks.player || undefined,
        ai_deck_id: seatPicks.opponent || undefined,
      });
      setConnection(response.match_id, response.player_id, false);
      await matchAPI.start(response.match_id);
      return `/game/${response.match_id}${selectedMode.gameViewSuffix}`;
    });

  const handleStartBotGame = () =>
    launch('Failed to start bot game', async () => {
      const response = await botGameAPI.start({
        mode: gameMode,
        bot1_deck_id: seatPicks.player || undefined,
        bot2_deck_id: seatPicks.opponent || undefined,
        bot1_difficulty: difficulty,
        bot2_difficulty: difficulty,
        delay_ms: 1500,
      });
      return `/spectate/${response.game_id}`;
    });

  const handleStartPreset = (preset: BotPreset) =>
    launch(preset.failure, async () => {
      const response = await botGameAPI.start(
        preset.request({
          playerDeck: seatPicks.player,
          opponentDeck: seatPicks.opponent,
          difficulty,
          text: presetText,
          flags: presetFlags,
        }),
      );
      return `/spectate/${response.game_id}`;
    });

  const pickVariant = (v: HeroVariant) => {
    setVariants((all) => {
      const hero = all[gameMode]?.hero ?? '';
      const keep = v.heroes.length === 0 || v.heroes.includes(hero);
      return { ...all, [gameMode]: { variant: v.id, hero: keep ? hero : v.heroes[0] } };
    });
  };
  const heroes = game.variants?.options.find((v) => v.id === variantPick?.variant)?.heroes ?? [];

  const scrollToBuilder = () => {
    document.getElementById('match-builder')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div style={{ background: 'var(--paper)', color: 'var(--ink)', minHeight: '100vh' }}>
      {/* ─── Caption rail (fixed crumb at the top, like a printed-book header) */}
      <div
        className="home-rail"
        style={{
          position: 'fixed',
          top: 14,
          left: '50%',
          transform: 'translateX(-50%)',
          fontFamily: 'var(--font-mono)',
          fontSize: 10.5,
          letterSpacing: '.14em',
          textTransform: 'uppercase',
          color: 'var(--ink-3)',
          background: 'var(--paper)',
          padding: '6px 14px',
          border: '1px solid var(--rule)',
          zIndex: 10,
        }}
      >
        <b style={{ color: 'var(--ink)', fontWeight: 500 }}>HD-HOME</b>
        &nbsp;·&nbsp; HYPERDRAFT
      </div>

      <main
        className="home-main"
        style={{
          maxWidth: 1240,
          margin: '0 auto',
          padding: '88px 56px 160px',
          position: 'relative',
        }}
      >
        {/* ─── Masthead ───────────────────────────────────────────────── */}
        <header
          className="home-mast"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto',
            alignItems: 'end',
            borderTop: '1.5px solid var(--ink)',
            borderBottom: '1.5px solid var(--ink)',
            padding: '18px 0 22px',
            marginBottom: 40,
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              fontWeight: 500,
              letterSpacing: '.12em',
              textTransform: 'uppercase',
              color: 'var(--ink-2)',
            }}
          >
            {/* The front door (/) asks Draft or Roguelike; this page is Draft. */}
            <Link to={DOOR} data-testid="home-front-door" style={{ color: 'inherit', textDecoration: 'none' }}>
              HYPERDRAFT
            </Link>
            <span style={{ color: 'var(--ink-3)' }}> / Draft</span>
            <Link
              to={ROGUELIKE}
              style={{ color: 'var(--ink-3)', marginLeft: 18, textDecoration: 'none' }}
            >
              Roguelike →
            </Link>
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              fontWeight: 500,
              letterSpacing: '.06em',
              color: 'var(--ink-2)',
              textAlign: 'right',
            }}
          >
            v4.7 · Discordwell · MIT
          </span>
        </header>

        {/* ─── Hero ──────────────────────────────────────────────────── */}
        <section
          className="home-hero"
          style={{
            display: 'grid',
            gridTemplateColumns: '1.05fr .95fr',
            gap: 40,
            alignItems: 'end',
            paddingBottom: 40,
            borderBottom: '1px solid var(--rule)',
          }}
        >
          <div>
            {/* Eyebrow chip — three states:
                 - fresh user (nothing played yet): default `v4.7 · open shelf · no signup`
                 - some played, some not: rotating `You haven't tried X. Pull it off.`
                 - everything played: drop the chip entirely (no fallback noise) */}
            {playedEngines.length === 0 ? (
              <span className="lab-chip">
                <span className="dot" />
                v4.7 · open shelf · no signup
              </span>
            ) : unplayedSuggestion ? (
              <span className="lab-chip">
                <span className="dot" />
                You haven&apos;t tried {unplayedSuggestion.name}. Pull it off.
              </span>
            ) : null}
            <h1
              style={{
                margin: '14px 0 0',
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(56px, 8vw, 104px)',
                fontWeight: 400,
                lineHeight: 0.92,
                letterSpacing: '-.025em',
                color: 'var(--ink)',
              }}
            >
              Pull <em style={{ color: 'var(--sodium)', fontStyle: 'italic' }}>one</em>
              <br />
              off the shelf.
            </h1>
            <p
              data-testid="home-pitch"
              style={{
                margin: '18px 0 24px',
                fontFamily: 'var(--font-serif)',
                fontSize: 18,
                fontStyle: 'italic',
                lineHeight: 1.5,
                color: 'var(--ink-2)',
                maxWidth: '46ch',
              }}
            >
              A cabinet of card games no one in the room has played. Pick one; its Rules button
              says how it plays.
            </p>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={scrollToBuilder}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  fontWeight: 500,
                  letterSpacing: '.14em',
                  textTransform: 'uppercase',
                  padding: '14px 18px',
                  background: 'var(--ink)',
                  color: 'var(--paper)',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Open a match
              </button>
              <button
                onClick={() => navigate('/watch/live')}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  fontWeight: 500,
                  letterSpacing: '.14em',
                  textTransform: 'uppercase',
                  padding: '14px 18px',
                  background: 'transparent',
                  color: 'var(--ink)',
                  border: '1px solid var(--ink)',
                  cursor: 'pointer',
                }}
              >
                Watch an AI run
              </button>
            </div>
          </div>

          <EngineRack
            activeId={gameMode}
            onSelect={(id) => {
              setGameMode(id);
              scrollToBuilder();
            }}
          />
        </section>

        {/* ─── Section 02 · Configure ─────────────────────────────────── */}
        <section id="match-builder" style={{ marginTop: 56 }}>
          <SectionHead
            num="02"
            title={
              <>
                Configure <em style={{ color: 'var(--sodium)', fontStyle: 'italic' }}>{labMode?.name ?? selectedMode.title}</em>.
              </>
            }
            meta={<span data-testid="draft-blurb">{game.blurb}</span>}
          />

          {/* A3 — the quick row opens a match with the rack-selected game and
              its default decks; `Customize ↓` reveals the deck form. */}
          <div
            data-testid="match-builder-quick"
            style={{
              marginTop: 24,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 14,
              padding: '18px 22px',
              border: '1px solid var(--rule)',
              background: 'var(--paper-2)',
            }}
          >
            <button
              type="button"
              onClick={handleStartGame}
              disabled={isLoading}
              data-testid="match-builder-open"
              style={primaryButtonStyle(isLoading)}
            >
              Open match — {gameName}
              <span aria-hidden style={{ marginLeft: 8 }}>↵</span>
            </button>
            <div role="group" aria-label="Bot level" data-testid="difficulty" style={{ display: 'flex', gap: 6 }}>
              {game.difficulties.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  aria-pressed={difficulty === d}
                  style={chipButtonStyle(difficulty === d)}
                >
                  {DIFFICULTY_LABEL[d]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={openRulesSheet}
              data-testid="draft-rules"
              aria-label={`${gameName} rules (?)`}
              style={{ ...chipButtonStyle(false), color: 'var(--ink)' }}
            >
              Rules <span aria-hidden style={{ color: 'var(--ink-3)' }}>?</span>
            </button>
            <button
              type="button"
              onClick={() => setBuilderOpen((v) => !v)}
              data-testid="match-builder-toggle"
              aria-expanded={builderOpen}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                fontWeight: 500,
                letterSpacing: '.12em',
                textTransform: 'uppercase',
                color: 'var(--sodium)',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: '6px 4px',
              }}
            >
              {builderOpen ? 'Hide ↑' : 'Customize ↓'}
            </button>
            {error && !builderOpen && (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  letterSpacing: '.08em',
                  color: 'var(--halt)',
                  marginLeft: 'auto',
                }}
              >
                {error}
              </span>
            )}
          </div>

          <AnimatePresence>
            {builderOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: 'hidden' }}
              >
          <div className="lab-plate" style={{ marginTop: 24 }} data-testid="match-builder-form">
            <div className="home-builder-grid" style={{ display: 'grid', gap: 28, gridTemplateColumns: '1fr 2fr' }}>
              {/* Left: identity */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <FieldBlock label="Your name">
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    style={inputStyle}
                    placeholder="Player"
                  />
                </FieldBlock>
              </div>

              {/* Right: deck + variant */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {game.variants && variantPick && (
                  <FieldBlock label={game.variants.label}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${game.variants.options.length}, 1fr)`,
                        gap: 6,
                      }}
                    >
                      {game.variants.options.map((v) => (
                        <button
                          key={String(v.id)}
                          onClick={() => pickVariant(v)}
                          style={chipButtonStyle(variantPick.variant === v.id)}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                    {heroes.length > 0 && (
                      <div style={{ marginTop: 12 }}>
                        <Eyebrow>Hero class</Eyebrow>
                        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                          {heroes.map((c) => (
                            <button
                              key={c}
                              onClick={() => setVariants((all) => ({ ...all, [gameMode]: { ...variantPick, hero: c } }))}
                              style={{ ...chipButtonStyle(variantPick.hero === c), flex: 1 }}
                            >
                              {c}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </FieldBlock>
                )}

                {deckChoice && deckChoice.player.options.length > 0 && (
                  <DeckPair
                    choice={deckChoice}
                    seats={seatPicks}
                    onChange={(next) => setSeats((all) => ({ ...all, [gameMode]: next }))}
                  />
                )}
                {game.decks.kind === 'dealt' && (
                  <div
                    data-testid="draft-deck-note"
                    style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.5 }}
                  >
                    {game.decks.note}
                  </div>
                )}

                {error && (
                  <div
                    style={{
                      border: '1px solid var(--halt)',
                      background: 'color-mix(in oklab, var(--halt) 8%, transparent)',
                      padding: '12px 16px',
                      fontSize: 13,
                      color: 'var(--halt)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {error}
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, paddingTop: 8 }}>
                  <button
                    onClick={handleStartGame}
                    disabled={isLoading}
                    style={primaryButtonStyle(isLoading)}
                  >
                    Play vs AI
                    <span aria-hidden style={{ marginLeft: 8 }}>→</span>
                  </button>
                  {game.watchBot && (
                    <button
                      onClick={handleStartBotGame}
                      disabled={isLoading}
                      style={secondaryButtonStyle(isLoading)}
                    >
                      Watch Bot vs Bot
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* ─── Section 03 · The game's extra bot matches ─────────────────── */}
        {game.botPresets && (
          <section style={{ marginTop: 56 }}>
            <SectionHead
              num="03"
              title={game.botPresets.title}
              meta={
                <button
                  onClick={() => setPresetsOpen((v) => !v)}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    letterSpacing: '.1em',
                    textTransform: 'uppercase',
                    color: 'var(--sodium)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {presetsOpen ? 'Hide' : 'Show'} duel presets →
                </button>
              }
            />

            <AnimatePresence>
              {presetsOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{ overflow: 'hidden' }}
                >
                  <div className="home-duels" style={{ display: 'grid', gap: 20, gridTemplateColumns: '1fr 1fr', marginTop: 24 }}>
                    {game.botPresets.panels.map((panel) => (
                      <div
                        key={panel.title}
                        style={{
                          border: '1px solid var(--rule)',
                          background: 'var(--paper-2)',
                          padding: 22,
                        }}
                      >
                        <Eyebrow tone={panel.tone}>{panel.eyebrow}</Eyebrow>
                        <h3
                          style={{
                            margin: '6px 0 8px',
                            fontFamily: 'var(--font-serif)',
                            fontSize: 22,
                            fontWeight: 400,
                            letterSpacing: '-.01em',
                          }}
                        >
                          {panel.title}
                        </h3>
                        <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.55 }}>
                          {panel.body}
                        </p>
                        {panel.textInputs && (
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '14px 0' }}>
                            {panel.textInputs.map((input) => (
                              <TextField
                                key={input.key}
                                label={input.label}
                                value={presetText[input.key] ?? ''}
                                onChange={(v) => setPresetText((t) => ({ ...t, [input.key]: v }))}
                              />
                            ))}
                          </div>
                        )}
                        {panel.flags?.map((flag) => (
                          <label
                            key={flag.key}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              fontFamily: 'var(--font-mono)',
                              fontSize: 11,
                              color: 'var(--ink-2)',
                              marginBottom: 12,
                              userSelect: 'none',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={presetFlags[flag.key] ?? false}
                              onChange={(e) => setPresetFlags((f) => ({ ...f, [flag.key]: e.target.checked }))}
                              style={{ accentColor: 'var(--sodium)' }}
                            />
                            {flag.label}
                          </label>
                        ))}
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: `repeat(${panel.presets.length}, 1fr)`,
                            gap: 8,
                            marginTop: 14,
                          }}
                        >
                          {panel.presets.map((preset) => (
                            <button
                              key={preset.label}
                              onClick={() => handleStartPreset(preset)}
                              disabled={isLoading}
                              style={secondaryButtonStyle(isLoading)}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        )}

        {/* ─── Section 04 · Library ────────────────────────────────────── */}
        <section style={{ marginTop: 56 }}>
          <SectionHead num="04" title="Library" meta="decks · gatherers · archetype viewer · the inside of the machine" />
          <div
            className="home-library"
            style={{
              marginTop: 24,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 14,
            }}
          >
            <LibraryTile
              label="Deckbuilder"
              description="Decklists for every game on the rack."
              onClick={() => navigate('/deckbuilder')}
            />
            <LibraryTile
              label="MTG Gatherer"
              description="Magic cards by set, with filters."
              onClick={() => navigate('/gatherer')}
            />
            <LibraryTile
              label="Pokémon Gatherer"
              description="SV starter pack + custom set browser."
              onClick={() => navigate('/pokemon-gatherer')}
            />
            <LibraryTile
              label="SCP Archetype Viewer"
              description="Anomaly dossiers, gameplans, sparring tables."
              onClick={() => navigate('/scp-cards')}
            />
            <LibraryTile
              label="Public matches"
              description="Bot games running now, open to watch."
              onClick={() => navigate('/watch/live')}
            />
            <LibraryTile
              label="Rules diff"
              description="Engine vs engine. What fires on TURN_START."
              onClick={() => navigate('/rules-diff')}
            />
          </div>
        </section>

        {/* ─── Footer ──────────────────────────────────────────────────── */}
        <footer
          style={{
            marginTop: 96,
            paddingTop: 28,
            borderTop: '1.5px solid var(--ink)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            color: 'var(--ink-3)',
            letterSpacing: '.06em',
          }}
        >
          <span>uvicorn src.server.main:socket_app · port 8030</span>
          <span style={{ letterSpacing: '.1em', textTransform: 'uppercase' }}>
            HYPERDRAFT — first-time play, on demand
          </span>
        </footer>
      </main>
    </div>
  );
}

// === Lab composition helpers ============================================

function FieldBlock({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <Eyebrow>{label}</Eyebrow>
      </div>
      {children}
    </div>
  );
}

function Eyebrow({
  children,
  tone = 'ink',
}: {
  children: React.ReactNode;
  tone?: 'ink' | 'sodium' | 'plasma';
}) {
  const color =
    tone === 'sodium' ? 'var(--sodium)' : tone === 'plasma' ? 'var(--plasma)' : 'var(--ink-3)';
  return (
    <span
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 10.5,
        fontWeight: 500,
        letterSpacing: '.14em',
        textTransform: 'uppercase',
        color,
      }}
    >
      {children}
    </span>
  );
}

function DeckPair({
  choice,
  seats,
  onChange,
}: {
  choice: DeckChoice;
  seats: Seats;
  onChange: (next: Seats) => void;
}) {
  return (
    <div style={{ display: 'grid', gap: 14, gridTemplateColumns: '1fr 1fr' }}>
      <DeckSelect
        list={choice.player}
        value={seats.player}
        testId="deck-player"
        onChange={(player) => onChange({ ...seats, player })}
      />
      <DeckSelect
        list={choice.opponent}
        value={seats.opponent}
        testId="deck-opponent"
        onChange={(opponent) => onChange({ ...seats, opponent })}
      />
    </div>
  );
}

function DeckSelect({
  list,
  value,
  testId,
  onChange,
}: {
  list: DeckList;
  value: string;
  testId: string;
  onChange: (value: string) => void;
}) {
  const option = (o: DeckList['options'][number]) => (
    <option key={o.value} value={o.value}>
      {o.label}
    </option>
  );
  const groups = new Map<string, DeckList['options'][number][]>();
  for (const o of list.options) {
    if (o.group === undefined) continue;
    groups.set(o.group, [...(groups.get(o.group) ?? []), o]);
  }
  return (
    <FieldBlock label={list.label}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={list.label}
        data-testid={testId}
        style={inputStyle}
      >
        {groups.size === 0
          ? list.options.map(option)
          : [...groups].map(([g, opts]) => (
              <optgroup label={g} key={g}>
                {opts.map(option)}
              </optgroup>
            ))}
      </select>
    </FieldBlock>
  );
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <Eyebrow>{label}</Eyebrow>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ ...inputStyle, fontFamily: 'var(--font-mono)', fontSize: 12, marginTop: 4 }}
      />
    </div>
  );
}

function LibraryTile({
  label,
  description,
  onClick,
}: {
  label: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        textAlign: 'left',
        padding: 18,
        background: 'var(--paper-2)',
        border: '1px solid var(--rule)',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        fontFamily: 'var(--font-sans)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <span
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 18,
            fontWeight: 400,
            letterSpacing: '-.01em',
            color: 'var(--ink)',
          }}
        >
          {label}
        </span>
        <span style={{ color: 'var(--sodium)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>
          →
        </span>
      </div>
      <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.5 }}>
        {description}
      </p>
    </button>
  );
}

// === Inline-style helpers ===============================================

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'var(--paper)',
  border: '1px solid var(--rule)',
  padding: '10px 12px',
  fontFamily: 'var(--font-sans)',
  fontSize: 14,
  color: 'var(--ink)',
  outline: 'none',
};

function chipButtonStyle(active: boolean): React.CSSProperties {
  return {
    fontFamily: 'var(--font-mono)',
    fontSize: 11,
    fontWeight: 500,
    letterSpacing: '.12em',
    textTransform: 'uppercase',
    padding: '8px 10px',
    background: active ? 'var(--ink)' : 'var(--paper)',
    color: active ? 'var(--paper)' : 'var(--ink-2)',
    border: `1px solid ${active ? 'var(--ink)' : 'var(--rule)'}`,
    cursor: 'pointer',
  };
}

function primaryButtonStyle(loading: boolean): React.CSSProperties {
  return {
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    fontWeight: 500,
    letterSpacing: '.14em',
    textTransform: 'uppercase',
    padding: '14px 20px',
    background: loading ? 'var(--ink-2)' : 'var(--ink)',
    color: 'var(--paper)',
    border: 'none',
    cursor: loading ? 'wait' : 'pointer',
    opacity: loading ? 0.7 : 1,
  };
}

function secondaryButtonStyle(loading: boolean): React.CSSProperties {
  return {
    fontFamily: 'var(--font-mono)',
    fontSize: 11,
    fontWeight: 500,
    letterSpacing: '.14em',
    textTransform: 'uppercase',
    padding: '11px 16px',
    background: 'transparent',
    color: 'var(--ink)',
    border: '1px solid var(--ink)',
    cursor: loading ? 'wait' : 'pointer',
    opacity: loading ? 0.6 : 1,
  };
}

export default Home;
