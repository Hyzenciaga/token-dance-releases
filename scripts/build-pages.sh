#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
# Use a fresh output directory so retired videos can't leak into a new deployment.
out=${1:-_site}
mkdir "$out"
mkdir -p "$out/app/site" "$out/films/assets" "$out/fonts" "$out/media"
cp site/redirect.html "$out/index.html"
cp -R index.html images "$out/app/"
cp -R site/*.js site/*.css site/content site/fonts site/media "$out/app/site/"

cp site/film/index.html site/film/*.css site/film/*.js "$out/films/"
cp site/fonts/dm-sans.* "$out/fonts/"
cp site/media/mark.png "$out/media/"
# Only the two programme posters for Afterimage are public while it is in production.
cp site/film/assets/{paper*,breeze*.jpg,tide*,sea.svg,glass*-print.jpg,blue-hour.webp,contact.mp3,serif-italic.woff2,instrument-serif.LICENSE} "$out/films/assets/"
