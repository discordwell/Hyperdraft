#!/bin/bash
for i in $(seq 900); do [ -f "$1" ] && { cat "$1"; exit; }; sleep .2; done; echo timeout
