import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isHomePath } from "../javascripts/discourse/lib/sorae-home-data.js";
import { isActivePlacement, showManagerShortcut } from "../javascripts/discourse/lib/sorae-home-layout.js";

test("desktop and mobile placements are mutually exclusive (including viewport changes)", () => {
  for (const mobile of [false, true, false]) {
    const visible = ["desktop", "mobile"].filter((p) => isActivePlacement(p, mobile));
    assert.deepEqual(visible, [mobile ? "mobile" : "desktop"]);
  }
  assert.equal(isActivePlacement("invalid", false), false);
  assert.equal(isActivePlacement(undefined, true), false);
});

test("mobile independent outlet still only renders on forum homepage routes", () => {
  for (const mobile of [true, false]) {
    const visible = (path) => isActivePlacement(mobile ? "mobile" : "desktop", mobile) && isHomePath(path);
    for (const path of ["/", "/categories", "/latest"]) assert.equal(visible(path), true);
    for (const path of ["/t/topic/1", "/giai-dau", "/quan-ly-ho-cau", "/admin", "/c/x/1"]) {
      assert.equal(visible(path), false);
    }
  }
});

test("desktop still shows the Manager intro link to visitors", () => {
  for (const managerAllowed of [false, true]) {
    assert.equal(showManagerShortcut({ enabled: true, managerEnabled: true, mobile: false, managerAllowed }), true);
  }
});

test("mobile shortcut is limited to users with Manager permission", () => {
  for (const managerAllowed of [false, undefined, null]) {
    assert.equal(showManagerShortcut({ enabled: true, managerEnabled: true, mobile: true, managerAllowed }), false);
  }
  assert.equal(showManagerShortcut({ enabled: true, managerEnabled: true, mobile: true, managerAllowed: true }), true);
});

test("disabled Manager or shortcut stays hidden on both layouts", () => {
  for (const mobile of [false, true]) {
    assert.equal(showManagerShortcut({ enabled: false, managerEnabled: true, mobile, managerAllowed: true }), false);
    assert.equal(showManagerShortcut({ enabled: true, managerEnabled: false, mobile, managerAllowed: true }), false);
  }
});

test("initializer attaches desktop to its original outlet and mobile to independent content outlet", () => {
  const js = readFileSync(new URL("../javascripts/discourse/api-initializers/sorae-home.gjs", import.meta.url), "utf8");
  assert.match(js, /settings\.position === "discovery_top"/);
  assert.match(js, /"discovery-list-container-top"/);
  assert.match(js, /"welcome-banner-below-input"/);
  assert.match(js, /api\.renderInOutlet\(\s*desktopOutlet,\s*<template>\s*<SoraeHome @placement="desktop"\s*\/>/);
  assert.match(js, /api\.renderInOutlet\(\s*"above-main-container",\s*<template>\s*<SoraeHome @placement="mobile"\s*\/>/);
  assert.doesNotMatch(js, /lookup\(["']service:site/);
});
