# Tian AI Lab

The public lab is a static site. It has no server build, credentials, analytics or hosted model dependency. Serve the repository root over HTTP. Product links also work when the site is mounted under a directory with a trailing slash.

```sh
python3 -m http.server 3313 --bind 127.0.0.1
```

Use `/?lang=zh` or `/?lang=en`. Existing links to `#/tools`, `#/tools/phone`, `#/tools/sports`, `#/tools/access`, `#/tools/voice`, `#/tools/music`, `#/about`, `/en/` and `/hunt/` remain valid. Keep the independent noindex game outside the public directory.

## Verify a change

With a recent Node.js runtime, these checks have no package install step.

```sh
node scripts/csp.mjs
node --test tests/*.test.mjs
node --check en/demo.js
node --check hunt/app.js
node --check hunt/atlas.js
node --check hunt/game.js
git diff --check
```

The landing page is deliberately self-contained. Its nine modules define the UI helpers, catalog, five tools, router and embedded configuration. After reviewing edits to inline scripts, run `node scripts/csp.mjs --write`, then rerun the checks above. Do not add unrestricted script sources to work around a mismatch.

The first stop for a visitor is the live reviewer, comparison or ear exercise. The interactive directory uses the same descriptions and limits as the full tools. To update a tool, edit its name, summary and limits in the final configuration and its bilingual keywords in `TL_home`. Keep the independent applications in `extras()` aligned with their actual behavior. The theme preference is separate from saved practice. The directory query and illustrative project choices remain in memory.

## Data boundaries

The five practice tools accept fictional inputs. Their versioned local state uses `tian.lab.site.state`. Backup files contain unencrypted typed text and exclude separate applications. Restore requires a valid file and confirmation. Existing state stays untouched when the file is invalid. If a second tab saves newer practice, download changes before reloading. Never use real client data.

Showing Notes retains only example selections and display state within a tab. LoopQuest stores the latest game and ratings locally. It requests map tiles for the visible area and requires confirmation before sending search text to the place provider. Location is optional. Share links contain coordinates. Do not put real locations, private links or personal records in test fixtures, issues or screenshots.

## Link previews

The three public entry pages advertise separate 1200 × 630 PNGs in `cards/`. The image URLs and canonical addresses are constants. The cards never read a draft, local storage, a game or a location. An actual game invitation may still include a location in its URL. Review the link before sharing.

The application runs without loading the images. To update the artwork, edit `scripts/social-cards.mjs` and run `node scripts/social-cards.mjs` with Inkscape 1.4, Liberation Sans and Noto Sans CJK SC installed. This optional export uses the existing fox mascot. Review the generated files, the image descriptions and all three pages before committing. No export tools are required in production.

## Release

Review changes on a feature branch. Keep CNAME, .nojekyll, content security policy, existing indexed routes, local storage keys and game URL formats intact. Test the feature branch in both languages, including a narrow phone and a keyboard session. Submit for owner review before publishing. For rollback, revert the relevant commits newest first in a separate review branch, rerun checks and verify the served edition after the approved release. Do not delete stored user progress.
