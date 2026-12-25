from setuptools import setup
from mypyc.build import mypycify

setup(
    name='mypyc_output',
    ext_modules=mypycify(
        ['--disable-error-code=assignment', '--disable-error-code=misc', '--disable-error-code=return-value', '--disable-error-code=index', '--disable-error-code=operator', '--disable-error-code=arg-type', '--disable-error-code=call-overload', 'tiny.py'],
        opt_level="3",
        debug_level="1",
        strict_dunder_typing=False,
        log_trace=False,
    ),
)
