#!/bin/bash
python3 -m venv /tmp/dcv && /tmp/dcv/bin/pip -q install mypy==2.5.0 setuptools 2>&1 | tail -1
. /tmp/dcv/bin/activate; rm -rf /tmp/dc; mkdir -p /tmp/dc; nice python scripts/compile_cores.py /tmp/dc draft 2>&1 | grep -E "error|compiled|Error" | head; find /tmp/dc -name "*.so" | wc -l
