"""
Auto-generated interceptor verification for outlaws_thunder_junction (OTJ).

See `.claude/commands/test-interceptors.md`. This file dynamically iterates
every card in OUTLAWS_THUNDER_JUNCTION_CARDS that wires `setup_interceptors`,
drops it on the battlefield (firing the appropriate canonical trigger event
for its detected pattern), and asserts at least one non-empty event is
emitted.

OTJ mechanics covered:
  - Plot ({cost}, exile from hand; cast later as a sorcery for free)
  - Saddle N (tap creatures with total power N+ to saddle a Mount;
    "attacks while saddled" triggers)
  - Crime (target opponent / their permanent / their graveyard);
    "whenever you commit a crime" triggers
  - Spree (cost-per-mode modal spells)
  - Outlaw typal (Assassin / Mercenary / Pirate / Rogue / Warlock)

Each wired card is one pytest test. A card this harness cannot drive
(non-creature, static-only text, SKIPPED_CARDS) skips with its reason. A
card in KNOWN_FAILURES is a strict xfail that names its break.
"""

import inspect
import os

import pytest

from src.engine.crime import detect_crime
from src.engine.types import (
    Event, EventType, ZoneType, CardType, Characteristics,
)
from src.engine.game import Game
from src.cards.outlaws_thunder_junction import OUTLAWS_THUNDER_JUNCTION_CARDS as OTJ_CARDS

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Cards we cannot meaningfully auto-test — modal, target-choice, saga,
# replacement effects, equipment / aura statics that need an attached
# creature, or activated abilities that need a cost payment.
SKIPPED_CARDS = {
    # Pure modal / Spree (cost-per-mode) — needs choice resolution
    "Final Showdown": "Spree — modal cost-per-mode, needs mode chosen",
    "Getaway Glamer": "Spree — needs mode + target chosen",
    "Requisition Raid": "Spree — needs mode chosen",
    "Rustler Rampage": "Spree — needs mode + target chosen",
    "Take Up the Shield": "Spree — needs mode chosen",
    "Steer Clear": "Spree — needs mode chosen",
    "Another Round": "Spree — needs mode chosen",
    # Land statics & lands with abilities — no ETB trigger
    "Plains": "basic land",
    "Island": "basic land",
    "Swamp": "basic land",
    "Mountain": "basic land",
    "Forest": "basic land",
}


# =============================================================================
# Helpers (mirror tests/test_mha_interceptors.py)
# =============================================================================

def make_game(num_players: int = 2):
    g = Game()
    p1 = g.add_player("Alice")
    p2 = g.add_player("Bob") if num_players >= 2 else None
    return g, p1, p2


def install_event_tracker(game):
    """Wrap game.emit so we can inspect every event emitted after install."""
    log = []
    original_emit = game.emit

    def tracker(event):
        result = original_emit(event)
        log.append(event)
        if isinstance(result, list):
            for e in result:
                if isinstance(e, Event):
                    log.append(e)
        return result

    game.emit = tracker
    return log


def create_card_on_battlefield(game, player_id, card_name, fire_etb=True):
    """Create the card in HAND then move to BATTLEFIELD via ZONE_CHANGE."""
    card_def = OTJ_CARDS[card_name]
    obj = game.create_object(
        name=card_name,
        owner_id=player_id,
        zone=ZoneType.HAND,
        characteristics=card_def.characteristics,
        card_def=None,
    )
    obj.card_def = card_def

    if fire_etb:
        game.emit(Event(
            type=EventType.ZONE_CHANGE,
            payload={
                'object_id': obj.id,
                'from_zone_type': ZoneType.HAND,
                'to_zone_type': ZoneType.BATTLEFIELD,
            },
            source=obj.id,
            controller=obj.controller,
        ))
    return obj


def fire_attack(game, attacker):
    game.emit(Event(
        type=EventType.ATTACK_DECLARED,
        payload={'attacker_id': attacker.id, 'defending_player': 'opponent'},
        source=attacker.id,
        controller=attacker.controller,
    ))


def fire_death(game, obj):
    game.emit(Event(
        type=EventType.ZONE_CHANGE,
        payload={
            'object_id': obj.id,
            'from_zone_type': ZoneType.BATTLEFIELD,
            'to_zone_type': ZoneType.GRAVEYARD,
        },
        source=obj.id,
        controller=obj.controller,
    ))


def fire_saddle_attack(game, mount_obj):
    """Saddle the Mount, then declare it as attacker.

    Mirrors the canonical Saddle path: ``saddled_until_eot`` flag plus
    ATTACK_DECLARED. Triggers wired via ``make_saddle_trigger`` only fire
    when the Mount is currently saddled.
    """
    # Mark as saddled (the trigger checks obj.state.saddled_until_eot).
    mount_obj.state.saddled_until_eot = True
    # Emit SADDLE_BECOMES_SADDLED with the payload pay_saddle_cost
    # (src/engine/plot_saddle.py) emits, so becomes-saddled triggers fire.
    # pay_saddle_cost itself is not called: its TAP events would count as
    # this card's effect.
    game.emit(Event(
        type=EventType.SADDLE_BECOMES_SADDLED,
        payload={
            'object_id': mount_obj.id,
            'player': mount_obj.controller,
            'first_time': True,
        },
        source=mount_obj.id,
        controller=mount_obj.controller,
    ))
    fire_attack(game, mount_obj)


def fire_crime(game, controller_id, opponent_id):
    """Commit a crime: controller_id targets opponent_id.

    The event comes from the engine's own detect_crime, so its payload is
    the one ``make_crime_committed_trigger`` reads.
    """
    for event in detect_crime(controller_id, [opponent_id], game.state):
        game.emit(event)


def fire_becomes_plotted(game, obj):
    """Emit a PLOT_BECOMES_PLOTTED event for this card."""
    game.emit(Event(
        type=EventType.PLOT_BECOMES_PLOTTED,
        payload={'object_id': obj.id, 'controller_id': obj.controller},
        source=obj.id,
        controller=obj.controller,
    ))


# Event types we count as "real effects emitted by the card".
def _build_effectful_set():
    names = [
        'LIFE_CHANGE', 'DRAW', 'SCRY', 'DAMAGE', 'DISCARD',
        'SACRIFICE', 'OBJECT_DESTROYED', 'COUNTER_ADDED',
        'PT_MODIFICATION', 'CREATE_TOKEN', 'OBJECT_CREATED',
        'ACTIVATE', 'MILL', 'SURVEIL',
        'TAP', 'TAP_TARGET', 'UNTAP', 'UNTAP_TARGET',
        'REMOVE_ABILITIES', 'TEMPORARY_BOOST', 'TEMPORARY_PT_CHANGE',
        'EXILE', 'CONDITIONAL_COUNTERS',
        # OTJ-relevant — Plot/Saddle effects often surface via these
        'TOKEN_CREATED', 'TARGET_CHOSEN', 'CARD_DRAWN',
        # Treasure / Gold token markers (Plot deck staple)
        'TREASURE_CREATED', 'GOLD_CREATED',
    ]
    return {getattr(EventType, n) for n in names if hasattr(EventType, n)}


EFFECTFUL_EVENT_TYPES = _build_effectful_set()


KEYWORD_ONLY_TEXTS = {
    'flying', 'trample', 'haste', 'lifelink', 'vigilance', 'menace',
    'first strike', 'double strike', 'deathtouch', 'hexproof', 'reach',
    'defender', 'flash', 'indestructible', 'ward', 'protection',
}


def card_wires_setup(card_def) -> bool:
    return bool(getattr(card_def, 'setup_interceptors', None))


def card_text(card_def) -> str:
    return (getattr(card_def, 'text', '') or '').strip().lower()


def has_saddle(card_def) -> bool:
    """Mounts that trigger on attacking while saddled or on becoming saddled.

    Card text names the Mount ("Whenever Calamity attacks while saddled"),
    so match the clause, not "this creature".
    """
    text = card_text(card_def)
    return 'attacks while saddled' in text or 'becomes saddled' in text


def has_crime_trigger(card_def) -> bool:
    text = card_text(card_def)
    return 'whenever you commit a crime' in text


def has_plot_becomes(card_def) -> bool:
    """Cards with 'When this card becomes plotted, <effect>'."""
    text = card_text(card_def)
    return 'becomes plotted' in text


def card_is_static_only(card_def) -> bool:
    """Static-only cards (lord effects, keyword grants, aura statics)
    register interceptors but emit no events on ETB."""
    text = card_text(card_def)

    if text:
        tokens = {t.strip(' .') for t in text.replace(',', ' ').split()}
        meaningful = {t for t in tokens if len(t) > 2}
        if meaningful and meaningful.issubset(KEYWORD_ONLY_TEXTS | {'and'}):
            return True
        for kw in ('first strike', 'double strike'):
            if text in kw or text == kw:
                return True
        parts = [p.strip() for p in text.split(',') if p.strip()]
        if parts and all(p in KEYWORD_ONLY_TEXTS for p in parts):
            return True

    static_markers = (
        'other creatures you control get',
        'creatures you control have',
        'creatures you control get',
        'have flying',
        'have trample',
        'have first strike',
        'have lifelink',
        'have vigilance',
        'have menace',
        'have haste',
        'have deathtouch',
        'have hexproof',
        'enchanted creature',
        'equipped creature',
        'untargetable',
        "can't be",
    )
    return any(m in text for m in static_markers)


def is_creature(card_def) -> bool:
    chars = card_def.characteristics
    return CardType.CREATURE in (chars.types or set())


def is_enchantment_or_artifact_static(card_def) -> bool:
    """Auras / Equipment / static enchantments need an attached creature
    to surface effects; ETB usually no-ops."""
    chars = card_def.characteristics
    text = card_text(card_def)
    types = chars.types or set()
    if CardType.CREATURE in types:
        return False
    # Auras and equipments
    subtypes = chars.subtypes or set()
    if 'Aura' in subtypes or 'Equipment' in subtypes:
        return True
    # Pure enchantments / artifacts whose text describes ongoing state
    if (CardType.ENCHANTMENT in types or CardType.ARTIFACT in types):
        ongoing_markers = (
            "you can't lose the game", "players can't",
            'as long as', 'whenever a creature',
            'opponents can\'t', 'spells your opponents',
        )
        if any(m in text for m in ongoing_markers):
            return True
    return False


# =============================================================================
# Per-card runner
# =============================================================================

def run_card(card_name: str) -> tuple[str, str]:
    """Returns (status, detail). status in {'pass', 'fail', 'skip', 'error'}."""
    if card_name in SKIPPED_CARDS:
        return ('skip', SKIPPED_CARDS[card_name])

    card_def = OTJ_CARDS[card_name]
    if not card_wires_setup(card_def):
        return ('skip', 'no setup_interceptors')

    # Non-creatures with setup_interceptors are usually cast-effect dispatch
    # (instants / sorceries) — skip per the same convention used by other
    # interceptor smoke tests in this repo.
    if not is_creature(card_def):
        if is_enchantment_or_artifact_static(card_def):
            return ('skip', 'aura / equipment / ongoing static — no ETB emission')
        return ('skip', 'non-creature setup (cast-effect dispatch)')

    if card_is_static_only(card_def):
        try:
            game, p1, p2 = make_game()
            obj = create_card_on_battlefield(game, p1.id, card_name, fire_etb=False)
            itcs = card_def.setup_interceptors(obj, game.state)
            if itcs is None or (isinstance(itcs, list) and len(itcs) == 0):
                return ('fail', 'static lord setup returned no interceptors')
            return ('skip', 'static lord effect — registers interceptors, no event')
        except Exception as e:
            return ('error', f'{type(e).__name__}: {e}')

    # Standard wired creature path
    try:
        game, p1, p2 = make_game()

        # Pre-populate ally and opponent boards so triggers that scan find
        # targets (and so make_attached helpers don't choke on empty pools).
        for _ in range(2):
            game.create_object(
                name="DummyEnemy",
                owner_id=p2.id,
                zone=ZoneType.BATTLEFIELD,
                characteristics=Characteristics(
                    types={CardType.CREATURE},
                    subtypes={"Human"},
                    power=1, toughness=1,
                ),
                card_def=None,
            )
            game.create_object(
                name="DummyAlly",
                owner_id=p1.id,
                zone=ZoneType.BATTLEFIELD,
                characteristics=Characteristics(
                    types={CardType.CREATURE},
                    subtypes={"Human"},
                    power=1, toughness=1,
                ),
                card_def=None,
            )

        events_log = install_event_tracker(game)
        obj = create_card_on_battlefield(game, p1.id, card_name, fire_etb=True)
    except Exception as e:
        return ('error', f'setup: {type(e).__name__}: {e}')

    effectful = [e for e in events_log if e.type in EFFECTFUL_EVENT_TYPES]
    if effectful:
        return ('pass', f'ETB emitted {len(effectful)} effects (e.g. {effectful[0].type.name})')

    # OTJ-specific trigger paths: Saddle, Crime, Plot-becomes.
    if has_saddle(card_def):
        try:
            fire_saddle_attack(game, obj)
        except Exception as e:
            return ('error', f'saddle: {type(e).__name__}: {e}')
        effectful = [e for e in events_log if e.type in EFFECTFUL_EVENT_TYPES]
        if effectful:
            return ('pass', f'saddle-attack emitted {len(effectful)} effects (e.g. {effectful[0].type.name})')

    if has_crime_trigger(card_def):
        try:
            fire_crime(game, p1.id, p2.id)
        except Exception as e:
            return ('error', f'crime: {type(e).__name__}: {e}')
        effectful = [e for e in events_log if e.type in EFFECTFUL_EVENT_TYPES]
        if effectful:
            return ('pass', f'crime emitted {len(effectful)} effects (e.g. {effectful[0].type.name})')

    if has_plot_becomes(card_def):
        try:
            fire_becomes_plotted(game, obj)
        except Exception as e:
            return ('error', f'plot: {type(e).__name__}: {e}')
        effectful = [e for e in events_log if e.type in EFFECTFUL_EVENT_TYPES]
        if effectful:
            return ('pass', f'plot emitted {len(effectful)} effects (e.g. {effectful[0].type.name})')

    # Attack path (generic).
    try:
        fire_attack(game, obj)
    except Exception as e:
        return ('error', f'attack: {type(e).__name__}: {e}')

    effectful = [e for e in events_log if e.type in EFFECTFUL_EVENT_TYPES]
    if effectful:
        return ('pass', f'attack emitted {len(effectful)} effects (e.g. {effectful[0].type.name})')

    # Death.
    try:
        fire_death(game, obj)
    except Exception as e:
        return ('error', f'death: {type(e).__name__}: {e}')

    effectful = [e for e in events_log if e.type in EFFECTFUL_EVENT_TYPES]
    if effectful:
        return ('pass', f'death emitted {len(effectful)} effects (e.g. {effectful[0].type.name})')

    return ('fail', 'empty_effect: ETB/saddle/crime/plot/attack/death produced no effectful event')


# =============================================================================
# One test per wired card
# =============================================================================

# Cards whose check fails today, and why. Found 2026-12-12 by recording, for
# each failing card, what its setup registered and whether any of it ran.
# Strict: a card that starts passing fails the run until it leaves this table.
# The xfail reason gets the setup's file:line at collection.
KNOWN_FAILURES = {
    'Akul the Unrepentant': 'not implemented: setup returns no interceptor (engine gap: complex activated sacrifice ability not engine-tracked)',
    'Ambush Gigapede': 'its ETB trigger opens a choice this check never answers',
    'Annie Flash, the Veteran': 'its ETB trigger fires and returns no event',
    'Archangel of Tithes': 'not implemented: setup returns no interceptor (engine gap: no support for "creatures can\'t attack/block unless paying X")',
    "Archmage's Newt": 'its trigger waits for damage being dealt, which this check does not stage',
    'Armored Armadillo': 'activated ability; this check activates nothing',
    'Aven Interrupter': 'its ETB trigger fires and returns no event (engine gap: exile-and-plot a spell on the stack, plus opponent cost increase)',
    'Baron Bertram Graywater': 'its trigger waits for another permanent entering, which this check does not stage',
    'Boneyard Desecrator': 'activated ability only; this check activates nothing',
    'Breeches, the Blastmaker': 'its trigger waits for a spell being cast, which this check does not stage',
    'Bristlepack Sentry': 'not implemented: setup returns no interceptor (engine gap: conditional attack-as-though-no-defender not engine-tracked)',
    'Bristly Bill, Spine Sower': 'its trigger waits for another permanent entering, which this check does not stage',
    'Bruse Tarl, Roving Rancher': 'static ability only (QUERYx1): it emits no event for this check to see',
    'Cactarantula': 'static ability only (QUERYx1): it emits no event for this check to see',
    'Cactusfolk Sureshot': 'its trigger matches none of the ETB, saddle, crime, plot, attack or death events this check sends',
    'Calamity, Galloping Inferno': 'its attack trigger fires and returns no event',
    'Canyon Crab': 'its trigger waits for the end step, which this check does not stage',
    'Claim Jumper': 'its ETB trigger fires and returns no event',
    'Colossal Rattlewurm': 'not implemented: setup returns no interceptor (engine gap: conditional flash on battlefield. Trample wired via abilities list)',
    'Cunning Coyote': 'its ETB trigger opens a choice this check never answers',
    'Deadeye Duelist': 'activated ability only; this check activates nothing',
    'Desperate Bloodseeker': 'its ETB trigger opens a choice this check never answers',
    'Discerning Peddler': 'its ETB trigger fires and returns no event',
    'Doc Aurlock, Grizzled Genius': 'static ability only (QUERYx1): it emits no event for this check to see',
    'Drover Grizzly': 'its attack trigger emits only GRANT_KEYWORD, which this check does not count',
    'Duelist of the Mind': 'static ability only (QUERYx2): it emits no event for this check to see',
    'Dust Animus': 'its ETB trigger fires and returns no event',
    'Eriette, the Beguiler': 'not implemented: setup returns no interceptor (engine gap: aura-attach trigger + control-conditional-on-attached not engine-tracked)',
    'Fblthp, Lost on the Range': 'its trigger matches none of the ETB, saddle, crime, plot, attack or death events this check sends',
    'Forsaken Miner': 'static ability only (PREVENTx1): it emits no event for this check to see',
    'Freestrider Commando': 'its ETB trigger fires and returns no event',
    'Frontier Seeker': 'its ETB trigger fires and returns no event',
    'Geralf, the Fleshwright': 'its trigger waits for a spell being cast, which this check does not stage',
    'Geyser Drake': 'static ability only (QUERYx1): it emits no event for this check to see',
    'Ghired, Mirror of the Wilds': 'not implemented: setup returns no interceptor (engine gap: granting activated abilities to other creatures not engine-tracked)',
    'Giant Beaver': 'its attack trigger fires and returns no event',
    'Gila Courser': 'its attack trigger emits only IMPULSE_DRAW, which this check does not count',
    'Goldvein Hydra': 'its ETB trigger fires and returns no event',
    'Harrier Strix': 'its ETB trigger opens a choice this check never answers',
    'Hellspur Brute': 'static ability only (QUERYx1): it emits no event for this check to see',
    'Hollow Marauder': 'its ETB trigger opens a choice this check never answers',
    'Honest Rutstein': 'its ETB trigger fires and returns no event',
    'Intrepid Stablemaster': 'activated ability only; this check activates nothing',
    'Inventive Wingsmith': 'its trigger waits for the end step, which this check does not stage',
    'Irascible Wolverine': 'its ETB trigger emits only IMPULSE_DRAW, which this check does not count',
    'Iron-Fist Pulverizer': 'its trigger waits for a spell being cast, which this check does not stage',
    'Jem Lightfoote, Sky Explorer': 'its trigger waits for the end step, which this check does not stage',
    'Kaervek, the Punisher': 'its crime trigger fires and returns no event',
    'Kambal, Profiteering Mayor': 'not implemented: setup returns no interceptor (engine gap: token-batch ETB triggers + token copy of opponent token not engine-tracked)',
    'Kellan, the Kid': 'not implemented: setup returns no interceptor (engine gap: zone-of-cast trigger + free-cast permission not engine-tracked)',
    'Kraum, Violent Cacophony': 'its trigger waits for a spell being cast, which this check does not stage',
    'Laughing Jasper Flint': 'its trigger waits for the upkeep, which this check does not stage',
    'Lilah, Undefeated Slickshot': 'not implemented: setup returns no interceptor (engine gap: prowess + alternative-resolution exile-to-plot not engine-tracked)',
    'Magebane Lizard': 'its trigger waits for a spell being cast, which this check does not stage',
    'Malcolm, the Eyes': 'its trigger waits for a spell being cast, which this check does not stage',
    'Nurturing Pixie': 'its ETB trigger opens a choice this check never answers',
    'Obeka, Splitter of Seconds': 'its trigger waits for damage being dealt, which this check does not stage',
    'Omenport Vigilante': 'static ability only (QUERYx1): it emits no event for this check to see',
    'Ornery Tumblewagg': 'its attack trigger opens a choice this check never answers',
    'Outcaster Greenblade': 'its ETB trigger fires and returns no event',
    'Outcaster Trailblazer': 'its ETB trigger emits only MANA_ADDED, which this check does not count',
    'Overzealous Muscle': 'its crime trigger fires and returns no event',
    'Peerless Ropemaster': 'its ETB trigger fires and returns no event',
    'Prairie Dog': 'its trigger waits for the end step, which this check does not stage',
    'Railway Brawler': 'its trigger waits for another permanent entering, which this check does not stage',
    'Rakdos, the Muscle': 'its trigger matches none of the ETB, saddle, crime, plot, attack or death events this check sends',
    'Rattleback Apothecary': 'its crime trigger emits only GRANT_KEYWORD, which this check does not count',
    'Raucous Entertainer': 'activated ability only; this check activates nothing',
    'Reckless Lackey': 'activated ability only; this check activates nothing',
    'Resilient Roadrunner': 'activated ability only; this check activates nothing',
    'Riku of Many Paths': 'not implemented: setup returns no interceptor (engine gap: modal-spell mode count not engine-tracked)',
    'Rodeo Pyromancers': 'its trigger waits for a spell being cast, which this check does not stage',
    'Rooftop Assassin': 'its ETB trigger fires and returns no event',
    'Ruthless Lawbringer': 'its ETB trigger fires and returns no event',
    'Satoru, the Infiltrator': 'its ETB trigger fires and returns no event (engine gap: detection of "wasn\'t cast or no mana was spent" not engine-tracked)',
    'Selvala, Eager Trailblazer': 'its trigger waits for a spell being cast, which this check does not stage',
    'Servant of the Stinger': 'its trigger waits for damage being dealt, which this check does not stage',
    'Shackle Slinger': 'its trigger waits for a spell being cast, which this check does not stage',
    'Shepherd of the Clouds': 'its ETB trigger fires and returns no event',
    'Silver Deputy': 'its ETB trigger fires and returns no event',
    'Slickshot Lockpicker': 'its ETB trigger fires and returns no event (engine gap: flashback grant to a graveyard card not engine-tracked)',
    'Slickshot Show-Off': 'its trigger waits for a spell being cast, which this check does not stage',
    'Slickshot Vault-Buster': 'static ability only (QUERYx1): it emits no event for this check to see',
    'Spinewoods Armadillo': 'its trigger matches none of the ETB, saddle, crime, plot, attack or death events this check sends',
    'Spring Splasher': 'its attack trigger opens a choice this check never answers',
    'Sterling Keykeeper': 'activated ability only; this check activates nothing',
    'Sterling Supplier': 'its ETB trigger opens a choice this check never answers',
    'Stingerback Terror': 'static ability only (QUERYx2): it emits no event for this check to see',
    'Stoic Sphinx': 'static ability only (QUERYx1): it emits no event for this check to see',
    'Taii Wakeen, Perfect Shot': 'its trigger matches none of the ETB, saddle, crime, plot, attack or death events this check sends',
    'Terror of the Peaks': 'its trigger waits for another permanent entering, which this check does not stage',
    'The Gitrog, Ravenous Ride': 'its trigger waits for damage being dealt, which this check does not stage',
    'Tinybones, the Pickpocket': 'its trigger waits for damage being dealt, which this check does not stage',
    'Tomb Trawler': 'activated ability only; this check activates nothing',
    'Unscrupulous Contractor': 'its ETB trigger opens a choice this check never answers',
    'Vengeful Townsfolk': 'its trigger waits for another creature dying, which this check does not stage',
    'Vial Smasher, Gleeful Grenadier': 'its trigger waits for another permanent entering, which this check does not stage',
    'Visage Bandit': 'its ETB trigger fires and returns no event (engine gap: enter-as-a-copy choice not modeled)',
    'Voracious Varmint': 'activated ability only; this check activates nothing',
    'Vraska, the Silencer': 'its trigger waits for another creature dying, which this check does not stage',
    'Wrangler of the Damned': 'its trigger waits for the end step, which this check does not stage',
    'Wylie Duke, Atiin Hero': 'its trigger matches none of the ETB, saddle, crime, plot, attack or death events this check sends',
}


def _setup_location(card_def) -> str:
    fn = inspect.unwrap(card_def.setup_interceptors)
    path = os.path.relpath(inspect.getsourcefile(fn), PROJECT_ROOT)
    return f"{path}:{inspect.getsourcelines(fn)[1]}"


def _card_param(name: str):
    if name in KNOWN_FAILURES:
        reason = f"{KNOWN_FAILURES[name]} ({_setup_location(OTJ_CARDS[name])})"
        return pytest.param(name, id=name, marks=pytest.mark.xfail(strict=True, reason=reason))
    return pytest.param(name, id=name)


@pytest.mark.parametrize("card_name", [
    _card_param(n) for n in sorted(OTJ_CARDS) if card_wires_setup(OTJ_CARDS[n])
])
def test_card_emits_an_effect(card_name: str):
    status, detail = run_card(card_name)
    if status == 'skip':
        pytest.skip(detail)
    assert status == 'pass', f"{card_name}: {status}: {detail}"
