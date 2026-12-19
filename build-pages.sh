#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUTPUT_DIR="$ROOT_DIR/dist"

rm -rf "$OUTPUT_DIR"
mkdir -p "$OUTPUT_DIR"

# Only publish files required by the browser game.
# Keep README, docs, and development files out of the public deployment.
cp "$ROOT_DIR/index.html" "$ROOT_DIR/styles.css" "$OUTPUT_DIR/"
cp "$ROOT_DIR/app.js" "$ROOT_DIR/avatar.js" "$ROOT_DIR/weekly.js" \
  "$ROOT_DIR/weekend.js" "$ROOT_DIR/startup.js" "$ROOT_DIR/equipment.js" \
  "$ROOT_DIR/elements.js" "$OUTPUT_DIR/"

echo "LIFE QUEST Pages bundle created at: $OUTPUT_DIR"
