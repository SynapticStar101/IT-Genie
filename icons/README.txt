ICONS FOLDER
============

icon.svg       — Vector icon (auto-scales for all sizes, used as favicon)
icon-192.png   — 192×192 PNG (required for PWA / Android home screen)
icon-512.png   — 512×512 PNG (required for PWA splash screen / app stores)
og-preview.png — 1200×630 PNG (Open Graph preview image for social sharing)

TO GENERATE PNG ICONS FROM THE SVG:
------------------------------------
Option 1 — Squoosh (free, browser-based):
  https://squoosh.app — drag icon.svg, resize to 192×192, save as PNG

Option 2 — Favicon.io (easiest):
  https://favicon.io/favicon-converter/ — upload icon.svg, download the pack

Option 3 — Node/CLI (if you have sharp or inkscape):
  npx sharp-cli -i icon.svg -o icon-192.png --width 192 --height 192
  npx sharp-cli -i icon.svg -o icon-512.png --width 512 --height 512

Option 4 — Figma / Adobe XD / Illustrator:
  Open icon.svg, export as PNG at 192×192 and 512×512

FOR AZURE STATIC WEB APPS:
---------------------------
All icon files are cached aggressively (1 year) by staticwebapp.config.json.
After updating icons, bump the version in sw.js (CACHE_NAME = 'it-genie-v2')
to force browsers to pick up the new icons.

NOTE: The app functions correctly without PNG icons — the SVG is used as
the primary favicon. PNG icons are needed only for PWA installation on
devices that don't support SVG icons (older Android devices).
