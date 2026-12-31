// Only consume the public, anonymous response of Sorae Live v0.1.27.
// Never send a user's credentials to the list API: an owner/admin response
// can contain private tournaments and fields that are hidden from the public.
export const LIST_PATH = "/giai-dau/list.json";
export const LIVE_PATH = "/giai-dau";
export const MANAGER_PATH = "/quan-ly-ho-cau";
export const GROUP_PATH = "/g/chu-ho-cau";
export const MAX_PAGES_PER_STATUS = 2;

export function eventLimit(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.max(1, Math.min(4, Math.floor(n))) : 2;
}

export function isHomePath(url, root = "/") {
  if (typeof url !== "string") {
    return false;
  }
  const path = url.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
  const prefix = root.replace(/\/+$/, "");
  const local = prefix && path.startsWith(prefix + "/")
    ? path.slice(prefix.length)
    : prefix && path === prefix
      ? "/"
      : path;
  return ["/", "/categories", "/latest"].includes(local);
}

export function localIntroPath(value) {
  if (typeof value !== "string") {
    return GROUP_PATH;
  }
  const path = value.trim();
  // Do not let a theme setting accidentally cause a cross-origin navigation.
  try {
    const decoded = decodeURIComponent(path);
    if (
      !path.startsWith("/") ||
      decoded.startsWith("//") ||
      /[\\\u0000-\u0020\u007f]/.test(decoded) ||
      new URL(path, "https://sorae.invalid").origin !== "https://sorae.invalid"
    ) {
      return GROUP_PATH;
    }
    return path;
  } catch {
    return GROUP_PATH;
  }
}

function stringValue(value) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function count(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function isoTime(value) {
  if (typeof value !== "string") {
    return NaN;
  }
  // Server sends an ISO timestamp with offset. Do not parse browser-local time.
  return /(?:Z|[+-]\d\d:\d\d)$/i.test(value) ? Date.parse(value) : NaN;
}

function shortSchedule(value) {
  if (!Number.isFinite(value)) return null;
  const parts = new Intl.DateTimeFormat("vi-VN", {timeZone:"Asia/Ho_Chi_Minh",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(value);
  const get = type => parts.find(p => p.type === type)?.value;
  return get("day") + "/" + get("month") + " · " + get("hour") + ":" + get("minute");
}
function publicPhoto(value) {
  if (typeof value !== "string" || !value.trim() || /[\\\u0000- ]/.test(value)) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try { const u = new URL(value); return u.protocol === "https:" && !u.username && !u.password ? value : null; } catch { return null; }
}
export function toPublicCard(row, now) {
  if (
    !row ||
    row.visibility_mode !== "public" ||
    row.can_manage !== false ||
    !Number.isSafeInteger(row.id) ||
    row.id <= 0 ||
    !row.display ||
    !["running", "upcoming"].includes(row.list_bucket)
  ) {
    return null;
  }
  if (
    (row.list_bucket === "running" && row.status !== "running") ||
    (row.list_bucket === "upcoming" && !["open", "closed", "running"].includes(row.status))
  ) {
    return null;
  }
  const title = stringValue(row.title);
  if (!title) {
    return null;
  }
  const flags = row.display;
  const schedule = flags.schedule === true;
  const starts = schedule ? isoTime(row.starts_at_iso) : NaN;
  const ends = schedule ? isoTime(row.ends_at_iso) : NaN;
  // The Live list treats old open/closed rows as upcoming. Do not advertise them.
  if (Number.isFinite(ends) && ends <= now) {
    return null;
  }
  if (schedule && row.list_bucket === "running" && starts > now) {
    return null;
  }
  const running = row.list_bucket === "running";
  const path = flags.identity === true &&
    typeof row.public_path === "string" &&
    /^\/giai-dau\/[a-z0-9]+(?:-[a-z0-9]+)+$/.test(row.public_path)
      ? row.public_path
      : "/giai-dau?id=" + row.id;
  const metrics = [];
  const occupied = count(row.occupied_count);
  const booked = count(row.approved_count);
  const capacity = count(row.capacity);
  const fish = count(row.weigh_count);
  const nf = new Intl.NumberFormat("en-US");
  if (running && flags.booked === true && occupied !== null) {
    metrics.push("🎣 " + nf.format(occupied) + " ô đang câu");
  } else if (flags.booked === true && booked !== null) {
    metrics.push("🎣 " + nf.format(booked) +
      (flags.capacity === true && capacity !== null ? "/" + nf.format(capacity) : "") +
      " ô đã đặt");
  } else if (flags.capacity === true && capacity !== null) {
    metrics.push("🎣 " + nf.format(capacity) + " ô câu");
  }
  if (running && flags.fish_count === true && fish !== null) {
    metrics.push("🐟 " + nf.format(fish) + " cá");
  }
  return {
    id: row.id,
    title,
    path,
    pond: flags.identity === true ? stringValue(row.pond_name) : null,
    date: schedule ? stringValue(row.starts_label) : null,
    startLabel: shortSchedule(starts),
    endLabel: shortSchedule(ends),
    image: flags.identity === true ? publicPhoto(row.event_logo?.url) || publicPhoto(row.pond_logo?.url) : null,
    award: running && flags.awards === true && Array.isArray(row.preview_awards) ? row.preview_awards.filter(a=>stringValue(a?.title) && Number.isSafeInteger(a.seat) && a.seat>0).slice(0,1).map(a=>({title: a.title, seat:a.seat, metric:a.kind==="most" && count(a.fish_count)!==null ? a.fish_count+" cá" : count(a.weight_grams)!==null ? (a.weight_grams/1000).toLocaleString("vi-VN")+" kg" : null}))[0] || null : null,
    starts: Number.isFinite(starts) ? starts : null,
    running,
    statusLabel: running ? "Đang diễn ra" :
      (Number.isFinite(starts) && starts <= now ? "Chờ bắt đầu" : "Sắp diễn ra"),
    actionLabel: running ? "Theo dõi trực tiếp" : "Xem thông tin",
    metrics: metrics.join(" · ") || null,
  };
}

function readPublicPage(payload, status, now) {
  // Fail closed if the site returns a signed-in list or an unexpected schema.
  if (!payload || payload.logged_in !== false || !Array.isArray(payload.items)) {
    throw new Error("Unexpected Sorae public response");
  }
  const serverNow = isoTime(payload.server_now);
  return payload.items
    .filter((row) => row?.list_bucket === status)
    .map((row) => toPublicCard(row, Number.isFinite(serverNow) ? serverNow : now))
    .filter(Boolean);
}

function sortUpcoming(a, b) {
  return (a.starts ?? Infinity) - (b.starts ?? Infinity) || b.id - a.id;
}

export async function loadPublicEvents({
  fetcher = globalThis.fetch,
  listPath = LIST_PATH,
  limit = 2,
  signal,
  now = Date.now(),
} = {}) {
  const max = eventLimit(limit);
  const cards = [];
  const seen = new Set();
  for (const status of ["running", "upcoming"]) {
    if (cards.length === max) {
      break;
    }
    const bucket = [];
    for (let page = 1; page <= MAX_PAGES_PER_STATUS; page++) {
      if (signal?.aborted) {
        throw new Error("Aborted");
      }
      const response = await fetcher(
        listPath + "?status=" + status + "&page=" + page,
        {
          method: "GET",
          credentials: "omit",
          cache: "no-store",
          redirect: "error",
          headers: { Accept: "application/json" },
          signal,
        }
      );
      if (!response.ok) {
        throw new Error("Sorae public list unavailable");
      }
      const payload = await response.json();
      for (const card of readPublicPage(payload, status, now)) {
        if (!seen.has(card.id)) {
          seen.add(card.id);
          bucket.push(card);
        }
      }
      // The server already orders by recency. Limit the scan to two pages
      // per status; never repeatedly scan an entire large tournament archive.
      if (bucket.length >= max - cards.length || payload.has_more !== true) {
        break;
      }
    }
    if (status === "upcoming") {
      bucket.sort(sortUpcoming);
    }
    cards.push(...bucket.slice(0, max - cards.length));
  }
  return cards;
}
