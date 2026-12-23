from setuptools import setup
from mypyc.build import mypycify

setup(
    name='mypyc_output',
    ext_modules=mypycify(
        ['--ignore-missing-imports', '--disable-error-code=operator', '--disable-error-code=index', '--disable-error-code=union-attr', '--disable-error-code=misc', '--disable-error-code=arg-type', '--disable-error-code=call-overload', '--disable-error-code=assignment', '--disable-error-code=attr-defined', '--disable-error-code=var-annotated', '--disable-error-code=return-value', '--disable-error-code=func-returns-value', '--disable-error-code=name-defined', '--disable-error-code=no-redef', '--disable-error-code=valid-type', '--disable-error-code=dict-item', '--disable-error-code=list-item', '--disable-error-code=return', '--disable-error-code=has-type', '--disable-error-code=type-arg', '--disable-error-code=override', '--disable-error-code=typeddict-item', 'src/engine/queries.py', 'src/engine/steady.py', 'src/engine/mana.py'],
        opt_level="3",
        debug_level="1",
        strict_dunder_typing=False,
        log_trace=False,
    ),
)
