# AGENTS.md – ha-house-cover-card

Dashboard card for one roller shutter (`cover` entity): a small window whose
slats follow the position, next to it up / stop / down and a row of
favourite positions. Two rows high, as a tile card with one feature; one row
without the favourites. Distributed through HACS as a **Dashboard** (plugin)
repository. Sister project of ha-house-room-card, ha-house-waste-card and
ha-house-lights-card; same rules.

## Working agreement

- Work on a feature branch. Commit locally, never push. Push, tags on remotes
  and GitHub releases only on explicit request.
- Commit as the agent with the attribution trailers the session provides.
- Release = two commits: the change, then `vX.Y.Z -- <summary>` that bumps
  `VERSION` in `dist/house-cover-card.js` and moves the CHANGELOG entry from
  *Unreleased* to the new version. Annotated tag `vX.Y.Z` locally.
  The release workflow refuses a tag that does not match `VERSION`.
- Semver: feature = minor, fix = patch.
- TDD: every bug gets a regression test that fails on the old code (check it).
- Never claim "tested in Home Assistant" when only the node tests and a
  mocked browser ran.
- Never put entity IDs or addresses of a household into this repo.

## Project structure

```
dist/house-cover-card.js   the card (single file, no build step, no deps)
tests/card.test.mjs        node tests (minimal globals, no DOM)
hacs.json                  HACS metadata (filename, min. HA version)
.github/workflows/         validate.yml (HACS, syntax, tests), release.yml
docs/                      preview.html + render-previews.sh -> README images
README.md, CHANGELOG.md, LICENSE
```

## Card rules

- Whole file in `(function () { … })();`, syntax ≤ ES2019 (no `?.`, `??`,
  logical assignment, `.at()`, `replaceAll`, `replaceChildren`, `#private`,
  regex lookbehind).
- No `color-mix()` without a plain fallback directly before it; no flex/grid
  `gap`, no `inset`, no `aspect-ratio`. Transparent colours as `rgba()`: the
  Shelly wall displays drop the alpha of 8-digit hex.
- Registration guarded (`customElements.get`, `window.customCards` by type).
- Render errors are caught and shown in the card (`_safeUpdate`).
- The card calls only `cover.open_cover`, `cover.close_cover`,
  `cover.stop_cover` and `cover.set_cover_position`, each on a tap, for its
  own entity.
- The DOM is built once (`_build`) and painted in place (`_render`):
  replacing a pressed key would swallow the tap. It is rebuilt only when the
  favourite positions or the language change.
- The card is at most two rows (120 px) high; nothing may wrap or grow it.
  Below 100 px, or without favourites, it switches to the one-row layout.
- Positions are Home Assistant's: 100 = open, 0 = closed.
- All logic (`model`, `positionsOf`) is DOM-free and exported through the
  test hook.
- Colours are `--cc-*` variables in `STYLE`. The defaults are the quiet ones
  for a dark theme; brighter ones for a light theme
  (`hass.themes.darkMode === false`).
- The editor is `getConfigForm` (HA builds the form); no own editor element.

## Tests

```sh
ELECTRON_RUN_AS_NODE=1 "/Applications/Visual Studio Code.app/Contents/MacOS/Code" --test tests/*.mjs
```

Visual check: `docs/preview.html` with a mocked `ha-card`, dark and light
(launch entry `house-cover-preview`, port 8805). The keys work there.
