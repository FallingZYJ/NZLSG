#!/bin/bash

# Script to package the CiteRight browser extension

# Ensure we're in the extension directory
cd "$(dirname "$0")"

# Create dist directory if it doesn't exist
mkdir -p dist

# Define output filename
ZIPFILE="dist/citeright-extension.zip"

# Remove existing zip file if it exists
if [ -f "$ZIPFILE" ]; then
  rm "$ZIPFILE"
fi

# Create the zip file with all necessary extension files
zip -r "$ZIPFILE" \
  manifest.json \
  popup.html \
  popup.css \
  popup.js \
  background.js \
  content.js \
  README.md \
  icons/*.png \
  icons/*.svg

echo "Extension packaged successfully at $ZIPFILE"