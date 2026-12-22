from setuptools import setup
from mypyc.build import mypycify

setup(
    name='mypyc_output',
    ext_modules=mypycify(
        ['src/engine/pokemon_core.py', 'src/ai/pokemon/value.py', 'src/ai/pokemon/policy.py', 'src/ai/pokemon/think.py'],
        opt_level="3",
        debug_level="1",
        strict_dunder_typing=False,
        log_trace=False,
    ),
)
