"""
Hyperdraft AI System

A modular AI system for playing MTG-style games.
Supports multiple strategies (aggro, control, midrange, ultra) and difficulty levels.

Strategy Layers:
- Hard AI uses programmatic layer scoring
- Ultra AI uses LLM-guided decisions with full layer context

A part is read when somebody first asks for it: every game's port lives below this package, and most need none of these.
"""

from importlib import import_module

_PARTS = {
    'engine': ('AIEngine',),
    'evaluator': ('BoardEvaluator',),
    'heuristics': ('Heuristics',),
    'benchmark': ('AIBenchmarkRun',),
    'benchmark_scenarios': ('ScenarioResult', 'run_fixed_decision_benchmark'),
    'strategy_pass': ('DEFAULT_DECK_SPECS', 'run_strategy_pass_report'),
    'tracing': ('AITraceRecorder', 'DecisionTraceEvent'),
    'reactive': ('ReactiveEvaluator', 'ReactiveContext', 'StackThreatAssessment', 'CombatCreatureInfo'),
    'strategies': ('AIStrategy', 'AggroStrategy', 'ControlStrategy', 'MidrangeStrategy', 'UltraStrategy'),
    'llm': (),
    'layers': (),
}
_HOME = {name: part for part, names in _PARTS.items() for name in names}

__all__ = [*_HOME, 'llm', 'layers']


def __getattr__(name: str):
    if name in _PARTS:
        return import_module(f'.{name}', __name__)
    if name in _HOME:
        return globals().setdefault(name, getattr(import_module(f'.{_HOME[name]}', __name__), name))
    raise AttributeError(f'module {__name__!r} has no attribute {name!r}')
