<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=yannick80&repository=ha-house-cover-card&category=plugin">
    <img alt="Open in the Home Assistant Marketplace" src="https://my.home-assistant.io/badges/marketplace_repository.svg"/>
  </a>
</p>
<p align="center">
  <a href="https://github.com/yannick80/ha-house-cover-card/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/yannick80/ha-house-cover-card?label=release"/></a>
  <a href="https://www.home-assistant.io"><img alt="HA 2024.12+" src="https://img.shields.io/badge/HA-2024.12%2B-blue.svg"/></a>
  <a href="https://github.com/yannick80/ha-house-cover-card/actions/workflows/validate.yml"><img alt="Validate" src="https://img.shields.io/github/actions/workflow/status/yannick80/ha-house-cover-card/validate.yml?branch=main&label=validate"/></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/yannick80/ha-house-cover-card.svg"/></a>
</p>

# House Cover Card

A Home Assistant dashboard card for one roller shutter: a small window whose slats follow the position, with keys for up, stop and down and a row of favourite positions. It is two rows high, the same as a tile card with one feature, and made for a small wall panel in a room.

<img alt="The card in seven states, dark theme" src="docs/preview.png" width="492"/>

## What the card shows

- **The window:** the slats come down as far as the shutter is closed and move when the position changes. Behind them is a day or a night sky, taken from `sun.sun`.
- **The state:** *Open*, *Closed*, *40 % open*, *Opening …*, *Closing …* or *Offline*.
- **Up, stop, down:** the stop key is highlighted while the shutter is moving.
- **Favourite positions:** by default *Open*, *75 %*, *25 %* and *Closed*. The one the shutter stands on is highlighted.

A tap on the window or the text opens the entity's own dialog.

With `positions: []` the card leaves out the favourites and is one row high, as a plain tile card.

In a dark theme the window uses quiet colours, so that it does not glare on a display in a dark room. A light theme gets brighter ones:

<img alt="The card in a light theme" src="docs/preview-light.png" width="492"/>

Deutsch:

<img alt="Die Karte auf Deutsch" src="docs/preview-de.png" width="492"/>

## Before you start

- Home Assistant 2024.12 or newer.
- A `cover` entity that can open, close, stop and move to a position. Positions are Home Assistant's: 100 % is open, 0 % is closed.
- *Opening …* and *Closing …* appear only if the integration reports these states.

<!-- ha-marketplace:exclude-start -->
## Installation

### Home Assistant 2026.11 and newer (Marketplace)

[![Open Marketplace repository on My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=yannick80&repository=ha-house-cover-card&category=plugin)

Or go to **Settings** > **Marketplace** > **Add from link**, enter `https://github.com/yannick80/ha-house-cover-card` (type **Dashboard**), install, and reload the browser.

### Home Assistant 2026.10 and older (HACS)

[![Open in HACS on My Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=yannick80&repository=ha-house-cover-card&category=plugin)

In HACS, add `https://github.com/yannick80/ha-house-cover-card` as a custom repository of type **Dashboard**, download it, and reload the browser.

### Manual installation

1. Copy `house-cover-card.js` to `config/www/`.
2. Under **Settings** > **Dashboards** > three dots > **Resources**, add `/local/house-cover-card.js?v=0.1.0` as **JavaScript module**.
3. Reload the browser. Raise the `?v=` number after each update.
<!-- ha-marketplace:exclude-end -->

## Add the card

Edit the dashboard, **Add card**, search for "House Cover", and pick the shutter. Or as YAML:

```yaml
type: custom:house-cover-card
entity: cover.living_room
```

In a sections view the card takes the full width and two rows.

## Options

| Option | Default | Meaning |
|---|---|---|
| `entity` | required | `cover` entity of the shutter |
| `name` | the entity's name | Name shown above the state |
| `positions` | `100, 75, 25, 0` | Favourite positions in % open, as a list or comma separated. `[]` for none (one row) |
| `sun` | `sun.sun` | Entity that decides between the day and the night sky |

## Troubleshooting & FAQ

**The name is cut off.** Set a shorter `name`.

**The slats do not move after a tap.** The card shows the position the entity reports. Check under **Developer tools** > **States** whether `current_position` changes.

**No favourite is highlighted.** The shutter stands on none of them, or it is moving.

**"Offline".** The entity is unavailable or does not exist.

**The card shows the old version.** Reload with the cache cleared. The browser console shows `house-cover-card x.y.z`.

## For developers

One plain JavaScript file, `dist/house-cover-card.js`, no build step or dependencies. Tests need only Node.js 22: `node --test tests/*.mjs`. Preview images: `sh docs/render-previews.sh` (Google Chrome and Python 3). See [AGENTS.md](AGENTS.md) and [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE)
