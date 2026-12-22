"""the tests of test_win.py with win.py as it was before the last mend"""
import sys, importlib.util, os
os.chdir('~/wt/clankers'); sys.path.insert(0, '~/wt/clankers')
import src.ai.clankers
sp = importlib.util.spec_from_file_location('src.ai.clankers.win', '~/lab/clankers-sure/oldwin/win_before.py'); m = importlib.util.module_from_spec(sp); sys.modules['src.ai.clankers.win'] = m; sp.loader.exec_module(m); src.ai.clankers.win = m
import pytest
sys.exit(pytest.main(['-q', '-p', 'no:cacheprovider', 'tests/clankers/test_win.py', '--tb=line']))
