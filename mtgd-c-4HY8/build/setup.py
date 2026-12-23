from setuptools import setup
from mypyc.build import mypycify

setup(
    name='mypyc_output',
    ext_modules=mypycify(
        ['--ignore-missing-imports', '--follow-imports=skip', '--check-untyped-defs', '--disable-error-code=operator', '--disable-error-code=index', '--disable-error-code=union-attr', '--disable-error-code=misc', '--disable-error-code=arg-type', '--disable-error-code=call-overload', '--disable-error-code=assignment', '--disable-error-code=attr-defined', '--disable-error-code=var-annotated', '--disable-error-code=return-value', '--disable-error-code=func-returns-value', '--disable-error-code=name-defined', '--disable-error-code=list-item', '--disable-error-code=return', '--disable-error-code=dict-item', '--disable-error-code=no-redef', 'src/engine/cast_permission.py'],
        opt_level="3",
        debug_level="1",
        strict_dunder_typing=False,
        log_trace=False,
    ),
)
