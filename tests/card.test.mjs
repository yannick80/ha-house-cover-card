// node --test tests/
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

globalThis.HTMLElement = class {};
globalThis.customElements = { get: () => undefined, define: () => {} };
globalThis.window = {};
globalThis.document = {};
const require = createRequire(import.meta.url);
const { model, positionsOf, POSITIONS } = require("../dist/house-cover-card.js");

const E = "cover.x";
const hass = (state, attributes, extra) => ({
  locale: { language: "de" },
  states: Object.assign({ [E]: { state, attributes: attributes || {} } }, extra || {}),
});

test("open, closed and in between", () => {
  assert.equal(model(hass("open", { current_position: 100 }), { entity: E }).value, "Offen");
  assert.equal(model(hass("closed", { current_position: 0 }), { entity: E }).value, "Geschlossen");
  assert.equal(model(hass("open", { current_position: 40 }), { entity: E }).value, "40 % offen");
});

test("without a position the state counts", () => {
  assert.equal(model(hass("closed"), { entity: E }).pos, 0);
  assert.equal(model(hass("open"), { entity: E }).pos, 100);
});

test("moving: text, and no favourite is marked", () => {
  const m = model(hass("closing", { current_position: 75 }), { entity: E });
  assert.equal(m.value, "Schließt …");
  assert.equal(m.moving, "closing");
  assert.ok(m.chips.every((c) => !c.active));
});

test("the favourite the shutter stands on is marked", () => {
  const m = model(hass("open", { current_position: 75 }), { entity: E });
  assert.deepEqual(m.chips.map((c) => c.label), ["Auf", "75 %", "25 %", "Zu"]);
  assert.deepEqual(m.chips.map((c) => c.active), [false, true, false, false]);
});

test("unavailable or missing", () => {
  const m = model(hass("unavailable", { current_position: 50 }), { entity: E });
  assert.equal(m.value, "Offline");
  assert.ok(m.gone && isNaN(m.pos));
  assert.ok(model({ locale: { language: "de" }, states: {} }, { entity: E }).gone);
});

test("name: config, then friendly name, then the default", () => {
  assert.equal(model(hass("open", { friendly_name: "Wohnzimmer" }), { entity: E, name: "Rollo" }).name, "Rollo");
  assert.equal(model(hass("open", { friendly_name: "Wohnzimmer" }), { entity: E }).name, "Wohnzimmer");
  assert.equal(model(hass("open"), { entity: E }).name, "Rollladen");
});

test("night comes from the sun", () => {
  assert.equal(model(hass("open", {}, { "sun.sun": { state: "below_horizon" } }), { entity: E }).night, true);
  assert.equal(model(hass("open", {}, { "sun.sun": { state: "above_horizon" } }), { entity: E }).night, false);
  assert.equal(model(hass("open"), { entity: E }).night, false);
});

test("positions: defaults, text, list, nonsense", () => {
  assert.deepEqual(positionsOf({}), POSITIONS);
  assert.deepEqual(positionsOf({ positions: "0, 50,100" }), [100, 50, 0]);
  assert.deepEqual(positionsOf({ positions: [20, 20, 130, "x", 80] }), [80, 20]);
  assert.deepEqual(positionsOf({ positions: [] }), []);
});
