from setuptools import setup
from mypyc.build import mypycify

setup(
    name='mypyc_output',
    ext_modules=mypycify(
        ['--ignore-missing-imports', '--disable-error-code=operator', '--disable-error-code=index', '--disable-error-code=union-attr', '--disable-error-code=misc', '--disable-error-code=arg-type', '--disable-error-code=call-overload', '--disable-error-code=assignment', '--disable-error-code=attr-defined', '--disable-error-code=var-annotated', '--disable-error-code=return-value', '--disable-error-code=func-returns-value', 'src/engine/minecraft_core.py', 'src/ai/minecraft/bot.py', 'src/ai/minecraft/oracle.py', 'src/ai/minecraft/oldbot.py', 'src/ai/minecraft/win.py'],
        opt_level="3",
        debug_level="1",
        strict_dunder_typing=False,
        log_trace=False,
    ),
)
