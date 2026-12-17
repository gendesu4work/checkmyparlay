#!/usr/bin/env bash
# Builds stats/index.html: the same app as index.html, served at /stats so it starts in stats-only mode
# (no bet slip, picks, odds or Pro upsells; see "statsmode" in index.html). Run after every index.html change.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p stats
sed '0,/<head>/s//<head>\n<base href="\/">/' index.html > stats/index.html
echo "stats/index.html rebuilt"
