/* House Cover Card – a roller shutter as a small window: the slats follow the
   position, next to it up / stop / down and a row of favourite positions.
   Two rows high (as a tile with one feature), one row without the favourites.
   Syntax <= ES2019. */
(function () {
"use strict";
const CARD = "house-cover-card";
const VERSION = "0.0.0";
const POSITIONS = [100, 75, 25, 0]; // % open, as Home Assistant's own favourites
const COMPACT_BELOW = 100; // px card height under which the favourites are left out

const STRINGS = {
  de: {
    name: "Rollladen", open: "Offen", closed: "Geschlossen", part: "{v} % offen", opening: "Öffnet …", closing: "Schließt …",
    offline: "Offline", up: "Öffnen", stop: "Stopp", down: "Schließen", chipOpen: "Auf", chipClosed: "Zu",
    form: { entity: "Rollladen", name: "Name", positions: "Positionen (% offen, mit Komma getrennt)", sun: "Sonne für Tag/Nacht im Fenster" },
  },
  en: {
    name: "Shutter", open: "Open", closed: "Closed", part: "{v} % open", opening: "Opening …", closing: "Closing …",
    offline: "Offline", up: "Open", stop: "Stop", down: "Close", chipOpen: "Open", chipClosed: "Closed",
    form: { entity: "Shutter", name: "Name", positions: "Positions (% open, comma separated)", sun: "Sun entity for day/night in the window" },
  },
};

function langOf(hass) {
  const l = (hass && ((hass.locale && hass.locale.language) || hass.language)) || "en";
  return String(l).toLowerCase();
}
function strings(hass) {
  return STRINGS[langOf(hass).split("-")[0]] || STRINGS.en;
}
function number(v) {
  const n = v === null || v === undefined || v === "" ? NaN : Number(v);
  return isFinite(n) ? n : NaN;
}
// "100, 50,0" or [100, 50, 0] -> [100, 50, 0]; nothing given -> the defaults
function positionsOf(config) {
  const raw = config.positions;
  if (raw === undefined || raw === null) return POSITIONS;
  const list = Array.isArray(raw) ? raw : String(raw).split(",");
  const out = [];
  list.forEach((p) => {
    const n = number(typeof p === "string" ? p.trim() : p);
    if (!isNaN(n) && n >= 0 && n <= 100 && out.indexOf(Math.round(n)) < 0) out.push(Math.round(n));
  });
  return out.sort((a, b) => b - a);
}

// What the card shows, from the states alone
function model(hass, config) {
  const t = strings(hass);
  const st = hass.states[config.entity];
  const ok = !!st && st.state !== "unavailable" && st.state !== "unknown";
  const a = (st && st.attributes) || {};
  let pos = number(a.current_position);
  if (isNaN(pos) && ok) pos = st.state === "closed" ? 0 : st.state === "open" ? 100 : NaN;
  if (!isNaN(pos)) pos = Math.max(0, Math.min(100, Math.round(pos)));
  const moving = ok && (st.state === "opening" || st.state === "closing") ? st.state : "";
  const sun = hass.states[config.sun || "sun.sun"];
  return {
    name: config.name || a.friendly_name || t.name,
    value: !ok ? t.offline : moving ? t[moving] : isNaN(pos) ? "–" : pos === 100 ? t.open : pos === 0 ? t.closed : t.part.replace("{v}", String(pos)),
    pos: ok ? pos : NaN,
    moving,
    gone: !ok,
    night: !!sun && sun.state === "below_horizon",
    chips: positionsOf(config).map((p) => ({
      pos: p,
      label: p === 100 ? t.chipOpen : p === 0 ? t.chipClosed : p + " %",
      active: ok && !moving && pos === p,
    })),
  };
}

const STYLE = `
  :host { display: block; height: 100%; }
  ha-card {
    --cc-text: var(--primary-text-color, #e1e1e1);
    --cc-muted: var(--secondary-text-color, #9b9b9b);
    --cc-accent: var(--primary-color, #03a9f4);
    --cc-key: rgba(127, 127, 127, 0.16);
    --cc-press: rgba(127, 127, 127, 0.34);
    /* dark theme: the window stays as quiet as the keys next to it */
    --cc-frame: #5d636b;
    --cc-slat: #40454c;
    --cc-slat-line: #2a2e33;
    --cc-rail: #737a83;
    --cc-day: linear-gradient(#1f4a78, #4a7ba8);
    --cc-night: linear-gradient(#050a1c, #172244);
    --cc-sun: #d9c56a;
    --cc-sun-glow: rgba(217, 197, 106, 0.35);
    --cc-moon: #aab2c8;
    --cc-moon-shade: #7f88a1;
    height: 100%; min-height: 56px; box-sizing: border-box; overflow: hidden;
    display: flex; align-items: stretch; padding: 10px; color: var(--cc-text);
  }
  ha-card.light {
    --cc-frame: #9aa3ad; --cc-slat: #eceef0; --cc-slat-line: #c3c8ce; --cc-rail: #7d858e;
    --cc-day: linear-gradient(#5aa9ee, #cfe8ff); --cc-night: linear-gradient(#0a1330, #2b3c6b);
    --cc-sun: #fff3b0; --cc-sun-glow: rgba(255, 243, 176, 0.7); --cc-moon: #e8ecf5; --cc-moon-shade: #b9c1d6;
  }
  ha-card.hint { display: block; padding: 16px; font-size: 14px; color: var(--cc-muted); height: auto; }
  button {
    font: inherit; color: inherit; margin: 0; padding: 0; border: none; background: transparent; cursor: pointer;
    touch-action: manipulation; -webkit-tap-highlight-color: transparent; min-width: 0;
  }
  button:focus { outline: none; }
  button:focus-visible { outline: 2px solid #42a5f5; outline-offset: 1px; }
  button > * { pointer-events: none; }

  /* the window: sky behind, the slats come down over it */
  .win {
    flex: 0 0 78px; width: 78px; margin-right: 12px;
    position: relative; overflow: hidden; box-sizing: border-box; border-radius: 7px;
    border: 3px solid var(--cc-frame); border-top-width: 7px; /* the top bar is the shutter box */
    background: var(--cc-day);
  }
  .win.night { background: var(--cc-night); }
  .win.gone { background: var(--cc-key); }
  .win .sky, .win .bars, .win .slats { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
  .win .sky::before { /* sun or moon */
    content: ""; position: absolute; right: 11px; top: 12px; width: 15px; height: 15px; border-radius: 50%;
    background: var(--cc-sun); box-shadow: 0 0 8px 2px var(--cc-sun-glow);
  }
  .win.night .sky::before { background: var(--cc-moon); box-shadow: inset -3px -2px 0 0 var(--cc-moon-shade); }
  .win.gone .sky { display: none; }
  .win .bars::before { content: ""; position: absolute; left: 50%; top: 0; width: 2px; height: 100%; margin-left: -1px; background: var(--cc-frame); }
  .win .slats {
    background: repeating-linear-gradient(var(--cc-slat) 0, var(--cc-slat) 5px, var(--cc-slat-line) 5px, var(--cc-slat-line) 6px);
    border-bottom: 3px solid var(--cc-rail); box-sizing: border-box;
    transform: translateY(-100%); transition: transform 1.2s ease-in-out; will-change: transform;
  }
  .win.gone .slats { display: none; }

  .info { display: flex; flex-direction: column; justify-content: center; align-items: flex-start; text-align: left; align-self: stretch; border-radius: 9px; }
  .info:active { background: var(--cc-key); }
  .main { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; }
  .top { flex: 1 1 0; display: flex; align-items: stretch; min-height: 0; }
  .top .info { flex: 1 1 auto; margin-right: 2px; }
  .n { font-size: 12px; line-height: 1.35; font-weight: 500; color: var(--cc-muted); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .v { font-size: 22px; line-height: 1.15; font-weight: 300; letter-spacing: -0.3px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .gone .v { color: var(--cc-muted); }
  .keys { display: flex; flex: 0 0 auto; }
  .key { width: 46px; margin-left: 6px; border-radius: 12px; background: var(--cc-key); display: flex; align-items: center; justify-content: center; }
  .key svg { width: 22px; height: 22px; fill: currentColor; }
  .key:active, .chip:active { background: var(--cc-press); }
  .key.on { background: var(--cc-accent); color: #fff; }
  .chips { flex: 1 1 0; display: flex; min-height: 0; margin-top: 8px; }
  .chip + .chip { margin-left: 6px; }
  .chip { flex: 1 1 0; border-radius: 12px; background: var(--cc-key); font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; }
  .chip.on { background: var(--cc-accent); color: #fff; }

  /* one row: no favourites, everything on one line */
  ha-card.compact { padding: 6px 8px; }
  ha-card.compact .win { flex-basis: 36px; width: 36px; margin-right: 10px; border-width: 2px; border-top-width: 5px; border-radius: 5px; }
  ha-card.compact .sky::before { right: 5px; top: 5px; width: 8px; height: 8px; box-shadow: none; }
  ha-card.compact .chips { display: none; }
  ha-card.compact .v { font-size: 18px; }
  ha-card.compact .key { width: 44px; border-radius: 10px; }
`;

const ICONS = {
  up: "M13 20h-2V8l-5.5 5.5-1.42-1.42L12 4.16l7.92 7.92-1.42 1.42L13 8v12z",
  stop: "M18 18H6V6h12v12z",
  down: "M11 4h2v12l5.5-5.5 1.42 1.42L12 19.84l-7.92-7.92L5.5 10.5 11 16V4z",
};

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function icon(path) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", path);
  svg.appendChild(p);
  return svg;
}
function setText(e, s) {
  if (e.textContent !== s) e.textContent = s;
}
function setClass(e, s) {
  if (e.className !== s) e.className = s;
}

class HouseCoverCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._layout = null;
    this._compact = false;
  }
  static getStubConfig(hass) {
    const id = Object.keys((hass && hass.states) || {}).filter((i) => i.indexOf("cover.") === 0)[0];
    return id ? { entity: id } : {};
  }
  static getConfigForm() {
    return {
      schema: [
        { name: "entity", required: true, selector: { entity: { filter: [{ domain: "cover" }] } } },
        { name: "name", selector: { text: {} } },
        { name: "positions", selector: { text: {} } },
        { name: "sun", selector: { entity: { filter: [{ domain: "sun" }] } } },
      ],
      computeLabel: (s, hass) => strings(hass).form[s.name],
    };
  }
  setConfig(config) {
    if (!config.entity || String(config.entity).indexOf("cover.") !== 0) throw new Error("'entity' must be a cover entity");
    this._config = config;
    this._layout = null;
    if (this._hass) this._safeUpdate();
  }
  set hass(hass) {
    this._hass = hass;
    if (this._config) this._safeUpdate();
  }
  connectedCallback() {
    if (typeof ResizeObserver === "undefined" || this._ro) return;
    this._ro = new ResizeObserver(() => this._measure());
    this._ro.observe(this);
  }
  disconnectedCallback() {
    if (this._ro) this._ro.disconnect();
    this._ro = null;
  }
  _measure() {
    const h = this.clientHeight;
    const compact = h > 0 && h < COMPACT_BELOW;
    if (compact === this._compact) return;
    this._compact = compact;
    if (this._hass && this._config) this._safeUpdate();
  }
  // A render error is shown in the card instead of leaving it empty
  _safeUpdate() {
    try {
      this._render();
    } catch (err) {
      console.error(CARD, err);
      this._layout = null;
      const root = this.shadowRoot;
      root.textContent = "";
      root.appendChild(el("style", "", STYLE));
      root.appendChild(el("ha-card", "hint", `${CARD}: ${err && err.message ? err.message : err}`));
    }
  }
  _rows() {
    return positionsOf(this._config || {}).length ? 2 : 1;
  }
  getCardSize() { return this._rows(); }
  getGridOptions() { return { columns: "full", rows: this._rows(), min_columns: 6, min_rows: 1 }; }

  _moreInfo() {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: this._config.entity }, bubbles: true, composed: true }));
  }
  _call(service, data) {
    this._hass.callService("cover", service, Object.assign({ entity_id: this._config.entity }, data || {}));
  }
  // The DOM is built once and painted in place: replacing a pressed key would swallow the tap
  _build(data) {
    const t = strings(this._hass);
    const root = this.shadowRoot;
    root.textContent = "";
    root.appendChild(el("style", "", STYLE));
    const card = root.appendChild(el("ha-card"));
    const d = (this._dom = { card, chips: [] });

    d.win = card.appendChild(el("button", "win"));
    d.win.type = "button";
    d.win.appendChild(el("div", "sky"));
    d.win.appendChild(el("div", "bars"));
    d.slats = d.win.appendChild(el("div", "slats"));
    d.win.addEventListener("click", () => this._moreInfo());

    const main = card.appendChild(el("div", "main"));
    const top = main.appendChild(el("div", "top"));
    d.info = top.appendChild(el("button", "info"));
    d.info.type = "button";
    d.n = d.info.appendChild(el("div", "n"));
    d.v = d.info.appendChild(el("div", "v"));
    d.info.addEventListener("click", () => this._moreInfo());
    const keys = top.appendChild(el("div", "keys"));
    const key = (name, service) => {
      const b = keys.appendChild(el("button", "key"));
      b.type = "button";
      b.setAttribute("aria-label", t[name]);
      b.appendChild(icon(ICONS[name]));
      b.addEventListener("click", () => this._call(service));
      return b;
    };
    key("up", "open_cover");
    d.stop = key("stop", "stop_cover");
    key("down", "close_cover");

    if (data.chips.length) {
      const chips = main.appendChild(el("div", "chips"));
      data.chips.forEach((c) => {
        const b = chips.appendChild(el("button", "chip", c.label));
        b.type = "button";
        b.addEventListener("click", () => this._call("set_cover_position", { position: c.pos }));
        d.chips.push(b);
      });
    }
  }
  _render() {
    const hass = this._hass;
    const data = model(hass, this._config);
    const layout = JSON.stringify([data.chips.map((c) => c.label), langOf(hass)]);
    if (layout !== this._layout) {
      this._build(data);
      this._layout = layout;
    }
    const d = this._dom;
    const light = hass.themes && hass.themes.darkMode === false;
    const compact = this._compact || !data.chips.length;
    setClass(d.card, (light ? "light" : "") + (compact ? " compact" : ""));
    setClass(d.win, "win" + (data.gone ? " gone" : data.night ? " night" : ""));
    d.win.setAttribute("aria-label", `${data.name} ${data.value}`);
    // 100 % open = slats pushed all the way up; a sliver stays visible so the rail shows
    const shift = isNaN(data.pos) ? 100 : Math.min(96, data.pos);
    const tr = `translateY(-${shift}%)`;
    if (d.slats.style.transform !== tr) d.slats.style.transform = tr;
    setText(d.n, data.name);
    setText(d.v, data.value);
    setClass(d.info, "info" + (data.gone ? " gone" : ""));
    setClass(d.stop, "key" + (data.moving ? " on" : ""));
    data.chips.forEach((c, i) => setClass(d.chips[i], "chip" + (c.active ? " on" : "")));
  }
}

if (!customElements.get(CARD)) customElements.define(CARD, HouseCoverCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === CARD)) {
  window.customCards.push({ type: CARD, name: "House Cover Card", description: "A roller shutter as a small window with up / stop / down and favourite positions", preview: true, documentationURL: "https://github.com/yannick80/ha-house-cover-card" });
}
console.info(`%c ${CARD} %c ${VERSION} `, "color:#fff;background:#555;font-weight:700", "color:#555;background:#eee");

// Test hook: only active when evaluated with a CommonJS-style `module` (node tests)
if (typeof module !== "undefined" && module && module.exports) module.exports = { HouseCoverCard, model, positionsOf, STRINGS, POSITIONS };
})();
