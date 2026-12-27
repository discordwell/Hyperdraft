import sys, os; sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.expanduser("~/lab/dep15"))
import pytest
from src.ai.depths import think
import even
think.weighed = even.old_w
sys.exit(pytest.main(["-q", "-p", "no:cacheprovider", "tests/table/test_depths.py", "-k", "next_to_nothing"]))
