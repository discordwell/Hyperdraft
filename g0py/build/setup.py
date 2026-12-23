from setuptools import setup
from mypyc.build import mypycify

setup(
    name='mypyc_output',
    ext_modules=mypycify(
        ['--cache-dir=/dev/null', '--ignore-missing-imports', '--disable-error-code=operator', '--disable-error-code=index', '--disable-error-code=union-attr', '--disable-error-code=misc', '--disable-error-code=arg-type', '--disable-error-code=call-overload', '--disable-error-code=assignment', '--disable-error-code=attr-defined', '--disable-error-code=var-annotated', '--disable-error-code=return-value', '--disable-error-code=func-returns-value', 'src/engine/yugioh_core.py', 'src/ai/yugioh/sense.py', 'src/ai/yugioh/judge.py', 'src/ai/yugioh/win.py', 'src/ai/yugioh/bot.py'],
        opt_level="3",
        debug_level="1",
        strict_dunder_typing=False,
        log_trace=False,
    ),
)
