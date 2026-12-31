import { test } from "node:test";
import assert from "node:assert/strict";
import {
  eventLimit, isHomePath, localIntroPath, toPublicCard, loadPublicEvents,
} from "../javascripts/discourse/lib/sorae-home-data.js";

const NOW = Date.parse("2026-12-29T14:00:00+07:00");
const flags = { identity: true, schedule: true, booked: true, capacity: true, fish_count: true };
const base = {
  id: 1, title: "Giải thử nghiệm", pond_name: "Hồ thử nghiệm",
  public_path: "/giai-dau/ho-thu-nghiem-giai-thu-nghiem",
  status: "running", list_bucket: "running", visibility_mode: "public", can_manage: false,
  display: flags,
  starts_at_iso: "2026-12-29T13:00:00+07:00",
  ends_at_iso: "2026-12-29T18:00:00+07:00",
  starts_label: "29/12/2026 · 13:00",
  capacity: 50, occupied_count: 4, approved_count: 5, weigh_count: 3,
};
const upcoming = {
  ...base, id: 2, status: "open", list_bucket: "upcoming",
  starts_at_iso: "2027-01-01T07:00:00+07:00",
  ends_at_iso: "2027-01-01T17:00:00+07:00",
  starts_label: "01/01/2027 · 07:00",
};
const page = (items = [], has_more = false) => ({
  items, has_more, logged_in: false, server_now: "2026-12-29T14:00:00+07:00",
});
function mockFetch(pages, calls) {
  return async (url, opts) => {
    calls.push({ url, opts });
    const value = pages[url.split("?")[1]];
    if (value instanceof Error) {
      throw value;
    }
    return { ok: value !== undefined, json: async () => value };
  };
}

test("limits, home-only paths and subfolder support", () => {
  assert.equal(eventLimit(2), 2);
  assert.equal(eventLimit("3"), 3);
  assert.equal(eventLimit(100), 4);
  assert.equal(eventLimit(0), 2);
  assert.equal(eventLimit(NaN), 2);
  for (const path of ["/", "/categories", "/latest?order=created", "/forum/categories"]) {
    assert.equal(isHomePath(path, "/forum/"), true);
  }
  for (const path of ["/t/topic/1", "/c/cau-ca/2", "/giai-dau", "/quan-ly-ho-cau", "/admin", "/u/abc", undefined]) {
    assert.equal(isHomePath(path), false);
  }
});

test("only same-origin internal intro destinations", () => {
  assert.equal(localIntroPath("/t/gioi-thieu/123"), "/t/gioi-thieu/123");
  for (const bad of [undefined, "", "https://another.invalid", "//evil.invalid", "/%2fevil.invalid", "/\\evil.invalid", "javascript:alert(1)", "/%0a/evil.invalid"]) {
    assert.equal(localIntroPath(bad), "/g/chu-ho-cau");
  }
});

test("public running card matches Live index contract", () => {
  const card = toPublicCard(base, NOW);
  assert.equal(card.title, base.title);
  assert.equal(card.pond, base.pond_name);
  assert.equal(card.path, base.public_path);
  assert.equal(card.date, base.starts_label);
  assert.equal(card.statusLabel, "Đang diễn ra");
  assert.equal(card.metrics, "🎣 4 ô đang câu · 🐟 3 cá");
});

test("reject private, link-only, manage response, unknown bucket or finished rows", () => {
  for (const changes of [
    { visibility_mode: "private" }, { visibility_mode: "link" },
    { visibility_mode: undefined }, { can_manage: true }, { can_manage: undefined },
    { list_bucket: "finished", status: "finished" },
    { list_bucket: "settling", status: "settling" },
    { list_bucket: "cancelled", status: "cancelled" },
    { status: "finished" }, { id: 0 }, { title: "" }, { display: null },
  ]) {
    assert.equal(toPublicCard({ ...base, ...changes }, NOW), null);
  }
});

test("respect field privacy even if unexpected extra fields are present", () => {
  const card = toPublicCard({ ...base, display: {}, owner: "PRIVATE", share_path: "/giai-dau?id=1&access=secret" }, NOW);
  assert.equal(card.pond, null);
  assert.equal(card.date, null);
  assert.equal(card.metrics, null);
  assert.equal(card.starts, null);
  assert.equal(card.path, "/giai-dau?id=1");
  assert.ok(!JSON.stringify(card).includes("PRIVATE"));
  assert.ok(!JSON.stringify(card).includes("secret"));
});

test("unsafe or malformed canonical path uses existing ID route", () => {
  for (const path of ["https://another.invalid/x", "//another.invalid", "/giai-dau/x?a=token", "javascript:alert(1)", "/giai-dau/../admin"]) {
    assert.equal(toPublicCard({ ...base, public_path: path }, NOW).path, "/giai-dau?id=1");
  }
});

test("expired open/closed entries and expired running entries are excluded", () => {
  for (const row of [base, upcoming, { ...upcoming, status: "closed" }]) {
    assert.equal(toPublicCard({ ...row, ends_at_iso: "2026-12-29T12:00:00+07:00" }, NOW), null);
  }
  assert.equal(toPublicCard({ ...base, starts_at_iso: "2026-12-29T16:00:00+07:00" }, NOW), null);
});

test("upcoming status and zero count remain accurate, no invented fish count", () => {
  assert.equal(toPublicCard(upcoming, NOW).statusLabel, "Sắp diễn ra");
  const card = toPublicCard({ ...base, occupied_count: 0, weigh_count: 0 }, NOW);
  assert.equal(card.metrics, "🎣 0 ô đang câu · 🐟 0 cá");
  assert.equal(toPublicCard({ ...base, weigh_count: undefined }, NOW).metrics, "🎣 4 ô đang câu");
  assert.equal(toPublicCard({ ...upcoming, starts_at_iso: "2026-12-29T12:00:00+07:00" }, NOW).statusLabel, "Chờ bắt đầu");
});

test("anonymous requests prioritize running, then upcoming and use safe request options", async () => {
  const calls = [];
  const cards = await loadPublicEvents({
    fetcher: mockFetch({
      "status=running&page=1": page([base, { ...base, id: 8, visibility_mode: "private" }]),
      "status=upcoming&page=1": page([{ ...upcoming, id: 3, starts_at_iso: "2027-02-01T07:00:00+07:00" }, upcoming]),
    }, calls), now: NOW,
  });
  assert.deepEqual(cards.map((x) => x.id), [1, 2]);
  for (const { url, opts } of calls) {
    assert.ok(url.startsWith("/giai-dau/list.json?"));
    assert.equal(opts.credentials, "omit");
    assert.equal(opts.cache, "no-store");
    assert.equal(opts.method, "GET");
    assert.equal(opts.redirect, "error");
    assert.equal(opts.headers.Accept, "application/json");
  }
});

test("already full with running events: do not fetch upcoming", async () => {
  const calls = [];
  const cards = await loadPublicEvents({
    fetcher: mockFetch({ "status=running&page=1": page([base, { ...base, id: 2 }], true) }, calls),
  });
  assert.equal(cards.length, 2);
  assert.equal(calls.length, 1);
});

test("deduplicate and cap scans to 2 pages per status", async () => {
  const calls = [];
  const cards = await loadPublicEvents({
    fetcher: mockFetch({
      "status=running&page=1": page([base, base], true),
      "status=running&page=2": page([base], true),
      "status=upcoming&page=1": page([{ ...upcoming, id: 1 }], true),
      "status=upcoming&page=2": page([upcoming], true),
    }, calls), limit: 3,
  });
  assert.deepEqual(cards.map((x) => x.id), [1, 2]);
  assert.equal(calls.length, 4);
});

test("empty lists do not produce fake cards", async () => {
  const cards = await loadPublicEvents({
    fetcher: mockFetch({ "status=running&page=1": page(), "status=upcoming&page=1": page() }, []),
  });
  assert.deepEqual(cards, []);
});

test("reject unexpected authenticated payload, missing flags, API failures", async () => {
  for (const response of [page(), { ...page([base]), logged_in: true }, { items: [base] }, { logged_in: false, items: "not array" }, new Error("Network")]) {
    // The plain empty page has no upcoming response; that is also a failure.
    await assert.rejects(loadPublicEvents({
      fetcher: mockFetch({ "status=running&page=1": response }, []),
    }));
  }
});

test("aborted requests do not call the API", async () => {
  const controller = new AbortController();
  controller.abort();
  const calls = [];
  await assert.rejects(loadPublicEvents({ fetcher: mockFetch({}, calls), signal: controller.signal }));
  assert.equal(calls.length, 0);
});

test("compact dates and public image / award flags", () => {
 const row = {...base, event_logo:{url:"https://cdn.example.org/fish.jpg"}, preview_awards:[{title:"Cá lớn",seat:2,weight_grams:5000}],display:{...flags,awards:true}};
 const card=toPublicCard(row,NOW);
 assert.equal(card.startLabel,"29/12 · 13:00");
 assert.equal(card.endLabel,"29/12 · 18:00");
 assert.equal(card.image,row.event_logo.url);
 assert.equal(card.award.seat,2);
 const hidden=toPublicCard({...row,display:{}},NOW);
 assert.equal(hidden.image,null);assert.equal(hidden.award,null);assert.equal(hidden.startLabel,null);
 assert.equal(toPublicCard({...row,event_logo:{url:"javascript:alert(1)"}},NOW).image,null);
});
