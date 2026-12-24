// The holiday look: on until the end of its last day, off with the switch, and ?festive= overrides both.

import assert from "node:assert/strict";
import test from "node:test";
import { festiveActive } from "../site/festive.js";

const on = { on: true, until: "2026-12-31" };

test("the holiday look shows until the end of its last day, then stops by itself", () => {
  assert.equal(festiveActive(new Date(2026, 11, 24, 12), on), true);
  assert.equal(festiveActive(new Date(2026, 11, 31, 23, 59), on), true);
  assert.equal(festiveActive(new Date(2027, 0, 1, 0, 0), on), false);
});

test("the site switch turns it off, and ?festive= overrides the switch and the date for a preview", () => {
  const christmas = new Date(2026, 11, 25);
  assert.equal(festiveActive(christmas, { ...on, on: false }), false);
  assert.equal(festiveActive(christmas, { ...on, on: false }, "?festive=on"), true);
  assert.equal(festiveActive(christmas, on, "?festive=off"), false);
  assert.equal(festiveActive(new Date(2027, 5, 1), on, "?festive=on"), true);
});
