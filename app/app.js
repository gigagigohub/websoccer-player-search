const METRICS = [
  "スピ", "テク", "パワ", "スタ", "ラフ", "個性", "人気",
  "PK", "FK", "CK", "CP", "知性", "感性", "個人", "組織"
];
const APTITUDE_AREA_DEFS = [
  { code: "R1", row: 0, col: 0 },
  { code: "R2", row: 0, col: 1 },
  { code: "R3", row: 0, col: 2 },
  { code: "R4", row: 1, col: 0 },
  { code: "R5", row: 1, col: 1 },
  { code: "R6", row: 1, col: 2 },
  { code: "R7", row: 2, col: 0 },
  { code: "R8", row: 2, col: 1 },
  { code: "R9", row: 2, col: 2 },
  { code: "R10", row: 3, col: 0 },
  { code: "R11", row: 3, col: 1 },
  { code: "R12", row: 3, col: 2 },
  { code: "R13", row: 4, col: 0, dim: true },
  { code: "R14", row: 4, col: 1 },
  { code: "R15", row: 4, col: 2, dim: true },
  { code: "R16", row: 5, col: 0, line: true, displayRow: 0, displayCol: 3, rowSpan: 5 },
  { code: "R17", row: 5, col: 1, line: true, displayRow: 5, displayCol: 3, rowSpan: 5 },
  { code: "R18", row: 5, col: 2, line: true, displayRow: 10, displayCol: 3, rowSpan: 5 },
];
const APTITUDE_AREA_BY_CODE = Object.fromEntries(APTITUDE_AREA_DEFS.map((x) => [x.code, x]));
const MENTAL_AXIS_SENSITIVITY = "感性−知性";
const MENTAL_AXIS_ORGANIZATION = "組織−個人";
const PARAMETER_FILTER_DEFS = [
  { metric: "スピ", label: "スピード", min: 0, max: 10, tone: "speed" },
  { metric: "テク", label: "テクニック", min: 0, max: 10, tone: "tech" },
  { metric: "パワ", label: "パワー", min: 0, max: 10, tone: "power" },
  { metric: "スタ", label: "スタミナ", min: 0, max: 10, tone: "standard" },
  { metric: "ラフ", label: "ラフ", min: 0, max: 10, tone: "standard" },
  { metric: "個性", label: "個性", min: 0, max: 10, tone: "unique" },
  { metric: "人気", label: "人気", min: 0, max: 10, tone: "standard" },
  { metric: "PK", label: "PK", min: 0, max: 10, tone: "standard" },
  { metric: "FK", label: "FK", min: 0, max: 10, tone: "standard" },
  { metric: "CK", label: "CK", min: 0, max: 10, tone: "standard" },
  { metric: "CP", label: "Cap.", min: 0, max: 10, tone: "standard" },
  {
    metric: MENTAL_AXIS_SENSITIVITY,
    label: "知性 ↔ 感性",
    min: -5,
    max: 5,
    tone: "mental",
    leftLabel: "知性",
    rightLabel: "感性",
  },
  {
    metric: MENTAL_AXIS_ORGANIZATION,
    label: "個人 ↔ 組織",
    min: -5,
    max: 5,
    tone: "mental",
    leftLabel: "個人",
    rightLabel: "組織",
  },
];
const PARAMETER_FILTER_BY_METRIC = Object.fromEntries(PARAMETER_FILTER_DEFS.map((x) => [x.metric, x]));
const METRIC_LABELS = {
  "スピ": "スピード",
  "テク": "テクニック",
  "パワ": "パワー",
  "スタ": "スタミナ",
  "CP": "Cap.",
};
const DETAIL_METRIC_LABELS = {
  "スピ": "スピ",
  "テク": "テク",
  "パワ": "パワ",
  "スタ": "スタ",
  "ラフ": "ラフ",
  "PK": "ＰＫ",
  "FK": "ＦＫ",
  "CK": "ＣＫ",
  "CP": "ＣＰ",
};
const STARTING_LINEUP_SIZE = 11;
const RESERVE_LINEUP_SIZE = 5;
const LINEUP_SIZE = STARTING_LINEUP_SIZE + RESERVE_LINEUP_SIZE;
const LINEUP_STORAGE_KEY = "ws_starting_eleven_v1";
const CLOUD_CONFIG_STORAGE_KEY = "ws_cloud_config_v1";
const RENDER_BATCH_SIZE = 100;
const RENDER_CARDS_PER_FRAME = 24;
const NAME_SUGGESTION_LIMIT = 10;
const NAME_SEARCH_DEBOUNCE_MS = 160;
const SUPABASE_TABLE = "lineup_states";
const FIXED_SUPABASE_URL = "https://trbuptnlpmcetwprirxn.supabase.co";
const FIXED_SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRyYnVwdG5scG1jZXR3cHJpcnhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI5Nzg5MzIsImV4cCI6MjA4ODU1NDkzMn0.mPzL3tfKfWsCh17om16OGKYiayAhrhn3Cy74DXKGwI0";
const APP_UPDATED_AT_ISO = "2026-03-26T21:53:00+09:00";
const APP_UPDATED_AT_JST = "2026-03-30 23:10 JST";
const REPO_COMMITS_API = "https://api.github.com/repos/gigagigohub/websoccer-player-search/commits/main";
const ROHM_SLOT_DATA_URL = "./rohm_slot_data.json?v=20260510-rohm-peak-avg";
let appUpdatedAtJst = APP_UPDATED_AT_JST;
let ccDataMeta = null;
const FETCH_TIMEOUT_MS = 12000;

async function fetchWithTimeout(url, options = {}, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function metricLabel(metric) {
  return METRIC_LABELS[metric] || metric;
}

function detailMetricLabel(metric) {
  return DETAIL_METRIC_LABELS[metric] || metric;
}

function syncProfileSideWidthFromPlayers(rows) {
  const list = Array.isArray(rows) ? rows : [];
  if (!list.length) return;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const base = parseFloat(getComputedStyle(document.documentElement).fontSize || "16");
  const fontPx = Math.max(10, base * 0.68);
  ctx.font = `400 ${fontPx}px -apple-system, BlinkMacSystemFont, "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif`;
  const maxValueWidth = list.reduce((m, p) => {
    const v = String(p?.playType || "-");
    return Math.max(m, ctx.measureText(v).width);
  }, 0);
  const sideWidth = Math.min(144, Math.max(124, Math.ceil(maxValueWidth + 14)));
  document.documentElement.style.setProperty("--profile-side-width", `${sideWidth}px`);
}

const els = {
  hero: document.querySelector(".hero"),
  metaText: document.querySelector("#metaText"),
  menuButton: document.querySelector("#menuButton"),
  menuPanel: document.querySelector("#menuPanel"),
  menuLoginId: document.querySelector("#menuLoginId"),
  playersButton: document.querySelector("#playersButton"),
  coachesButton: document.querySelector("#coachesButton"),
  loginButton: document.querySelector("#loginButton"),
  formationsButton: document.querySelector("#formationsButton"),
  collectionsButton: document.querySelector("#collectionsButton"),
  myTeamButton: document.querySelector("#myTeamButton"),
  stocksButton: document.querySelector("#stocksButton"),
  logoutButton: document.querySelector("#logoutButton"),
  nameQuery: document.querySelector("#nameQuery"),
  nameSuggest: document.querySelector("#nameSuggest"),
  positionFilter: document.querySelector("#positionFilter"),
  aptitudeAreaLabel: document.querySelector("#aptitudeAreaLabel"),
  aptitudePickerOpen: document.querySelector("#aptitudePickerOpen"),
  aptitudeSelectedSummary: document.querySelector("#aptitudeSelectedSummary"),
  aptitudeModal: document.querySelector("#aptitudeModal"),
  aptitudeBackdrop: document.querySelector("#aptitudeBackdrop"),
  aptitudeClose: document.querySelector("#aptitudeClose"),
  aptitudeGrid: document.querySelector("#aptitudeGrid"),
  aptitudeRows: document.querySelector("#aptitudeRows"),
  aptitudeDirectionAbove: document.querySelector("#aptitudeDirectionAbove"),
  aptitudeDirectionBelow: document.querySelector("#aptitudeDirectionBelow"),
  aptitudeMatchAll: document.querySelector("#aptitudeMatchAll"),
  aptitudeMatchAny: document.querySelector("#aptitudeMatchAny"),
  aptitudeClear: document.querySelector("#aptitudeClear"),
  aptitudeApply: document.querySelector("#aptitudeApply"),
  cmOnly: document.querySelector("#cmOnly"),
  ssOnly: document.querySelector("#ssOnly"),
  nrWhiteOnly: document.querySelector("#nrWhiteOnly"),
  nrBronzeOnly: document.querySelector("#nrBronzeOnly"),
  nrSilverOnly: document.querySelector("#nrSilverOnly"),
  nrGoldOnly: document.querySelector("#nrGoldOnly"),
  nrAllOnly: document.querySelector("#nrAllOnly"),
  ccOnly: document.querySelector("#ccOnly"),
  includeRetired: document.querySelector("#includeRetired"),
  scoutFilterWrap: document.querySelector("#scoutFilterWrap"),
  scoutEventFilter: document.querySelector("#scoutEventFilter"),
  scoutEventPreview: document.querySelector("#scoutEventPreview"),
  cmFilterWrap: document.querySelector("#cmFilterWrap"),
  cmEventFilter: document.querySelector("#cmEventFilter"),
  parameterFilterLabel: document.querySelector("#parameterFilterLabel"),
  parameterPickerOpen: document.querySelector("#parameterPickerOpen"),
  parameterSelectedSummary: document.querySelector("#parameterSelectedSummary"),
  parameterModal: document.querySelector("#parameterModal"),
  parameterBackdrop: document.querySelector("#parameterBackdrop"),
  parameterClose: document.querySelector("#parameterClose"),
  parameterRows: document.querySelector("#parameterRows"),
  parameterClear: document.querySelector("#parameterClear"),
  parameterApply: document.querySelector("#parameterApply"),
  resetSearch: document.querySelector("#resetSearch"),
  resultCount: document.querySelector("#resultCount"),
  results: document.querySelector("#results"),
  loadMoreResults: document.querySelector("#loadMoreResults"),
  lineupModal: document.querySelector("#lineupModal"),
  lineupBackdrop: document.querySelector("#lineupBackdrop"),
  lineupClose: document.querySelector("#lineupClose"),
  lineupTitle: document.querySelector("#lineupTitle"),
  lineupStarterMode: document.querySelector("#lineupStarterMode"),
  lineupSuccessorMode: document.querySelector("#lineupSuccessorMode"),
  lineupTarget: document.querySelector("#lineupTarget"),
  lineupSlots: document.querySelector("#lineupSlots"),
  seasonModal: document.querySelector("#seasonModal"),
  seasonBackdrop: document.querySelector("#seasonBackdrop"),
  seasonClose: document.querySelector("#seasonClose"),
  seasonTarget: document.querySelector("#seasonTarget"),
  seasonSelect: document.querySelector("#seasonSelect"),
  seasonCancel: document.querySelector("#seasonCancel"),
  seasonApply: document.querySelector("#seasonApply"),
  loginModal: document.querySelector("#loginModal"),
  loginBackdrop: document.querySelector("#loginBackdrop"),
  loginClose: document.querySelector("#loginClose"),
  loginLineupKey: document.querySelector("#loginLineupKey"),
  signupOpen: document.querySelector("#signupOpen"),
  loginApply: document.querySelector("#loginApply"),
  signupModal: document.querySelector("#signupModal"),
  signupBackdrop: document.querySelector("#signupBackdrop"),
  signupClose: document.querySelector("#signupClose"),
  signupLineupKey: document.querySelector("#signupLineupKey"),
  signupCancel: document.querySelector("#signupCancel"),
  signupApply: document.querySelector("#signupApply"),
  settingModal: document.querySelector("#settingModal"),
  settingBackdrop: document.querySelector("#settingBackdrop"),
  settingClose: document.querySelector("#settingClose"),
  renameLineupKey: document.querySelector("#renameLineupKey"),
  renameIdApply: document.querySelector("#renameIdApply"),
  deleteIdApply: document.querySelector("#deleteIdApply"),
  scoutListModal: document.querySelector("#scoutListModal"),
  scoutListBackdrop: document.querySelector("#scoutListBackdrop"),
  scoutListClose: document.querySelector("#scoutListClose"),
  scoutListTarget: document.querySelector("#scoutListTarget"),
  scoutListItems: document.querySelector("#scoutListItems"),
  usageModal: document.querySelector("#usageModal"),
  usageBackdrop: document.querySelector("#usageBackdrop"),
  usageClose: document.querySelector("#usageClose"),
  usageTitle: document.querySelector("#usageTitle"),
  usageTarget: document.querySelector("#usageTarget"),
  usageSort: document.querySelector("#usageSort"),
  usageItems: document.querySelector("#usageItems"),
  successorSourceModal: document.querySelector("#successorSourceModal"),
  successorSourceBackdrop: document.querySelector("#successorSourceBackdrop"),
  successorSourceClose: document.querySelector("#successorSourceClose"),
  successorSourceTarget: document.querySelector("#successorSourceTarget"),
  successorSourceType: document.querySelector("#successorSourceType"),
  successorSourceCustomWrap: document.querySelector("#successorSourceCustomWrap"),
  successorSourceInput: document.querySelector("#successorSourceInput"),
  successorSourceCancel: document.querySelector("#successorSourceCancel"),
  successorSourceApply: document.querySelector("#successorSourceApply"),
  cloudLoadLineup: document.querySelector("#cloudLoadLineup"),
  cloudSaveLineup: document.querySelector("#cloudSaveLineup"),
  cloudStatus: document.querySelector("#cloudStatus"),
};

let players = [];
let formations = [];
const playerById = new Map();
const playerUsageById = new Map();
const playerRohmUsageById = new Map();
const playerRohmUsageByPersonId = new Map();
let currentUsagePlayerId = 0;
let currentUsageSourceMode = "cc";
let scouts = [];
const scoutsByEventId = new Map();
let cmEvents = [];
const cmEventsByEventId = new Map();
const cardViewModeById = new Map();
const relativeMindChartPlayerIds = new Set();
let currentFilteredPlayers = [];
let renderedCount = 0;
let pendingLineupPlayerId = null;
let pendingLineupSlotIndex = null;
let pendingLineupMode = "starter";
let pendingSuccessorRegistration = null;
let pendingLoginForAddPlayerId = null;
let startingLineup = Array.from({ length: LINEUP_SIZE }, () => null);
let lineupSlotsLocked = false;
let lineupRegisterMode = "starter";
let cloudConfig = { url: "", anonKey: "", lineupKey: "" };
let renderJobToken = 0;
let scheduledRenderFrame = 0;
let scheduledRenderTimer = 0;
let modalScrollLockY = 0;
let modalScrollLocked = false;
let aptitudeFilters = [];
let aptitudeMatchMode = "all";
let draftAptitudeFilters = [];
let draftAptitudeMatchMode = "all";
let draftAptitudeDirection = "gte";
let parameterFilters = [];
let draftParameterFilters = [];

function setModalScrollLocked(locked) {
  const root = document.documentElement;
  const body = document.body;
  if (!root || !body) return;
  if (locked) {
    if (modalScrollLocked) return;
    modalScrollLockY = window.scrollY || window.pageYOffset || 0;
    body.style.top = `-${modalScrollLockY}px`;
    root.classList.add("modal-scroll-lock");
    body.classList.add("modal-scroll-lock");
    modalScrollLocked = true;
    return;
  }
  if (!modalScrollLocked) return;
  root.classList.remove("modal-scroll-lock");
  body.classList.remove("modal-scroll-lock");
  body.style.top = "";
  window.scrollTo(0, modalScrollLockY);
  modalScrollLocked = false;
}

function refreshModalScrollLock() {
  const hasOpenModal = !!document.querySelector(
    '[id$="Modal"]:not([hidden]), .season-modal:not([hidden]), .lineup-modal:not([hidden])'
  );
  setModalScrollLocked(hasOpenModal);
}

function setupModalScrollLock() {
  const modals = [...document.querySelectorAll('[id$="Modal"], .season-modal, .lineup-modal')];
  const observer = new MutationObserver(() => refreshModalScrollLock());
  modals.forEach((m) => observer.observe(m, { attributes: true, attributeFilter: ["hidden"] }));
  refreshModalScrollLock();
}

function normalizeSeasonInput(input) {
  const raw = String(input || "").trim();
  if (!raw) return "";
  const n = raw.replace(/[^0-9]/g, "");
  if (n.length > 0) {
    return `${Number(n)}期`;
  }
  if (raw.endsWith("期")) return raw;
  return raw;
}

function findPeriodBySeason(player, season) {
  if (!player || !season) return null;
  const periods = Array.isArray(player.periods) ? player.periods : [];
  return periods.find((p) => p?.season === season) || null;
}

function normalizeSuccessor(raw) {
  if (!raw || typeof raw !== "object") return null;
  const id = Number(raw.playerId);
  if (!Number.isInteger(id)) return null;
  const season = raw.season == null ? null : String(raw.season);
  const source = raw.source == null ? null : String(raw.source);
  return { playerId: id, season, source };
}

function normalizeLineupArray(parsed) {
  return Array.from({ length: LINEUP_SIZE }, (_, i) => {
    const row = parsed?.[i];
    if (row == null) return null;
    if (typeof row === "number" || typeof row === "string") {
      const id = Number(row);
      return Number.isInteger(id) ? { playerId: id, season: null, successor: null } : null;
    }
    if (typeof row === "object") {
      const id = Number(row.playerId);
      if (!Number.isInteger(id)) return null;
      const season = row.season == null ? null : String(row.season);
      const successor = normalizeSuccessor(row.successor);
      return { playerId: id, season, successor };
    }
    return null;
  });
}

function setCloudStatus(message, isError = false) {
  renderHeaderMeta();
}

function formatJstFromIso(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const f = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute} JST`;
}

async function refreshUpdatedAtFromGitHub() {
  try {
    const res = await fetch(REPO_COMMITS_API, { cache: "no-store" });
    if (!res.ok) return;
    const obj = await res.json();
    const iso =
      obj?.commit?.committer?.date ||
      obj?.commit?.author?.date ||
      "";
    const label = formatJstFromIso(iso);
    if (!label) return;
    appUpdatedAtJst = label;
    renderHeaderMeta();
  } catch (e) {
    // Keep fallback static label when API is unreachable / rate-limited.
  }
}

function closeMenuPanel() {
  if (!els.menuPanel) return;
  els.menuPanel.classList.remove("is-open");
}

function isLoggedIn() {
  return !!String(cloudConfig.lineupKey || "").trim();
}

function renderHeaderMeta() {
  if (!els.metaText) return;
  const ccLine = ccDataMeta
    ? `<span class="meta-line">CC Data: ${ccDataMeta.seasonStart}-${ccDataMeta.seasonEnd} / ${ccDataMeta.games} games</span>`
    : "";
  els.metaText.innerHTML = `<span class="meta-line">Updated: ${appUpdatedAtJst}</span>${ccLine}`;
}

async function loadSiteMeta() {
  try {
    const res = await fetch("./site_meta.json");
    if (!res.ok) return;
    const meta = await res.json();
    const cc = meta?.ccData || {};
    const seasonStart = Number(cc.seasonStart);
    const seasonEnd = Number(cc.seasonEnd);
    const games = Number(cc.games);
    if (Number.isInteger(seasonStart) && Number.isInteger(seasonEnd) && Number.isInteger(games)) {
      ccDataMeta = { seasonStart, seasonEnd, games };
    }
  } catch (e) {
    // Keep the header compact when metadata is unavailable.
  }
}

function syncMenuButtonSize() {
  if (!els.menuButton) return;
  document.documentElement.style.setProperty("--menu-button-size", "60px");
}

function clampAptitudeValue(value) {
  const num = Number(value);
  return Number.isInteger(num) ? Math.max(1, Math.min(7, num)) : 7;
}

function normalizeAptitudeRange(min, max) {
  const safeMin = clampAptitudeValue(min);
  const safeMax = clampAptitudeValue(max);
  return {
    min: Math.min(safeMin, safeMax),
    max: Math.max(safeMin, safeMax),
  };
}

function normalizeAptitudeFilter(filter) {
  const code = String(filter?.code || "").toUpperCase();
  if (!APTITUDE_AREA_BY_CODE[code]) return null;
  const range = normalizeAptitudeRange(filter?.min, filter?.max);
  const rawOp = String(filter?.op || "");
  let op = ["gte", "lte", "eq", "range"].includes(rawOp) ? rawOp : "";
  if (!op) {
    if (range.max === 7) op = "gte";
    else if (range.min === 1) op = "lte";
    else if (range.min === range.max) op = "eq";
    else op = "range";
  }
  return { code, ...range, op };
}

function cloneAptitudeFilters(rows = aptitudeFilters) {
  return rows.map(normalizeAptitudeFilter).filter(Boolean);
}

function aptitudeAreaLabel(code) {
  const area = APTITUDE_AREA_BY_CODE[String(code || "").toUpperCase()];
  return area ? area.code : String(code || "");
}

function formatAptitudeRange(min, max, op = "") {
  if (op === "gte" || (max === 7 && min !== max)) return `At least ${min}`;
  if (op === "lte" || (min === 1 && min !== max)) return `At most ${max}`;
  if (min === max) return `${min}`;
  return `${min}〜${max}`;
}

function compactAptitudeRange(filter) {
  const normalized = normalizeAptitudeFilter(filter);
  if (!normalized) return "";
  if (normalized.op === "gte") return `${normalized.min}+`;
  if (normalized.op === "lte") return `≤${normalized.max}`;
  if (normalized.min === normalized.max) return `${normalized.min}`;
  return `${normalized.min}–${normalized.max}`;
}

function nextAptitudeCycleLabel(filter, direction = draftAptitudeDirection) {
  const normalized = normalizeAptitudeFilter(filter);
  if (direction === "lte") {
    if (!normalized || normalized.op !== "lte") return "At most 1";
    return normalized.max < 7 ? `At most ${normalized.max + 1}` : "clear";
  }
  if (!normalized || normalized.op !== "gte") return "At least 7";
  return normalized.min > 1 ? `At least ${normalized.min - 1}` : "clear";
}

function updateAptitudeSummary() {
  const hasFilters = aptitudeFilters.length > 0;
  if (els.aptitudePickerOpen) {
    els.aptitudePickerOpen.classList.toggle("is-active", hasFilters);
    els.aptitudePickerOpen.textContent = hasFilters ? "Edit Area" : "Select Area";
  }
  if (!els.aptitudeSelectedSummary) return;
  els.aptitudeSelectedSummary.hidden = !hasFilters;
  if (!hasFilters) {
    els.aptitudeSelectedSummary.textContent = "";
    return;
  }
  const modeLabel = aptitudeMatchMode === "any" && aptitudeFilters.length > 1 ? " / ANY" : "";
  const selected = aptitudeFilters
    .map((filter) => `${aptitudeAreaLabel(filter.code)} ${formatAptitudeRange(filter.min, filter.max, filter.op)}`)
    .join(", ");
  els.aptitudeSelectedSummary.textContent = `${selected}${modeLabel}`;
}

function syncAptitudeAreaLabel() {
  if (!els.aptitudeAreaLabel) return;
  els.aptitudeAreaLabel.textContent = "Position Area";
  updateAptitudeSummary();
}

function updateMenuState() {
  const loggedIn = isLoggedIn();
  if (els.loginButton) els.loginButton.hidden = loggedIn;
  if (els.logoutButton) els.logoutButton.hidden = !loggedIn;
  if (els.menuLoginId) {
    els.menuLoginId.hidden = !loggedIn;
    els.menuLoginId.textContent = loggedIn ? `Team ID：${cloudConfig.lineupKey}` : "";
  }
  renderHeaderMeta();
}

function setDraftAptitudeDirection(direction) {
  draftAptitudeDirection = direction === "lte" ? "lte" : "gte";
  const isAbove = draftAptitudeDirection === "gte";
  if (els.aptitudeDirectionAbove) {
    els.aptitudeDirectionAbove.classList.toggle("is-active", isAbove);
    els.aptitudeDirectionAbove.setAttribute("aria-pressed", isAbove ? "true" : "false");
  }
  if (els.aptitudeDirectionBelow) {
    els.aptitudeDirectionBelow.classList.toggle("is-active", !isAbove);
    els.aptitudeDirectionBelow.setAttribute("aria-pressed", isAbove ? "false" : "true");
  }
}

function setDraftAptitudeMatchMode(mode) {
  draftAptitudeMatchMode = mode === "any" ? "any" : "all";
  if (els.aptitudeMatchAll) els.aptitudeMatchAll.classList.toggle("is-active", draftAptitudeMatchMode === "all");
  if (els.aptitudeMatchAny) els.aptitudeMatchAny.classList.toggle("is-active", draftAptitudeMatchMode === "any");
}

function renderAptitudePicker() {
  const selected = new Map(draftAptitudeFilters.map((filter) => [filter.code, filter]));
  if (els.aptitudeGrid) {
    const pitchLayer = '<div class="aptitude-pitch-bg" aria-hidden="true"></div>';
    const areaCells = APTITUDE_AREA_DEFS.map((area) => {
      const filter = selected.get(area.code);
      const isOn = !!filter;
      const classes = ["aptitude-area-cell"];
      if (isOn) classes.push("is-active");
      if (filter?.op === "gte") classes.push("is-above");
      if (filter?.op === "lte") classes.push("is-below");
      if (area.dim) classes.push("is-dim");
      if (area.line) classes.push("is-line");
      const displayRow = area.displayRow ?? area.row * 3;
      const rowSpan = area.rowSpan ?? 3;
      const currentLabel = isOn ? formatAptitudeRange(filter.min, filter.max, filter.op) : "未指定";
      const nextLabel = nextAptitudeCycleLabel(filter);
      return `
        <button type="button" class="${classes.join(" ")}" style="--r:${displayRow};--c:${area.displayCol ?? area.col};--rs:${rowSpan}" data-code="${area.code}" aria-pressed="${isOn ? "true" : "false"}" aria-label="${area.code} ${currentLabel}。タップで${nextLabel}">
          <span class="area-main">${area.code}</span>
          ${isOn ? `<span class="area-threshold">${compactAptitudeRange(filter)}</span>` : ""}
        </button>
      `;
    }).join("");
    els.aptitudeGrid.innerHTML = pitchLayer + areaCells;
  }
  if (els.aptitudeRows) {
    if (!draftAptitudeFilters.length) {
      els.aptitudeRows.innerHTML = '<p class="aptitude-empty">エリア未指定</p>';
    } else {
      els.aptitudeRows.innerHTML = draftAptitudeFilters.map((filter) => `
        <div class="aptitude-row" data-code="${filter.code}">
          <strong class="aptitude-row-code">${aptitudeAreaLabel(filter.code)}</strong>
          <span class="aptitude-row-value">${formatAptitudeRange(filter.min, filter.max, filter.op)}</span>
          <button type="button" class="aptitude-row-remove" aria-label="${filter.code}を削除">×</button>
        </div>
      `).join("");
    }
  }
  setDraftAptitudeDirection(draftAptitudeDirection);
  setDraftAptitudeMatchMode(draftAptitudeMatchMode);
}

function openAptitudeModal() {
  draftAptitudeFilters = cloneAptitudeFilters();
  draftAptitudeMatchMode = aptitudeMatchMode;
  draftAptitudeDirection = "gte";
  renderAptitudePicker();
  if (els.aptitudeModal) els.aptitudeModal.hidden = false;
}

function closeAptitudeModal() {
  if (els.aptitudeModal) els.aptitudeModal.hidden = true;
}

function cycleDraftAptitudeArea(code) {
  const key = String(code || "").toUpperCase();
  if (!APTITUDE_AREA_BY_CODE[key]) return;
  const idx = draftAptitudeFilters.findIndex((filter) => filter.code === key);
  const current = idx >= 0 ? normalizeAptitudeFilter(draftAptitudeFilters[idx]) : null;
  if (draftAptitudeDirection === "lte") {
    if (!current || current.op !== "lte") {
      const next = { code: key, min: 1, max: 1, op: "lte" };
      if (idx >= 0) draftAptitudeFilters[idx] = next;
      else draftAptitudeFilters.push(next);
    } else if (current.max < 7) {
      draftAptitudeFilters[idx] = { code: key, min: 1, max: current.max + 1, op: "lte" };
    } else {
      draftAptitudeFilters.splice(idx, 1);
    }
  } else if (!current || current.op !== "gte") {
    const next = { code: key, min: 7, max: 7, op: "gte" };
    if (idx >= 0) draftAptitudeFilters[idx] = next;
    else draftAptitudeFilters.push(next);
  } else if (current.min > 1) {
    draftAptitudeFilters[idx] = { code: key, min: current.min - 1, max: 7, op: "gte" };
  } else {
    draftAptitudeFilters.splice(idx, 1);
  }
  draftAptitudeFilters.sort((a, b) => {
    const aa = APTITUDE_AREA_DEFS.findIndex((x) => x.code === a.code);
    const bb = APTITUDE_AREA_DEFS.findIndex((x) => x.code === b.code);
    return aa - bb;
  });
  renderAptitudePicker();
}

function applyAptitudeFilters() {
  aptitudeFilters = cloneAptitudeFilters(draftAptitudeFilters);
  aptitudeMatchMode = draftAptitudeMatchMode === "any" ? "any" : "all";
  updateAptitudeSummary();
  closeAptitudeModal();
  render();
}

function clearAptitudeFilters() {
  aptitudeFilters = [];
  aptitudeMatchMode = "all";
  draftAptitudeFilters = [];
  draftAptitudeMatchMode = "all";
  draftAptitudeDirection = "gte";
  updateAptitudeSummary();
  renderAptitudePicker();
}

function clearDraftAptitudeFilters() {
  draftAptitudeFilters = [];
  draftAptitudeMatchMode = "all";
  draftAptitudeDirection = "gte";
  renderAptitudePicker();
}

function openLoginModal() {
  if (!els.loginModal) return;
  if (els.loginLineupKey) {
    els.loginLineupKey.value = cloudConfig.lineupKey || "";
    els.loginLineupKey.focus();
  }
  els.loginModal.hidden = false;
}

function closeLoginModal() {
  if (!els.loginModal) return;
  els.loginModal.hidden = true;
}

function openSignupModal() {
  if (!els.signupModal) return;
  if (els.signupLineupKey) {
    els.signupLineupKey.value = "";
    els.signupLineupKey.focus();
  }
  els.signupModal.hidden = false;
}

function closeSignupModal() {
  if (!els.signupModal) return;
  els.signupModal.hidden = true;
}

function consumePostLoginReturnPath() {
  const params = new URLSearchParams(window.location.search);
  const returnTo = String(params.get("returnTo") || "").trim().toLowerCase();
  const target = returnTo === "myteam" ? "./myteam.html" : "";
  params.delete("openLogin");
  params.delete("returnTo");
  const next = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}${window.location.hash || ""}`;
  window.history.replaceState({}, "", next);
  return target;
}

function openSettingModal() {
  if (!els.settingModal) return;
  if (els.renameLineupKey) {
    els.renameLineupKey.value = cloudConfig.lineupKey || "";
    els.renameLineupKey.focus();
  }
  els.settingModal.hidden = false;
}

function closeSettingModal() {
  if (!els.settingModal) return;
  els.settingModal.hidden = true;
}

function normalizedSupabaseUrl(url) {
  return String(url || "").trim().replace(/\/+$/, "");
}

function hasCloudConfig() {
  return !!(cloudConfig.url && cloudConfig.anonKey && cloudConfig.lineupKey);
}

function loadCloudConfig() {
  try {
    const raw = localStorage.getItem(CLOUD_CONFIG_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    cloudConfig = {
      url: normalizedSupabaseUrl(parsed?.url || ""),
      anonKey: String(parsed?.anonKey || "").trim(),
      lineupKey: String(parsed?.lineupKey || "").trim(),
    };
  } catch (e) {
    console.warn("failed to load cloud config", e);
  }
  if (FIXED_SUPABASE_URL) cloudConfig.url = normalizedSupabaseUrl(FIXED_SUPABASE_URL);
  if (FIXED_SUPABASE_ANON_KEY) cloudConfig.anonKey = String(FIXED_SUPABASE_ANON_KEY).trim();
  if (els.loginLineupKey) els.loginLineupKey.value = cloudConfig.lineupKey;
}

function saveCloudConfig(lineupKeyInput = null) {
  const lineupKey = String(lineupKeyInput ?? cloudConfig.lineupKey ?? "").trim();
  cloudConfig = {
    url: normalizedSupabaseUrl(FIXED_SUPABASE_URL || cloudConfig.url),
    anonKey: String(FIXED_SUPABASE_ANON_KEY || cloudConfig.anonKey).trim(),
    lineupKey,
  };
  localStorage.setItem(CLOUD_CONFIG_STORAGE_KEY, JSON.stringify(cloudConfig));
  if (!hasCloudConfig()) {
    setCloudStatus("Cloud: base config missing", true);
    return false;
  }
  setCloudStatus("Cloud: key ready");
  return true;
}

async function supabaseRequest(pathWithQuery, options = {}) {
  if (!hasCloudConfig()) {
    throw new Error("cloud config missing");
  }
  const res = await fetch(`${cloudConfig.url}/rest/v1/${pathWithQuery}`, {
    ...options,
    headers: {
      apikey: cloudConfig.anonKey,
      Authorization: `Bearer ${cloudConfig.anonKey}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`supabase ${res.status}: ${body}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

async function cloudSaveLineup() {
  const payload = {
    lineup_id: cloudConfig.lineupKey,
    lineup_json: startingLineup,
    updated_at: new Date().toISOString(),
  };
  await supabaseRequest(`${SUPABASE_TABLE}?on_conflict=lineup_id`, {
    method: "POST",
    headers: {
      Prefer: "resolution=merge-duplicates,return=representation",
    },
    body: JSON.stringify(payload),
  });
}

async function cloudLoadLineup() {
  const params = new URLSearchParams({
    select: "lineup_json",
    lineup_id: `eq.${cloudConfig.lineupKey}`,
    limit: "1",
  });
  const rows = await supabaseRequest(`${SUPABASE_TABLE}?${params.toString()}`, {
    method: "GET",
  });
  if (!Array.isArray(rows) || !rows.length) return false;
  const remote = rows[0]?.lineup_json;
  if (!Array.isArray(remote)) return false;
  startingLineup = normalizeLineupArray(remote);
  saveStartingLineup();
  return true;
}

async function cloudLineupExists(lineupId) {
  const id = String(lineupId || "").trim();
  if (!id) return false;
  const params = new URLSearchParams({
    select: "lineup_id",
    lineup_id: `eq.${id}`,
    limit: "1",
  });
  const rows = await supabaseRequest(`${SUPABASE_TABLE}?${params.toString()}`, {
    method: "GET",
  });
  return Array.isArray(rows) && rows.length > 0;
}

async function cloudDeleteLineupById(lineupId) {
  const id = String(lineupId || "").trim();
  if (!id) return;
  const params = new URLSearchParams({
    lineup_id: `eq.${id}`,
  });
  const rows = await supabaseRequest(`${SUPABASE_TABLE}?${params.toString()}`, {
    method: "DELETE",
    headers: {
      Prefer: "return=representation",
    },
  });
  const deletedCount = Array.isArray(rows) ? rows.length : 0;
  if (deletedCount < 1) {
    throw new Error("delete_not_applied");
  }
}

function loadStartingLineup() {
  try {
    const raw = localStorage.getItem(LINEUP_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    startingLineup = normalizeLineupArray(parsed);
  } catch (e) {
    console.warn("failed to load lineup", e);
  }
}

function saveStartingLineup() {
  localStorage.setItem(LINEUP_STORAGE_KEY, JSON.stringify(startingLineup));
}

function closeLineupModal() {
  pendingLineupPlayerId = null;
  pendingLineupMode = "starter";
  lineupSlotsLocked = false;
  lineupRegisterMode = "starter";
  if (!els.lineupModal) return;
  els.lineupModal.hidden = true;
}

function setLineupModalTitle(show, text = "スタメン登録") {
  if (!els.lineupTitle) return;
  els.lineupTitle.hidden = !show;
  if (show) els.lineupTitle.textContent = text;
}

function logoutLineupKey() {
  cloudConfig = {
    url: normalizedSupabaseUrl(FIXED_SUPABASE_URL || cloudConfig.url),
    anonKey: String(FIXED_SUPABASE_ANON_KEY || cloudConfig.anonKey).trim(),
    lineupKey: "",
  };
  localStorage.setItem(CLOUD_CONFIG_STORAGE_KEY, JSON.stringify(cloudConfig));
  setCloudStatus("Cloud: logged out");
  updateMenuState();
}

function closeSeasonModal() {
  pendingLineupSlotIndex = null;
  if (!els.seasonModal) return;
  els.seasonModal.hidden = true;
}

function syncSuccessorSourceInput() {
  if (!els.successorSourceType || !els.successorSourceCustomWrap) return;
  els.successorSourceCustomWrap.hidden = els.successorSourceType.value !== "custom";
}

function closeSuccessorSourceModal() {
  pendingSuccessorRegistration = null;
  if (els.successorSourceModal) els.successorSourceModal.hidden = true;
}

function openSuccessorSourceModal(player, slotIndex, season) {
  if (!els.successorSourceModal) return;
  pendingSuccessorRegistration = { playerId: player.id, slotIndex, season };
  if (els.successorSourceTarget) {
    els.successorSourceTarget.textContent = `${player.name} の所属チームを入力してください`;
  }
  if (els.successorSourceType) els.successorSourceType.value = "self";
  if (els.successorSourceInput) els.successorSourceInput.value = "";
  syncSuccessorSourceInput();
  els.successorSourceModal.hidden = false;
}

function getPlayerNameById(playerId) {
  const p = players.find((x) => x.id === playerId);
  return p?.name || `ID:${playerId}`;
}

function lineupPlayerFromEntry(entry) {
  const playerId = Number(entry?.playerId);
  if (!Number.isInteger(playerId)) return null;
  return players.find((x) => x.id === playerId) || null;
}

function getRemainingPeakPeriods(player, season) {
  const periods = Array.isArray(player?.periods) ? player.periods : [];
  if (!periods.length) return 0;
  const seasons = periods.map((p) => p?.season).filter(Boolean);
  if (!seasons.length) return 0;
  let curIdx = seasons.findIndex((s) => s === season);
  if (curIdx < 0) curIdx = 0;

  const tiers = new Map(getPeakTimeline(player).map((x) => [x.season, x.tier]));
  const isPeakMain = (idx) => tiers.get(seasons[idx]) === "peak-main";

  if (isPeakMain(curIdx)) {
    let end = curIdx;
    while (end + 1 < seasons.length && isPeakMain(end + 1)) end += 1;
    return end - curIdx + 1;
  }

  let next = -1;
  for (let i = curIdx; i < seasons.length; i += 1) {
    if (isPeakMain(i)) {
      next = i;
      break;
    }
  }
  if (next < 0) return 0;
  let end = next;
  while (end + 1 < seasons.length && isPeakMain(end + 1)) end += 1;
  return end - curIdx + 1;
}

function shiftSeasonForEntry(player, currentSeason, delta) {
  const periods = Array.isArray(player?.periods) ? player.periods : [];
  if (!periods.length) return currentSeason || null;
  const seasons = periods.map((p) => p?.season).filter(Boolean);
  if (!seasons.length) return currentSeason || null;
  let idx = seasons.findIndex((s) => s === currentSeason);
  if (idx < 0) idx = 0;
  const nextIdx = Math.max(0, Math.min(seasons.length - 1, idx + delta));
  return seasons[nextIdx];
}

function remainingBadgeClass(remain) {
  if (remain <= 0) return "remain-0";
  if (remain === 1) return "remain-1";
  if (remain === 2) return "remain-2";
  if (remain === 3) return "remain-3";
  if (remain === 4) return "remain-4";
  return "remain-5p";
}

function remainingBadgeHtml(remain) {
  return `<span class="badge lineup-season remain-badge ${remainingBadgeClass(remain)}">残${remain}期</span>`;
}

function successorSummaryHtml(entry, currentRemaining) {
  const successor = normalizeSuccessor(entry?.successor);
  const successorId = Number(successor?.playerId);
  const successorPlayer = Number.isInteger(successorId) ? players.find((x) => x.id === successorId) : null;
  if (!successorPlayer) {
    return `
      <div class="lineup-successor is-empty">
        <div class="lineup-successor-arrow" aria-hidden="true">▶</div>
        <div class="lineup-empty-thumb"></div>
        <div class="lineup-successor-meta">
          <span class="slot-name">未登録</span>
        </div>
      </div>
    `;
  }

  const evalSeason = shiftSeasonForEntry(successorPlayer, successor?.season || null, Math.max(0, currentRemaining));
  const remain = getRemainingPeakPeriods(successorPlayer, evalSeason);
  const pos = (successorPlayer.position || "-").toUpperCase();
  const posClass = positionClass(pos);
  const typeBadges = categoryBadgesHtmlByPlayer(successorPlayer);
  return `
    <div class="lineup-successor">
      <div class="lineup-successor-arrow" aria-hidden="true">▶</div>
      <div class="lineup-thumb-wrap">
        <img loading="lazy" src="${playerImageSrc(successorPlayer, "static")}" alt="${successorPlayer.name}" />
      </div>
      <div class="lineup-successor-meta">
        <div class="lineup-badges">
          <span class="badge pos-badge ${posClass}">${pos}</span>
          ${typeBadges}
          ${remainingBadgeHtml(remain)}
        </div>
        <span class="slot-name">${successorPlayer.name}</span>
      </div>
    </div>
  `;
}

function allowedSlotIndexesForPendingName() {
  const pendingId = Number(pendingLineupPlayerId);
  if (!Number.isInteger(pendingId)) return null;
  const pending = players.find((p) => p.id === pendingId);
  if (!pending) return null;

  const sameNameIndexes = startingLineup
    .map((entry, idx) => ({ player: lineupPlayerFromEntry(entry), idx }))
    .filter((row) => row.player && row.player.name === pending.name)
    .map((row) => row.idx);

  if (!sameNameIndexes.length) return null;
  return new Set(sameNameIndexes);
}

function lineupSlotLabel(idx) {
  if (idx < STARTING_LINEUP_SIZE) return String(idx + 1);
  return `R${idx - STARTING_LINEUP_SIZE + 1}`;
}

function renderLineupSlots() {
  if (!els.lineupSlots) return;
  const allowedIndexes = allowedSlotIndexesForPendingName();
  const miniCoreMetric = (metric, value) => {
    const bounded = Math.max(0, Math.min(10, Math.round(value || 0)));
    const keyClass =
      metric === "スピ" ? "m-speed" :
      metric === "テク" ? "m-tech" :
      "m-power";
    const cells = Array.from({ length: 10 }, (_, i) =>
      `<span class="gauge-cell${i < bounded ? " on" : ""}"></span>`
    ).join("");
    return `
      <div class="lineup-core-item ${keyClass}">
        <span class="lineup-core-key">${metricLabel(metric)}</span>
        <div class="lineup-core-body">
          <div class="gauge">${cells}</div>
          <span class="lineup-core-num">${value ?? "-"}</span>
        </div>
      </div>
    `;
  };

  const html = startingLineup.map((entry, idx) => {
    const slot = idx + 1;
    const slotLabel = lineupSlotLabel(idx);
    const playerId = Number(entry?.playerId);
    const player = lineupPlayerFromEntry(entry);
    const name = player ? player.name : "未登録";
    const hasPlayer = Number.isInteger(playerId) && !!player;
    const season = hasPlayer ? (entry?.season || null) : null;
    const seasonText = season ? `${season}目` : "-";
    const currentRemaining = hasPlayer ? getRemainingPeakPeriods(player, season) : 0;
    const disabledByNameRule = !!allowedIndexes && !allowedIndexes.has(idx);
    const disabledByLock = lineupSlotsLocked;
    const disabledByModeRule = lineupRegisterMode === "successor" && !hasPlayer;
    const pos = (player?.position || "-").toUpperCase();
    const posClass = positionClass(pos);
    const typeBadges = player
      ? categoryBadgesHtmlByPlayer(player)
      : `<span class="badge type-badge cat-na">-</span>`;
    const imageHtml = player
      ? `<img loading="lazy" src="${playerImageSrc(player, "static")}" alt="${player.name}" />`
      : `<div class="lineup-empty-thumb"></div>`;
    const selectedPeriod = hasPlayer ? findPeriodBySeason(player, season) : null;
    const selectedMetrics = selectedPeriod?.metrics || (player ? getPeakMetrics(player) : null);
    const rightPaneHtml = player
      ? `
        ${lineupRegisterMode === "successor"
          ? successorSummaryHtml(entry, currentRemaining)
          : `
            <div class="lineup-core">
              ${miniCoreMetric("スピ", selectedMetrics?.["スピ"])}
              ${miniCoreMetric("テク", selectedMetrics?.["テク"])}
              ${miniCoreMetric("パワ", selectedMetrics?.["パワ"])}
            </div>
          `
        }
      `
      : "";
    const disabled = disabledByNameRule || disabledByLock || disabledByModeRule;
    return `
      <button type="button" class="lineup-slot${hasPlayer ? " has-player" : ""}${disabled ? " is-disabled" : ""}" data-slot-index="${idx}" ${disabled ? "disabled" : ""}>
        <span class="slot-no">${slotLabel}</span>
        <div class="lineup-slot-main">
          <div class="lineup-thumb-wrap">${imageHtml}</div>
          <div class="lineup-player-meta">
            <div class="lineup-badges">
              <span class="badge pos-badge ${posClass}">${pos}</span>
              ${typeBadges}
              <span class="badge lineup-season">${seasonText}</span>
            </div>
            <span class="slot-name">${name}</span>
          </div>
          ${rightPaneHtml}
        </div>
      </button>
    `;
  }).join("");
  els.lineupSlots.innerHTML = html;
}

function renderLineupModeSwitch() {
  if (els.lineupStarterMode) {
    els.lineupStarterMode.classList.toggle("is-active", lineupRegisterMode === "starter");
  }
  if (els.lineupSuccessorMode) {
    els.lineupSuccessorMode.classList.toggle("is-active", lineupRegisterMode === "successor");
  }
}

function openLineupModal(playerId) {
  pendingLineupPlayerId = playerId;
  pendingLineupMode = lineupRegisterMode;
  lineupSlotsLocked = false;
  setLineupModalTitle(true, lineupRegisterMode === "successor" ? "後継選手登録" : "スタメン登録");
  const player = players.find((p) => p.id === playerId);
  const allowedIndexes = allowedSlotIndexesForPendingName();
  if (els.lineupTarget) {
    const targetLabel = lineupRegisterMode === "successor" ? "後継選手として" : "";
    const slotLabel = "どの登録枠に登録しますか？";
    const base = player
      ? `${player.name} を${targetLabel}${slotLabel}`
      : `ID:${playerId} を${targetLabel}${slotLabel}`;
    els.lineupTarget.textContent = allowedIndexes
      ? `${base}（同名登録済みのため、同名枠への入れ替えのみ可能）`
      : base;
  }
  renderLineupModeSwitch();
  renderLineupSlots();
  if (els.lineupModal) {
    els.lineupModal.hidden = false;
  }
}

function openSeasonModal(player, slotIndex, mode = "starter") {
  if (!player || !els.seasonModal || !els.seasonSelect) return;
  const seasons = (player.periods || [])
    .map((p) => p?.season)
    .filter((s) => typeof s === "string" && s.length > 0);
  if (!seasons.length) return;

  pendingLineupPlayerId = player.id;
  pendingLineupSlotIndex = slotIndex;
  pendingLineupMode = mode;
  els.seasonSelect.innerHTML = seasons
    .map((season) => `<option value="${season}">${season}</option>`)
    .join("");
  if (els.seasonTarget) {
    els.seasonTarget.textContent = mode === "successor"
      ? `${player.name} を後継選手として何期目で登録しますか？`
      : `${player.name} を何期目で登録しますか？`;
  }
  els.seasonModal.hidden = false;
}

function toHiragana(s) {
  return (s || "")
    .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60))
    .replace(/[・･·\.．]/g, "")
    .replace(/\s+/g, "");
}

function normalizedPlayerSearchName(player) {
  const base = String(player?.name || "");
  const ruby = String(player?.nameRuby || "");
  return toHiragana(`${base}${ruby}`.toLowerCase());
}

function normalizedModelSearchName(player) {
  const model = String(player?.modelPlayer || "");
  return toHiragana(model.toLowerCase());
}

function hideNameSuggest() {
  if (!els.nameSuggest) return;
  els.nameSuggest.hidden = true;
  els.nameSuggest.innerHTML = "";
}

function getNameSuggestions(rawQuery, limit = NAME_SUGGESTION_LIMIT) {
  const query = toHiragana(String(rawQuery || "").toLowerCase().trim());
  if (!query) return [];
  const seenName = new Set();
  const seenType = new Set();
  const seenModel = new Set();
  const nameHits = [];
  const typeHits = [];
  const modelHits = [];
  for (const player of players) {
    const name = String(player?.name || "");
    const type = String(player?.playType || "");
    const model = String(player?.modelPlayer || "");
    if (!name) continue;
    const norm = normalizedPlayerSearchName(player);
    const typeNorm = toHiragana(type.toLowerCase());
    const modelNorm = normalizedModelSearchName(player);
    const nameIdx = norm.indexOf(query);
    const typeIdx = typeNorm.indexOf(query);
    const modelIdx = modelNorm.indexOf(query);
    if (nameIdx >= 0 && !seenName.has(name)) {
      seenName.add(name);
      const score = nameIdx === 0 ? 0 : (nameIdx + 1);
      nameHits.push({ value: name, score, len: name.length });
    }
    if (type && typeIdx >= 0 && !seenType.has(type)) {
      seenType.add(type);
      const score = typeIdx === 0 ? 0 : (typeIdx + 1);
      typeHits.push({ value: type, score, len: type.length });
    }
    if (model && modelIdx >= 0 && !seenModel.has(model)) {
      seenModel.add(model);
      const score = modelIdx === 0 ? 0 : (modelIdx + 1);
      modelHits.push({ value: model, score, len: model.length });
    }
  }
  const sorter = (a, b) => a.score - b.score || a.len - b.len || a.value.localeCompare(b.value, "ja");
  nameHits.sort(sorter);
  typeHits.sort(sorter);
  modelHits.sort(sorter);
  const merged = [];
  const seen = new Set();
  [nameHits, typeHits, modelHits].forEach((arr) => {
    arr.forEach((x) => {
      if (seen.has(x.value)) return;
      seen.add(x.value);
      merged.push(x);
    });
  });
  return merged.slice(0, limit).map((x) => x.value);
}

function updateNameSuggest() {
  if (!els.nameSuggest || !els.nameQuery) return;
  const list = getNameSuggestions(els.nameQuery.value);
  if (!list.length) {
    hideNameSuggest();
    return;
  }
  els.nameSuggest.innerHTML = list
    .map((name) => `<button type="button" class="name-suggest-item" data-name="${name}">${name}</button>`)
    .join("");
  els.nameSuggest.hidden = false;
}

function clampParameterValue(value, def) {
  const num = Number(value);
  if (!Number.isFinite(num)) return def.min;
  return Math.max(def.min, Math.min(def.max, Math.round(num)));
}

function normalizeParameterFilter(filter) {
  const metric = String(filter?.metric || "");
  const def = PARAMETER_FILTER_BY_METRIC[metric];
  if (!def) return null;
  if (def.tone !== "mental") {
    const hasValue = filter?.value != null && filter?.value !== "";
    const rawValue = hasValue ? Number(filter.value) : Number.NaN;
    const value = Number.isFinite(rawValue)
      ? Math.max(1, Math.min(def.max, Math.round(rawValue)))
      : null;
    const op = filter?.op === "lte" ? "lte" : "gte";
    return {
      metric,
      op,
      value,
      min: value == null || op === "lte" ? def.min : value,
      max: value == null || op === "gte" ? def.max : value,
    };
  }
  const min = clampParameterValue(filter?.min, def);
  const max = clampParameterValue(filter?.max, def);
  return { metric, min: Math.min(min, max), max: Math.max(min, max) };
}

function cloneParameterFilters(rows = parameterFilters) {
  return rows.map(normalizeParameterFilter).filter(Boolean);
}

function isActiveParameterFilter(filter) {
  const normalized = normalizeParameterFilter(filter);
  if (!normalized) return false;
  const def = PARAMETER_FILTER_BY_METRIC[normalized.metric];
  if (def.tone !== "mental") return normalized.value != null;
  return normalized.min > def.min || normalized.max < def.max;
}

function formatMentalAxisValue(def, value) {
  if (value < 0) return `${def.leftLabel} ${Math.abs(value)}`;
  if (value > 0) return `${def.rightLabel} ${value}`;
  return "Neutral";
}

function formatParameterRange(filter) {
  const normalized = normalizeParameterFilter(filter);
  if (!normalized) return "Any";
  const def = PARAMETER_FILTER_BY_METRIC[normalized.metric];
  if (!isActiveParameterFilter(normalized)) return "Any";
  if (def.tone === "mental") {
    if (normalized.min === normalized.max) return formatMentalAxisValue(def, normalized.min);
    return `${formatMentalAxisValue(def, normalized.min)} – ${formatMentalAxisValue(def, normalized.max)}`;
  }
  return normalized.op === "lte" ? `At most ${normalized.value}` : `At least ${normalized.value}`;
}

function updateParameterSummary() {
  const active = parameterFilters.filter(isActiveParameterFilter);
  if (els.parameterPickerOpen) {
    els.parameterPickerOpen.classList.toggle("is-active", active.length > 0);
    els.parameterPickerOpen.textContent = active.length ? "Edit Parameters" : "Select Parameters";
  }
  if (!els.parameterSelectedSummary) return;
  els.parameterSelectedSummary.hidden = active.length === 0;
  if (!active.length) {
    els.parameterSelectedSummary.textContent = "";
    return;
  }
  els.parameterSelectedSummary.textContent = active.map((filter) => {
    const def = PARAMETER_FILTER_BY_METRIC[filter.metric];
    return `${def.label} ${formatParameterRange(filter)}`;
  }).join(", ");
}

function parameterRangePercent(def, value) {
  if (def.max === def.min) return 0;
  return ((value - def.min) / (def.max - def.min)) * 100;
}

function storeDraftParameterFilter(filter) {
  const normalized = normalizeParameterFilter(filter);
  if (!normalized) return;
  draftParameterFilters = draftParameterFilters.filter((row) => row.metric !== normalized.metric);
  if (isActiveParameterFilter(normalized)) {
    draftParameterFilters.push(normalized);
    draftParameterFilters.sort((a, b) => (
      PARAMETER_FILTER_DEFS.findIndex((def) => def.metric === a.metric)
      - PARAMETER_FILTER_DEFS.findIndex((def) => def.metric === b.metric)
    ));
  }
}

function syncParameterResetButton(reset, active) {
  if (!reset) return;
  reset.classList.toggle("is-hidden", !active);
  reset.disabled = !active;
  reset.setAttribute("aria-hidden", active ? "false" : "true");
  reset.tabIndex = active ? 0 : -1;
}

function syncParameterRangeRow(row, min, max) {
  if (!row) return;
  const def = PARAMETER_FILTER_BY_METRIC[row.dataset.metric];
  if (!def || def.tone !== "mental") return;
  const normalized = normalizeParameterFilter({ metric: def.metric, min, max });
  if (!normalized) return;
  const minInput = row.querySelector(".parameter-range-min");
  const maxInput = row.querySelector(".parameter-range-max");
  if (minInput) {
    minInput.value = String(normalized.min);
    minInput.style.zIndex = normalized.min >= def.max - 1 ? "5" : "3";
  }
  if (maxInput) maxInput.value = String(normalized.max);
  row.style.setProperty("--range-start", `${parameterRangePercent(def, normalized.min)}%`);
  row.style.setProperty("--range-end", `${parameterRangePercent(def, normalized.max)}%`);
  const active = isActiveParameterFilter(normalized);
  row.classList.toggle("is-active", active);
  const value = row.querySelector(".parameter-range-value");
  if (value) value.textContent = formatParameterRange(normalized);
  const reset = row.querySelector(".parameter-range-reset");
  syncParameterResetButton(reset, active);
  storeDraftParameterFilter(normalized);
}

function syncParameterGaugeRow(row, value, op = "gte") {
  if (!row) return;
  const def = PARAMETER_FILTER_BY_METRIC[row.dataset.metric];
  if (!def || def.tone === "mental") return;
  const normalized = normalizeParameterFilter({ metric: def.metric, value, op });
  if (!normalized) return;
  row.dataset.op = normalized.op;
  const active = isActiveParameterFilter(normalized);
  row.classList.toggle("is-active", active);
  const valueLabel = row.querySelector(".parameter-range-value");
  if (valueLabel) valueLabel.textContent = formatParameterRange(normalized);
  const reset = row.querySelector(".parameter-range-reset");
  syncParameterResetButton(reset, active);
  const direction = row.querySelector(".parameter-direction-toggle");
  if (direction) {
    const isBelow = normalized.op === "lte";
    direction.classList.toggle("is-below", isBelow);
    direction.setAttribute("aria-pressed", isBelow ? "true" : "false");
    direction.setAttribute("aria-label", `${def.label}: ${isBelow ? "At most" : "At least"}。タップで切り替え`);
  }
  row.querySelectorAll(".parameter-gauge-cell").forEach((cell) => {
    const cellValue = Number(cell.dataset.value);
    cell.classList.toggle("on", active && cellValue <= normalized.value);
    cell.classList.toggle("is-threshold", active && cellValue === normalized.value);
    cell.setAttribute("aria-pressed", active && cellValue === normalized.value ? "true" : "false");
  });
  storeDraftParameterFilter(active ? normalized : { metric: def.metric, value: null, op: normalized.op });
}

function renderParameterPicker() {
  if (!els.parameterRows) return;
  const selected = new Map(cloneParameterFilters(draftParameterFilters).map((filter) => [filter.metric, filter]));
  els.parameterRows.innerHTML = PARAMETER_FILTER_DEFS.map((def) => {
    const filter = selected.get(def.metric) || (def.tone === "mental"
      ? { metric: def.metric, min: def.min, max: def.max }
      : { metric: def.metric, value: null, op: "gte" });
    const active = isActiveParameterFilter(filter);
    if (def.tone !== "mental") {
      const normalized = normalizeParameterFilter(filter);
      const cells = Array.from({ length: 10 }, (_, index) => {
        const value = index + 1;
        const isOn = active && value <= normalized.value;
        const isThreshold = active && value === normalized.value;
        return `<button type="button" class="parameter-gauge-cell${isOn ? " on" : ""}${isThreshold ? " is-threshold" : ""}" data-value="${value}" aria-label="${def.label} ${value}" aria-pressed="${isThreshold ? "true" : "false"}">${value}</button>`;
      }).join("");
      return `
        <div class="parameter-range-row parameter-gauge-row tone-${def.tone}${active ? " is-active" : ""}" data-metric="${def.metric}" data-op="${normalized.op}">
          <div class="parameter-range-head">
            <strong>${def.label}</strong>
            <span class="parameter-range-value">${formatParameterRange(normalized)}</span>
            <button type="button" class="parameter-direction-toggle${normalized.op === "lte" ? " is-below" : ""}" aria-pressed="${normalized.op === "lte" ? "true" : "false"}" aria-label="${def.label}: ${normalized.op === "lte" ? "At most" : "At least"}。タップで切り替え">
              <span class="direction-above">At least</span><span class="direction-below">At most</span>
            </button>
            <button type="button" class="parameter-range-reset${active ? "" : " is-hidden"}" aria-label="${def.label}を解除" aria-hidden="${active ? "false" : "true"}"${active ? "" : " disabled tabindex=\"-1\""}>×</button>
          </div>
          <div class="parameter-gauge" role="group" aria-label="${def.label}の値">${cells}</div>
        </div>
      `;
    }
    const scale = `<span>${def.leftLabel} 5</span><span>Neutral</span><span>${def.rightLabel} 5</span>`;
    return `
      <div class="parameter-range-row tone-${def.tone}${active ? " is-active" : ""}" data-metric="${def.metric}" style="--range-start:${parameterRangePercent(def, filter.min)}%;--range-end:${parameterRangePercent(def, filter.max)}%">
        <div class="parameter-range-head">
          <strong>${def.label}</strong>
          <span class="parameter-range-value">${formatParameterRange(filter)}</span>
          <button type="button" class="parameter-range-reset${active ? "" : " is-hidden"}" aria-label="${def.label}を解除" aria-hidden="${active ? "false" : "true"}"${active ? "" : " disabled tabindex=\"-1\""}>×</button>
        </div>
        <div class="parameter-range-control">
          <div class="parameter-range-track" aria-hidden="true"><span></span></div>
          <input class="parameter-range-input parameter-range-min" type="range" min="${def.min}" max="${def.max}" step="1" value="${filter.min}" aria-label="${def.label}の最小値" />
          <input class="parameter-range-input parameter-range-max" type="range" min="${def.min}" max="${def.max}" step="1" value="${filter.max}" aria-label="${def.label}の最大値" />
        </div>
        <div class="parameter-range-scale">${scale}</div>
      </div>
    `;
  }).join("");
}

function updateDraftParameterRange(row, changedInput) {
  if (!row || !changedInput) return;
  const minInput = row.querySelector(".parameter-range-min");
  const maxInput = row.querySelector(".parameter-range-max");
  if (!minInput || !maxInput) return;
  let min = Number(minInput.value);
  let max = Number(maxInput.value);
  if (changedInput === minInput && min > max) {
    max = min;
  } else if (changedInput === maxInput && max < min) {
    min = max;
  }
  syncParameterRangeRow(row, min, max);
}

function selectDraftParameterGauge(row, value) {
  if (!row) return;
  syncParameterGaugeRow(row, value, row.dataset.op === "lte" ? "lte" : "gte");
}

function toggleDraftParameterDirection(row) {
  if (!row) return;
  const nextOp = row.dataset.op === "lte" ? "gte" : "lte";
  const selected = row.querySelector(".parameter-gauge-cell.is-threshold");
  syncParameterGaugeRow(row, selected ? Number(selected.dataset.value) : null, nextOp);
}

function resetDraftParameterRow(row) {
  if (!row) return;
  const def = PARAMETER_FILTER_BY_METRIC[row.dataset.metric];
  if (!def) return;
  if (def.tone === "mental") syncParameterRangeRow(row, def.min, def.max);
  else syncParameterGaugeRow(row, null, "gte");
}

function openParameterModal() {
  draftParameterFilters = cloneParameterFilters();
  renderParameterPicker();
  if (els.parameterModal) els.parameterModal.hidden = false;
}

function closeParameterModal() {
  if (els.parameterModal) els.parameterModal.hidden = true;
}

function applyParameterFilters() {
  parameterFilters = cloneParameterFilters(draftParameterFilters).filter(isActiveParameterFilter);
  updateParameterSummary();
  closeParameterModal();
  render();
}

function clearDraftParameterFilters() {
  draftParameterFilters = [];
  renderParameterPicker();
}

function clearParameterFilters() {
  parameterFilters = [];
  draftParameterFilters = [];
  updateParameterSummary();
  renderParameterPicker();
}

function getParameterFilters() {
  return cloneParameterFilters(parameterFilters).filter(isActiveParameterFilter);
}

function getCategory(player) {
  if (player?.categoryPending) return "";
  if (!player?.category && Array.isArray(player?.categoryMembership) && !player.categoryMembership.length) return "";
  if (player?.retired && player.category === "RT") return "NR";
  if (player.category) return player.category;
  const hasCM = !!player.flags?.CM;
  const hasSS = !!player.flags?.SS;
  if (hasCM && hasSS) return "CM/SS";
  if (hasCM) return "CM";
  if (hasSS) return "SS";
  return "NR";
}

function hasCategoryMembership(player, category) {
  const target = String(category || "");
  return Array.isArray(player?.categoryMembership) && player.categoryMembership.map(String).includes(target);
}

function typeClassByPlayer(player) {
  const typeLabel = getCategory(player);
  if (typeLabel === "NR") {
    const rate = Number(player?.rate);
    if (rate === 7) return "cat-nr-r7";
    if (rate === 5 || rate === 6) return "cat-nr-r56";
    if (rate === 4) return "cat-nr-r4";
    return "cat-nr-r13";
  }
  if (typeLabel === "SS") return "cat-ss";
  if (typeLabel === "CM") return "cat-cm";
  if (typeLabel === "CM/SS") return "cat-cmss";
  if (typeLabel === "CC") return "cat-cc";
  return "cat-na";
}

function categoryBadgesHtmlByPlayer(player) {
  const typeLabel = getCategory(player);
  if (!typeLabel) return "";
  if (typeLabel === "CM/SS") {
    return `<span class="badge type-badge cat-ss">SS</span><span class="badge type-badge cat-cm">CM</span>`;
  }
  if (typeLabel === "NR" && hasCategoryMembership(player, "CM")) {
    const nrClass = typeClassByPlayer(player);
    return `<span class="badge type-badge ${nrClass}">NR</span><span class="badge type-badge cat-cm">CM</span>`;
  }
  const typeClass = typeClassByPlayer(player);
  return `<span class="badge type-badge ${typeClass}">${typeLabel}</span>`;
}

function usagePct(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "-";
  return `${(n * 100).toFixed(1)}%`;
}

function usageAvg(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "-";
  return n.toFixed(2);
}

function retiredBadgeHtml(player) {
  return player?.retired ? `<span class="badge retired-badge">Retired</span>` : "";
}

function playerImageSrc(player, kind = "static") {
  if (player?.imagePending) {
    return "./images/chara/players/pending.svg";
  }
  const safeKind = kind === "action" ? "action" : "static";
  return `./images/chara/players/${safeKind}/${player.id}.gif`;
}

function formatEventPeriod(start, end) {
  const normalize = (s) => {
    const raw = String(s || "").trim();
    if (!raw) return "";
    return raw.slice(0, 10);
  };
  const s = normalize(start);
  const e = normalize(end);
  if (s && e) return `${s} - ${e}`;
  if (s) return s;
  if (e) return e;
  return "-";
}

function closeScoutListModal() {
  if (!els.scoutListModal) return;
  els.scoutListModal.hidden = true;
}

function renderListResultsByEvent(eventId, source) {
  const isCM = source === "cm";
  const eventMap = isCM ? cmEventsByEventId : scoutsByEventId;
  if (!eventMap.has(eventId)) return;

  // Reset all filters, then keep only the selected SS/CM event filter active.
  clearParameterFilters();
  els.nameQuery.value = "";
  hideNameSuggest();
  if (els.positionFilter) els.positionFilter.value = "";
  clearAptitudeFilters();

  [
    els.nrWhiteOnly, els.nrBronzeOnly, els.nrSilverOnly, els.nrGoldOnly, els.nrAllOnly,
    els.ssOnly, els.cmOnly, els.ccOnly,
  ].forEach((el) => setCategoryChipActive(el, false));
  setCategoryChipActive(isCM ? els.cmOnly : els.ssOnly, true);

  updateScoutFilterVisibility();
  updateCMFilterVisibility();

  if (els.scoutEventFilter) els.scoutEventFilter.value = isCM ? "" : String(eventId);
  if (els.cmEventFilter) els.cmEventFilter.value = isCM ? String(eventId) : "";
  renderScoutEventPreview();

  render();

  // Move viewport to the top of result section.
  // Run once immediately and once after modal-close scroll restoration.
  const scrollToResultsTop = () => {
    const resultHead = document.querySelector(".result-head");
    if (resultHead) {
      resultHead.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  scrollToResultsTop();
  setTimeout(scrollToResultsTop, 120);
}

function closeUsageModal() {
  if (!els.usageModal) return;
  els.usageModal.hidden = true;
  currentUsagePlayerId = 0;
  currentUsageSourceMode = "cc";
}

function formationYearLabel(formation) {
  const year = Number(formation?.year || 0);
  const stride = Number(formation?.stride || 0);
  if (!year) return "";
  if (stride === 1) return `${year}-${String((year + 1) % 100).padStart(2, "0")}`;
  return String(year);
}

function formationDisplayName(formation) {
  if (!formation) return "-";
  return `${formation.name || "-"} ${formationYearLabel(formation)}`.trim();
}

function rebuildPlayerByIdIndex() {
  playerById.clear();
  (Array.isArray(players) ? players : []).forEach((player) => {
    const playerId = Number(player?.id || 0);
    if (Number.isInteger(playerId) && playerId > 0) playerById.set(playerId, player);
  });
}

function playerPersonIdForPlayerId(playerId) {
  const normalizedPlayerId = Number(playerId || 0);
  const player = playerById.get(normalizedPlayerId);
  const personId = Number(player?.personId || 0);
  if (Number.isInteger(personId) && personId > 0) return personId;
  return Number.isInteger(normalizedPlayerId) && normalizedPlayerId > 0 ? normalizedPlayerId : 0;
}

function sortUsageRows(rows, mode) {
  const list = Array.isArray(rows) ? [...rows] : [];
  if (mode === "avg") {
    return list.sort((a, b) =>
      Number(b?.avgPts || 0) - Number(a?.avgPts || 0)
      || Number(b?.uses || 0) - Number(a?.uses || 0)
      || Number(a?.playerId || 0) - Number(b?.playerId || 0)
    );
  }
  return list.sort((a, b) =>
    Number(b?.uses || 0) - Number(a?.uses || 0)
    || Number(b?.avgPts || 0) - Number(a?.avgPts || 0)
    || Number(a?.playerId || 0) - Number(b?.playerId || 0)
  );
}

function rankedUsageRows(rows, mode) {
  return sortUsageRows(rows, mode).map((row, index) => ({
    playerId: Number(row?.playerId || 0),
    rank: index + 1,
  }));
}

function buildPlayerUsageIndex(formationRows) {
  playerUsageById.clear();
  (Array.isArray(formationRows) ? formationRows : []).forEach((formation) => {
    const slotStats = formation?.slotStats || {};
    Object.keys(slotStats).forEach((slotKey) => {
      const slot = Number(slotKey);
      if (!Number.isInteger(slot) || slot <= 0) return;
      const rows = Array.isArray(slotStats[slotKey]) ? slotStats[slotKey] : [];
      if (!rows.length) return;
      const avgRanks = new Map(rankedUsageRows(rows, "avg").map((r) => [r.playerId, r.rank]));
      rows.forEach((row) => {
        const playerId = Number(row?.playerId || 0);
        if (!Number.isInteger(playerId) || playerId <= 0) return;
        const avgRank = avgRanks.get(playerId) || 0;
        const record = {
          formationId: Number(formation.id || 0),
          formationName: formationDisplayName(formation),
          slot,
          uses: Number(row?.uses || 0),
          usageRate: Number(row?.usageRate || 0),
          avgPts: Number(row?.avgPts || 0),
          avgRank,
          formation,
        };
        if (!playerUsageById.has(playerId)) playerUsageById.set(playerId, []);
        playerUsageById.get(playerId).push(record);
      });
    });
  });
  playerUsageById.forEach((records) => {
    records.sort((a, b) =>
      Number(a.avgRank || 9999) - Number(b.avgRank || 9999)
      || Number(b.avgPts || 0) - Number(a.avgPts || 0)
      || Number(b.uses || 0) - Number(a.uses || 0)
      || Number(a.formationId || 0) - Number(b.formationId || 0)
      || Number(a.slot || 0) - Number(b.slot || 0)
    );
  });
}

function buildPlayerRohmUsageIndex(rohmData, formationRows) {
  playerRohmUsageById.clear();
  playerRohmUsageByPersonId.clear();
  const formationById = new Map(
    (Array.isArray(formationRows) ? formationRows : [])
      .map((formation) => [Number(formation?.id || 0), formation])
      .filter(([id]) => Number.isInteger(id) && id > 0)
  );
  Object.entries(rohmData?.formations || {}).forEach(([formationKey, formation]) => {
    const formationId = Number(formation?.localFormationId || formationKey || 0);
    if (!Number.isInteger(formationId) || formationId <= 0) return;
    const localFormation = formationById.get(formationId) || {
      id: formationId,
      name: formation?.localFormationLabel || formation?.localFormationName || `Formation ${formationId}`,
      year: 0,
      stride: 0,
      positions: [],
    };
    const formationName = formationDisplayName(localFormation);
    Object.entries(formation?.slots || {}).forEach(([slotKey, slotData]) => {
      const slot = Number(slotKey);
      if (!Number.isInteger(slot) || slot <= 0) return;
      const rows = Array.isArray(slotData?.rows) ? slotData.rows : [];
      const totalUses = rows.reduce((sum, row) => sum + Number(row?.uses || 0), 0);
      const personGroups = new Map();
      rows.forEach((row) => {
        const playerId = Number(row?.localPlayerId || 0);
        if (!Number.isInteger(playerId) || playerId <= 0) return;
        const uses = Number(row?.uses || 0);
        const avgPts = Number(row?.avgPts || 0);
        const record = {
          formationId,
          formationName,
          slot,
          uses,
          usageRate: totalUses > 0 ? uses / totalUses : 0,
          avgPts,
          avgRank: Number(row?.rank || 0),
          formation: localFormation,
          source: "rohm",
        };
        if (!playerRohmUsageById.has(playerId)) playerRohmUsageById.set(playerId, []);
        playerRohmUsageById.get(playerId).push(record);

        const personId = playerPersonIdForPlayerId(playerId);
        if (!personId) return;
        const personRecord = {
          formationId,
          formationName,
          slot,
          uses,
          usageRate: totalUses > 0 ? uses / totalUses : 0,
          avgPts,
          avgRank: Number(row?.rank || 0),
          formation: localFormation,
          source: "rohm-person",
          personId,
          representativePlayerId: playerId,
        };
        const current = personGroups.get(personId);
        if (
          !current
          || Number(personRecord.avgRank || 9999) < Number(current.avgRank || 9999)
          || (
            Number(personRecord.avgRank || 9999) === Number(current.avgRank || 9999)
            && (
              Number(personRecord.uses || 0) > Number(current.uses || 0)
              || (
                Number(personRecord.uses || 0) === Number(current.uses || 0)
                && Number(personRecord.avgPts || 0) > Number(current.avgPts || 0)
              )
            )
          )
        ) {
          personGroups.set(personId, personRecord);
        }
      });
      const personRecords = Array.from(personGroups.values())
        .sort((a, b) =>
          Number(a.avgRank || 9999) - Number(b.avgRank || 9999)
          || Number(b.uses || 0) - Number(a.uses || 0)
          || Number(b.avgPts || 0) - Number(a.avgPts || 0)
          || Number(a.personId || 0) - Number(b.personId || 0)
        );
      personRecords.forEach((record) => {
        if (!playerRohmUsageByPersonId.has(record.personId)) playerRohmUsageByPersonId.set(record.personId, []);
        playerRohmUsageByPersonId.get(record.personId).push(record);
      });
    });
  });
  playerRohmUsageById.forEach((records) => {
    records.sort((a, b) =>
      Number(a.avgRank || 9999) - Number(b.avgRank || 9999)
      || Number(b.avgPts || 0) - Number(a.avgPts || 0)
      || Number(b.uses || 0) - Number(a.uses || 0)
      || Number(a.formationId || 0) - Number(b.formationId || 0)
      || Number(a.slot || 0) - Number(b.slot || 0)
    );
  });
  playerRohmUsageByPersonId.forEach((records) => {
    records.sort((a, b) =>
      Number(a.avgRank || 9999) - Number(b.avgRank || 9999)
      || Number(b.uses || 0) - Number(a.uses || 0)
      || Number(b.avgPts || 0) - Number(a.avgPts || 0)
      || Number(a.formationId || 0) - Number(b.formationId || 0)
      || Number(a.slot || 0) - Number(b.slot || 0)
    );
  });
}

function compactUsagePitch(formation, highlightedSlot) {
  const positions = Array.isArray(formation?.positions) ? formation.positions : [];
  if (!positions.length) return `<div class="usage-pitch usage-pitch-empty">No pitch</div>`;
  const minX = 1;
  const maxX = 321;
  const minY = 2;
  const maxY = 337;
  const padLeft = 14;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 10;
  return `
    <div class="usage-pitch" aria-label="Slot ${highlightedSlot}">
      ${positions.map((p) => {
        const slot = Number(p?.slot || 0);
        const nx = (Number(p?.x || 0) - minX) / (maxX - minX);
        const ny = (Number(p?.y || 0) - minY) / (maxY - minY);
        const left = padLeft + nx * (100 - padLeft - padRight);
        const top = padTop + ny * (100 - padTop - padBottom);
        const isTarget = slot === Number(highlightedSlot);
        return `<span class="usage-pitch-slot${isTarget ? " is-target" : ""}" style="left:${left.toFixed(2)}%;top:${top.toFixed(2)}%">${isTarget ? slot : ""}</span>`;
      }).join("")}
    </div>
  `;
}

function sortPlayerUsageRecords(records) {
  const list = Array.isArray(records) ? [...records] : [];
  return list.sort((a, b) =>
    Number(a.avgRank || 9999) - Number(b.avgRank || 9999)
    || Number(b.uses || 0) - Number(a.uses || 0)
    || Number(b.avgPts || 0) - Number(a.avgPts || 0)
    || Number(a.formationId || 0) - Number(b.formationId || 0)
    || Number(a.slot || 0) - Number(b.slot || 0)
  );
}

function renderUsageSourceSwitch() {
  if (!els.usageSort) return;
  els.usageSort.innerHTML = `
    <button type="button" class="usage-sort-btn${currentUsageSourceMode === "cc" ? " is-on" : ""}" data-usage-source="cc">CC</button>
    <button type="button" class="usage-sort-btn${currentUsageSourceMode === "rohm" ? " is-on" : ""}" data-usage-source="rohm">Rohm</button>
    <button type="button" class="usage-sort-btn${currentUsageSourceMode === "rohm-person" ? " is-on" : ""}" data-usage-source="rohm-person">Rohm<br><span>PersonID</span></button>
  `;
}

function usageRecordHtml(record) {
  const formationId = Number(record.formationId || 0);
  const href = Number.isInteger(formationId) && formationId > 0
    ? `./formations.html?openFormationId=${formationId}`
    : "./formations.html";
  return `
    <a class="usage-record" href="${href}">
      <div class="usage-record-pitch">${compactUsagePitch(record.formation, record.slot)}</div>
      <div class="usage-record-main">
        <div class="usage-record-title">${record.formationName}</div>
        <div class="usage-record-meta">Slot ${record.slot} / Rank #${record.avgRank || "-"}</div>
        <div class="usage-record-stats">
          <span>Uses ${Number(record.uses || 0).toLocaleString()}</span>
          <span>Avg ${usageAvg(record.avgPts)}</span>
        </div>
      </div>
    </a>
  `;
}

function renderUsageModalContent() {
  if (!els.usageModal || !els.usageItems) return;
  const player = players.find((p) => Number(p?.id) === Number(currentUsagePlayerId));
  if (!player) return;
  const isRohmPerson = currentUsageSourceMode === "rohm-person";
  const isRohm = currentUsageSourceMode === "rohm" || isRohmPerson;
  const sourceLabel = isRohmPerson ? "Rohm(PersonID)" : (isRohm ? "Rohm" : "CC");
  const sourceMap = isRohm ? (isRohmPerson ? playerRohmUsageByPersonId : playerRohmUsageById) : playerUsageById;
  const sourceKey = isRohmPerson ? playerPersonIdForPlayerId(currentUsagePlayerId) : Number(currentUsagePlayerId);
  const records = sortPlayerUsageRecords(sourceMap.get(sourceKey) || []);
  if (els.usageTitle) els.usageTitle.textContent = "Rank";
  if (els.usageTarget) {
    els.usageTarget.textContent = `${player.name} / ${sourceLabel} slot rank`;
  }
  renderUsageSourceSwitch();
  if (!records.length) {
    els.usageItems.innerHTML = `<div class="usage-empty">${sourceLabel}使用実績がありません</div>`;
  } else {
    els.usageItems.innerHTML = records.map(usageRecordHtml).join("");
  }
}

function resolveDefaultUsageSourceMode(playerId) {
  const pid = Number(playerId);
  const personId = playerPersonIdForPlayerId(pid);
  const sourceOrder = [
    { mode: "cc", map: playerUsageById, key: pid },
    { mode: "rohm", map: playerRohmUsageById, key: pid },
    { mode: "rohm-person", map: playerRohmUsageByPersonId, key: personId },
  ];
  const available = sourceOrder.find(({ map, key }) => {
    if (!(map instanceof Map)) return false;
    const rows = map.get(key);
    return Array.isArray(rows) && rows.length > 0;
  });
  return available ? available.mode : "cc";
}

function openUsageModal(playerId) {
  if (!els.usageModal || !els.usageItems) return;
  const player = players.find((p) => Number(p?.id) === Number(playerId));
  if (!player) return;
  currentUsagePlayerId = Number(playerId);
  currentUsageSourceMode = resolveDefaultUsageSourceMode(currentUsagePlayerId);
  renderUsageModalContent();
  els.usageModal.hidden = false;
}

function openScoutListModal(playerId) {
  if (!els.scoutListModal || !els.scoutListItems) return;
  const player = players.find((p) => p.id === playerId);
  if (!player) return;
  const hasPlayerInEvent = (event, pid) => {
    const ids = Array.isArray(event?.playerIds) ? event.playerIds : [];
    const target = Number(pid);
    return ids.some((x) => Number(x) === target);
  };
  const scoutHistory = scouts
    .filter((s) => hasPlayerInEvent(s, player.id))
    .map((s) => ({
      eventId: Number(s?.eventId || 0),
      name: String(s?.name || ""),
      start: String(s?.start || ""),
      end: String(s?.end || ""),
      type: Number(s?.type || 0),
      version: Number(s?.version || 0),
      source: "scout",
    }));
  const cmHistory = cmEvents
    .filter((s) => hasPlayerInEvent(s, player.id))
    .map((s) => ({
      eventId: Number(s?.eventId || 0),
      name: String(s?.name || ""),
      start: String(s?.start || ""),
      end: String(s?.end || ""),
      type: Number(s?.mode || 0),
      version: Number(s?.version || 0),
      source: "cm",
    }));
  const history = [...scoutHistory, ...cmHistory];
  history.sort((a, b) => {
    const as = String(a?.start || "");
    const bs = String(b?.start || "");
    if (as !== bs) return bs.localeCompare(as);
    return Number(b?.eventId || 0) - Number(a?.eventId || 0);
  });
  if (els.scoutListTarget) {
    els.scoutListTarget.textContent = `${player.name} の履歴`;
  }
  if (!history.length) {
    els.scoutListItems.innerHTML = `<div class="scout-list-empty">履歴がありません</div>`;
  } else {
    els.scoutListItems.innerHTML = history.map((h) => {
      const eventId = Number(h?.eventId || 0);
      const source = String(h?.source || "scout");
      const typeLabel = source === "cm" ? "CM" : "SS";
      const fallback = source === "cm" ? `CM ${eventId}` : `Scout ${eventId}`;
      const name = String(h?.name || fallback);
      const period = formatEventPeriod(h?.start, h?.end);
      return `
        <button type="button" class="scout-list-item" data-event-id="${eventId}" data-source="${source}">
          <span class="scout-list-meta">${typeLabel}</span>
          <span class="scout-list-name">${name}</span>
          <span class="scout-list-period">${period}</span>
        </button>
      `;
    }).join("");
  }
  els.scoutListModal.hidden = false;
}

function positionClass(position) {
  const pos = (position || "-").toUpperCase();
  if (pos === "GK") return "pos-gk";
  if (pos === "DF") return "pos-df";
  if (pos === "MF") return "pos-mf";
  if (pos === "FW") return "pos-fw";
  return "";
}

function hasMatchingPeriod(player, filters) {
  const periods = Array.isArray(player.periods) ? player.periods : [];
  if (!filters.length) return periods.length > 0;

  return periods.some((period) => (
    filters.every((filter) => {
      const targetValue = getParameterTargetValue(period, filter.metric);
      return typeof targetValue === "number"
        && Number.isFinite(targetValue)
        && targetValue >= filter.min
        && targetValue <= filter.max;
    })
  ));
}

function browserRelativeMentalAxis(difference) {
  const diff = Number(difference);
  if (!Number.isFinite(diff)) return null;
  // Browser card data most consistently treats an absolute difference of 1 as neutral.
  const magnitude = Math.min(5, Math.floor((Math.abs(diff) + 1) / 3));
  if (diff > 0) return magnitude;
  if (diff < 0) return -magnitude;
  return 0;
}

function getParameterTargetValue(period, metric) {
  const metrics = period?.metrics || {};
  if (metric === MENTAL_AXIS_SENSITIVITY) {
    const intelligence = Number(metrics["知性"]);
    const sensitivity = Number(metrics["感性"]);
    if (!Number.isFinite(intelligence) || !Number.isFinite(sensitivity)) return null;
    return browserRelativeMentalAxis(sensitivity - intelligence);
  }
  if (metric === MENTAL_AXIS_ORGANIZATION) {
    const individual = Number(metrics["個人"]);
    const organization = Number(metrics["組織"]);
    if (!Number.isFinite(individual) || !Number.isFinite(organization)) return null;
    return browserRelativeMentalAxis(organization - individual);
  }
  const direct = metrics[metric];
  if (typeof direct === "number" && Number.isFinite(direct)) return direct;
  return direct;
}

const CORE_METRICS = ["スピ", "テク", "パワ"];

function coreTotal(metrics, selected = CORE_METRICS) {
  return selected.reduce((sum, metric) => sum + (metrics?.[metric] || 0), 0);
}

function getStrengthMetrics(player) {
  const periods = Array.isArray(player.periods) ? player.periods : [];
  if (!periods.length) return ["スピ", "テク"];

  const totalByMetric = { スピ: 0, テク: 0, パワ: 0 };
  periods.forEach((period) => {
    const metrics = period?.metrics || {};
    CORE_METRICS.forEach((metric) => {
      totalByMetric[metric] += metrics[metric] || 0;
    });
  });

  const maxOverall = Math.max(...periods.map((p) => coreTotal(p?.metrics || {})));
  const reference = periods.find((p) => coreTotal(p?.metrics || {}) === maxOverall) || periods[0];
  const refMetrics = reference?.metrics || {};

  const refRank = CORE_METRICS
    .map((metric) => ({ metric, value: refMetrics[metric] || 0 }))
    .sort((a, b) => {
      if (b.value !== a.value) return b.value - a.value;
      return CORE_METRICS.indexOf(a.metric) - CORE_METRICS.indexOf(b.metric);
    });

  const first = refRank[0];
  const second = refRank[1];
  const third = refRank[2];

  if (first.value === second.value && second.value === third.value) {
    return [...CORE_METRICS];
  }

  if (second.value === third.value && first.value > second.value) {
    const tie = [second.metric, third.metric].sort((a, b) => {
      if (totalByMetric[b] !== totalByMetric[a]) return totalByMetric[b] - totalByMetric[a];
      return CORE_METRICS.indexOf(a) - CORE_METRICS.indexOf(b);
    });
    const picked = [first.metric, tie[0]];
    const maxByMetric = CORE_METRICS.reduce((acc, metric) => {
      acc[metric] = Math.max(...periods.map((p) => (p?.metrics || {})[metric] || 0));
      return acc;
    }, {});
    const hasAnyEightPlus = CORE_METRICS.some((metric) => (maxByMetric[metric] || 0) >= 8);
    if (hasAnyEightPlus) {
      const filtered = picked.filter((metric) => (maxByMetric[metric] || 0) >= 8);
      if (filtered.length === 1) return filtered;
      if (filtered.length === 2) return filtered;
    }
    return picked;
  }

  const picked = [first.metric, second.metric];
  const maxByMetric = CORE_METRICS.reduce((acc, metric) => {
    acc[metric] = Math.max(...periods.map((p) => (p?.metrics || {})[metric] || 0));
    return acc;
  }, {});
  const hasAnyEightPlus = CORE_METRICS.some((metric) => (maxByMetric[metric] || 0) >= 8);
  if (hasAnyEightPlus) {
    const filtered = picked.filter((metric) => (maxByMetric[metric] || 0) >= 8);
    if (filtered.length === 1) return filtered;
    if (filtered.length === 2) return filtered;
  }
  return picked;
}

function getPeakMetrics(player) {
  const periods = Array.isArray(player.periods) ? player.periods : [];
  if (!periods.length) return player.maxMetrics || {};
  const strengthMetrics = getStrengthMetrics(player);

  let best = periods[0]?.metrics || {};
  let bestScore = coreTotal(best, strengthMetrics);

  for (let i = 1; i < periods.length; i += 1) {
    const m = periods[i]?.metrics || {};
    const score = coreTotal(m, strengthMetrics);
    if (score > bestScore) {
      best = m;
      bestScore = score;
    }
  }

  return best;
}

function getPeakTimeline(player) {
  const periods = Array.isArray(player.periods) ? player.periods : [];
  if (!periods.length) return [];
  const strengthMetrics = getStrengthMetrics(player);

  const scored = periods.map((p) => {
    const m = p?.metrics || {};
    const score = coreTotal(m, strengthMetrics);
    return { season: p?.season, score };
  });
  const maxScore = Math.max(...scored.map((x) => x.score));
  return scored
    .map((x) => {
      if (!x.season) return null;
      if (x.score === maxScore) return { season: x.season, tier: "peak-main" };
      if (x.score === maxScore - 1) return { season: x.season, tier: "peak-sub" };
      if (x.score === maxScore - 2) return { season: x.season, tier: "peak-near" };
      return null;
    })
    .filter(Boolean);
}

function getAptitudeValueFromSegment(seg, code) {
  const key = String(code || "").toUpperCase();
  const area = APTITUDE_AREA_BY_CODE[key];
  if (!area) return null;
  const direct = seg?.hiddenR?.[key];
  if (direct != null) {
    const n = Number(direct);
    if (Number.isFinite(n)) return n;
  }
  const grid = Array.isArray(seg?.grid) ? seg.grid : [];
  const row = grid?.[area.row];
  if (!Array.isArray(row)) return null;
  const v = row[area.col];
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function matchesAptitudeFilters(player) {
  if (!aptitudeFilters.length) return true;
  const segments = Array.isArray(player?.positionHeatmaps) ? player.positionHeatmaps : [];
  return segments.some((seg) => {
    const checks = aptitudeFilters.map((filter) => {
      const normalized = normalizeAptitudeFilter(filter);
      if (!normalized) return true;
      const v = getAptitudeValueFromSegment(seg, normalized.code);
      return typeof v === "number" && v >= normalized.min && v <= normalized.max;
    });
    return aptitudeMatchMode === "any" ? checks.some(Boolean) : checks.every(Boolean);
  });
}

function isNRWhiteByRate(player) {
  const rate = Number(player?.rate);
  return rate !== 4 && rate !== 5 && rate !== 6 && rate !== 7;
}

function isCategoryChipActive(el) {
  return !!el?.classList.contains("is-active");
}

function setCategoryChipActive(el, active) {
  if (!el) return;
  el.classList.toggle("is-active", !!active);
  el.setAttribute("aria-pressed", active ? "true" : "false");
}

function syncNRAllChip() {
  if (!els.nrAllOnly || !els.nrWhiteOnly || !els.nrBronzeOnly || !els.nrSilverOnly || !els.nrGoldOnly) return;
  const allActive =
    isCategoryChipActive(els.nrWhiteOnly) &&
    isCategoryChipActive(els.nrBronzeOnly) &&
    isCategoryChipActive(els.nrSilverOnly) &&
    isCategoryChipActive(els.nrGoldOnly);
  setCategoryChipActive(els.nrAllOnly, allActive);
}

function renderScoutEventFilterOptions() {
  if (!els.scoutEventFilter) return;
  const current = String(els.scoutEventFilter.value || "");
  const sorted = [...scouts].sort((a, b) => {
    const as = String(a?.start || "");
    const bs = String(b?.start || "");
    if (as !== bs) return bs.localeCompare(as);
    return Number(b?.eventId || 0) - Number(a?.eventId || 0);
  });
  const options = ['<option value="">ALL</option>'];
  sorted.forEach((s) => {
    const eventId = Number(s?.eventId || 0);
    if (!Number.isInteger(eventId) || eventId <= 0) return;
    const name = String(s?.name || `Scout ${eventId}`);
    const period = formatEventPeriod(s?.start, s?.end);
    options.push(`<option value="${eventId}">${name} (${period})</option>`);
  });
  els.scoutEventFilter.innerHTML = options.join("");
  if (current) els.scoutEventFilter.value = current;
  renderScoutEventPreview();
}

function renderScoutEventPreview() {
  if (!els.scoutEventPreview || !els.scoutEventFilter) return;
  const eventId = Number(els.scoutEventFilter.value || 0);
  const scout = scoutsByEventId.get(eventId);
  const shouldShow = !!scout?.shopButtonImage;
  if (!shouldShow) {
    els.scoutEventPreview.hidden = true;
    els.scoutEventPreview.innerHTML = "";
    return;
  }
  els.scoutEventPreview.innerHTML = `<img src="${scout.shopButtonImage}" alt="Scout ${eventId}" />`;
  els.scoutEventPreview.hidden = false;
}

function renderCMEventFilterOptions() {
  if (!els.cmEventFilter) return;
  const current = String(els.cmEventFilter.value || "");
  const sorted = [...cmEvents].sort((a, b) => {
    const as = String(a?.start || "");
    const bs = String(b?.start || "");
    if (as !== bs) return bs.localeCompare(as);
    return Number(b?.eventId || 0) - Number(a?.eventId || 0);
  });
  const options = ['<option value="">ALL</option>'];
  sorted.forEach((s) => {
    const eventId = Number(s?.eventId || 0);
    if (!Number.isInteger(eventId) || eventId <= 0) return;
    const name = String(s?.name || `CM ${eventId}`);
    const period = formatEventPeriod(s?.start, s?.end);
    options.push(`<option value="${eventId}">${name} (${period})</option>`);
  });
  els.cmEventFilter.innerHTML = options.join("");
  if (current) els.cmEventFilter.value = current;
}

function updateScoutFilterVisibility() {
  if (!els.scoutFilterWrap || !els.scoutEventFilter) return;
  const show = isCategoryChipActive(els.ssOnly);
  els.scoutFilterWrap.hidden = !show;
  if (!show) {
    els.scoutEventFilter.value = "";
    renderScoutEventPreview();
    return;
  }
  renderScoutEventFilterOptions();
}

function updateCMFilterVisibility() {
  if (!els.cmFilterWrap || !els.cmEventFilter) return;
  const show = isCategoryChipActive(els.cmOnly);
  els.cmFilterWrap.hidden = !show;
  if (!show) {
    els.cmEventFilter.value = "";
    return;
  }
  renderCMEventFilterOptions();
}

function filterPlayers(filters = getParameterFilters()) {
  const query = toHiragana(els.nameQuery.value.trim().toLowerCase());
  const positionFilter = els.positionFilter.value;
  const cmOnly = isCategoryChipActive(els.cmOnly);
  const ssOnly = isCategoryChipActive(els.ssOnly);
  const nrWhiteOnly = isCategoryChipActive(els.nrWhiteOnly);
  const nrBronzeOnly = isCategoryChipActive(els.nrBronzeOnly);
  const nrSilverOnly = isCategoryChipActive(els.nrSilverOnly);
  const nrGoldOnly = isCategoryChipActive(els.nrGoldOnly);
  const nrAllOnly = isCategoryChipActive(els.nrAllOnly);
  const ccOnly = isCategoryChipActive(els.ccOnly);
  const includeRetired = !!els.includeRetired?.checked;
  const scoutEventFilter = Number(els.scoutEventFilter?.value || 0);
  const cmEventFilter = Number(els.cmEventFilter?.value || 0);

  return players.filter((player) => {
    const category = getCategory(player);
    if (player?.retired && !includeRetired) {
      return false;
    }
    const playerName = toHiragana(String(player?.name || "").toLowerCase());
    const playerNameRuby = toHiragana(String(player?.nameRuby || "").toLowerCase());
    const playerType = toHiragana((player.playType || "").toLowerCase());
    const playerModel = normalizedModelSearchName(player);
    if (query) {
      const nameMatched = playerName === query || (!!playerNameRuby && playerNameRuby === query);
      const typeMatched = playerType === query;
      const modelMatched = playerModel === query;
      if (!nameMatched && !typeMatched && !modelMatched) {
        return false;
      }
    }
    if (positionFilter && player.position !== positionFilter) {
      return false;
    }
    if (!matchesAptitudeFilters(player)) {
      return false;
    }

    const hasCategoryFilter =
      cmOnly || ssOnly || nrWhiteOnly || nrBronzeOnly || nrSilverOnly || nrGoldOnly || nrAllOnly || ccOnly;
    if (hasCategoryFilter) {
      const rate = Number(player?.rate);
      const isNR = category === "NR";
      const nrMatched =
        (nrAllOnly && isNR) ||
        (nrWhiteOnly && isNR && isNRWhiteByRate(player)) ||
        (nrBronzeOnly && isNR && rate === 4) ||
        (nrSilverOnly && isNR && (rate === 5 || rate === 6)) ||
        (nrGoldOnly && isNR && rate === 7);
      const categoryMatched =
        nrMatched ||
        (ssOnly && (category === "SS" || category === "CM/SS")) ||
        (cmOnly && (category === "CM" || category === "CM/SS" || hasCategoryMembership(player, "CM"))) ||
        (ccOnly && category === "CC");
      if (!categoryMatched) return false;
    }

    if (scoutEventFilter > 0) {
      const scout = scoutsByEventId.get(scoutEventFilter);
      const scoutIds = Array.isArray(scout?.playerIds) ? scout.playerIds : [];
      if (scoutIds.length > 0) {
        if (!scoutIds.some((x) => Number(x) === Number(player.id))) return false;
      } else {
        const scoutHistory = Array.isArray(player.scoutHistory) ? player.scoutHistory : [];
        if (!scoutHistory.some((x) => Number(x?.eventId || 0) === scoutEventFilter)) {
          return false;
        }
      }
    }
    if (cmEventFilter > 0) {
      const cm = cmEventsByEventId.get(cmEventFilter);
      const cmIds = Array.isArray(cm?.playerIds) ? cm.playerIds : [];
      if (cmIds.length > 0) {
        if (!cmIds.some((x) => Number(x) === Number(player.id))) return false;
      } else {
        const cmHistory = Array.isArray(player.cmHistory) ? player.cmHistory : [];
        if (!cmHistory.some((x) => Number(x?.eventId || 0) === cmEventFilter)) {
          return false;
        }
      }
    }

    if (!filters.length) {
      return true;
    }

    return hasMatchingPeriod(player, filters);
  });
}

function hasActiveSearchCriteria(filters) {
  const hasCategoryFilter = [
    els.nrWhiteOnly, els.nrBronzeOnly, els.nrSilverOnly, els.nrGoldOnly, els.nrAllOnly,
    els.ssOnly, els.cmOnly, els.ccOnly,
  ].some((el) => isCategoryChipActive(el));
  return (
    filters.length > 0 ||
    !!els.nameQuery.value.trim() ||
    !!els.positionFilter.value ||
    aptitudeFilters.length > 0 ||
    Number(els.scoutEventFilter?.value || 0) > 0 ||
    Number(els.cmEventFilter?.value || 0) > 0 ||
    hasCategoryFilter
  );
}

function periodTableHtml(player, staticImg, actionImg) {
  const periods = Array.isArray(player.periods) ? player.periods : [];
  const header = METRICS.map((m) => `<th>${detailMetricLabel(m)}</th>`).join("");
  const tiers = new Map(getPeakTimeline(player).map((x) => [x.season, x.tier]));
  const rows = periods.map((period) => {
    const metrics = period?.metrics || {};
    const values = METRICS.map((m) => `<td>${metrics[m] ?? "-"}</td>`).join("");
    const season = period?.season || "-";
    const tierClass = tiers.get(season) || "peak-none";
    return `<tr><th class="season-cell ${tierClass}">${season}</th>${values}</tr>`;
  }).join("");

  return `
    <div class="expanded-view">
      <div class="expanded-media">
        <div class="thumbs">
          <img loading="lazy" src="${staticImg}" alt="${player.name} 静止" />
          <img loading="lazy" src="${actionImg}" alt="${player.name} アクション" />
        </div>
        ${positionHeatmapsHtml(player)}
      </div>
      <div class="periods-scroll">
        <table class="periods-table">
          <thead>
            <tr><th>期</th>${header}</tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
  `;
}

function positionHeatmapsHtml(player) {
  const segments = Array.isArray(player.positionHeatmaps) ? player.positionHeatmaps : [];
  if (!segments.length) return "";
  const isGK = (player.position || "").toUpperCase() === "GK";
  const singleClass = segments.length === 1 ? "single" : "multi";
  const passiveCodes = new Set([13, 15, 16, 17, 18]);
  const hiddenVal = (seg, key, fallback = null) => {
    const v = seg?.hiddenR?.[key];
    if (v == null) return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(n) : fallback;
  };
  const codeVal = (seg, grid, code) => {
    if (code <= 12) {
      const r = Math.floor((code - 1) / 3);
      const c = (code - 1) % 3;
      return grid?.[r]?.[c] ?? null;
    }
    if (code <= 15) return hiddenVal(seg, `R${code}`, grid?.[4]?.[code - 13] ?? null);
    return hiddenVal(seg, `R${code}`, null);
  };

  const items = segments.map((seg) => {
    const label = seg?.label || "";
    const grid = Array.isArray(seg?.grid) ? seg.grid : [];
    const cells = [];
    for (let r = 0; r < 6; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const code = r * 3 + c + 1;
        const raw = codeVal(seg, grid, code);
        const hasVal = raw != null;
        const n = Math.max(1, Math.min(7, Number(raw) || 1));
        const classes = ["hm-cell"];
        classes.push(`hm-code-${code}`);
        if (passiveCodes.has(code)) {
          classes.push("hm-dim");
        } else if (hasVal) {
          classes.push(`hm-l${n}`);
        }
        cells.push(`<div class="${classes.join(" ")}" style="--r:${r};--c:${c}">${hasVal ? Math.round(Number(raw)) : "-"}</div>`);
      }
    }

    return `
      <div class="pos-heatmap-seg">
        <div class="pos-heatmap-label">${label}</div>
        <div class="pitch-map ${isGK ? "is-gk" : "is-fp"}">
          <div class="pitch-lines"></div>
          <div class="hm-grid">${cells.join("")}</div>
        </div>
      </div>
    `;
  }).join("");

  return `
    <div class="pos-heatmaps-scroll ${singleClass}">
      <div class="pos-heatmaps-track">
        ${items}
      </div>
    </div>
  `;
}

function profileViewHtml(player, staticImg, actionImg) {
  const nationality = player.nationality || (player.nationId != null ? `国籍ID:${player.nationId}` : "-");
  const modelPlayer = player.modelPlayer || "-";
  const modelClass = modelPlayer !== "-"
    ? (modelPlayer.length >= 18 ? " model-xsmall" : modelPlayer.length >= 13 ? " model-small" : "")
    : "";
  const playType = player.playType || "-";
  const description = (player.description || "").trim() || "説明なし";

  return `
    <div class="profile-view">
      <div class="media-row">
        <div class="thumbs">
          <img loading="lazy" src="${staticImg}" alt="${player.name} 静止" />
          <img loading="lazy" src="${actionImg}" alt="${player.name} アクション" />
        </div>
        <div class="profile-side">
          <div class="profile-item"><span class="k">国籍</span><span class="v">${nationality}</span></div>
          <div class="profile-item"><span class="k">モデル</span><span class="v${modelClass}">${modelPlayer}</span></div>
          <div class="profile-item"><span class="k">タイプ</span><span class="v">${playType}</span></div>
        </div>
      </div>
      <div class="profile-description-wrap">
        <div class="profile-description-title">PLAYER DETAIL</div>
        <div class="profile-description">${description}</div>
      </div>
    </div>
  `;
}

function getCardViewMode(playerId) {
  return cardViewModeById.get(playerId) || 0;
}

function cardTabsHtml(playerId, viewMode) {
  const tabs = [
    { mode: 0, label: "STAT" },
    { mode: 1, label: "SZN" },
    { mode: 2, label: "INFO" },
  ];
  return `
    <div class="card-tabs" role="tablist" aria-label="Card View Tabs">
      ${tabs.map((t) => `
        <button
          type="button"
          class="card-tab${viewMode === t.mode ? " is-active" : ""}"
          data-player-id="${playerId}"
          data-mode="${t.mode}"
          role="tab"
          aria-selected="${viewMode === t.mode ? "true" : "false"}"
        >${t.label}</button>
      `).join("")}
    </div>
  `;
}

function swipeDeckHtml(viewMode, normalViewHtml, detailViewHtml, thirdViewHtml) {
  return `
    <div class="swipe-deck" style="--mode:${viewMode}">
      <div class="swipe-track">
        <section class="swipe-pane">${normalViewHtml}</section>
        <section class="swipe-pane">${detailViewHtml}</section>
        <section class="swipe-pane">${thirdViewHtml}</section>
      </div>
    </div>
  `;
}

function mindRelativeAxisHtml(leftLabel, rightLabel, value) {
  const numericValue = Number(value);
  const boundedValue = Number.isFinite(numericValue)
    ? Math.max(-5, Math.min(5, Math.round(numericValue)))
    : 0;
  const position = ((boundedValue + 5) / 10) * 100;
  const ticks = Array.from({ length: 11 }, () => '<span class="mind-relative-tick"></span>').join("");
  return `
    <span class="mind-relative-row" style="--mind-relative-position:${position}%">
      <span class="mind-relative-label">${leftLabel}</span>
      <span class="mind-relative-track" aria-hidden="true">
        <span class="mind-relative-ticks">${ticks}</span>
        <span class="mind-relative-indicator"></span>
      </span>
      <span class="mind-relative-label">${rightLabel}</span>
    </span>
  `;
}

function cardHtml(player) {
  const staticImg = playerImageSrc(player, "static");
  const actionImg = playerImageSrc(player, "action");
  const displayMetrics = getPeakMetrics(player);
  const viewMode = getCardViewMode(player.id);
  const peakTimeline = getPeakTimeline(player);
  const peakHtml = peakTimeline.length
    ? peakTimeline.map((x) => `<span class="peak-chip ${x.tier}">${x.season}</span>`).join("")
    : `<span class="peak-chip peak-near">-</span>`;
  const metricBox = (metric) => {
    const v = displayMetrics?.[metric];
    const value = v == null ? 0 : v;
    const max = 10;
    const bounded = Math.max(0, Math.min(max, Math.round(value)));
    const metricClass =
      metric === "スピ" ? "m-speed" :
      metric === "テク" ? "m-tech" :
      metric === "パワ" ? "m-power" :
      metric === "個性" ? "m-unique" : "";
    const cells = Array.from({ length: 10 }, (_, i) =>
      `<span class="gauge-cell${i < bounded ? " on" : ""}"></span>`
    ).join("");
    return `
      <div class="metric-box ${metricClass}">
        <span class="metric-key">${metricLabel(metric)}</span>
        <div class="metric-body">
          <div class="gauge">
            ${cells}
          </div>
          <span class="metric-num">${v == null ? "-" : v}</span>
        </div>
      </div>
    `;
  };

  const mainMetrics = ["スピ", "テク", "パワ", "個性"];
  const group1 = ["スタ", "ラフ", "人気"];
  const group2 = ["PK", "FK", "CK", "CP"];
  const typeLabel = getCategory(player);
  const typeBadges = categoryBadgesHtmlByPlayer(player);
  const retiredBadge = retiredBadgeHtml(player);
  const hasScoutHistory = scouts.some((s) =>
    (Array.isArray(s?.playerIds) ? s.playerIds : []).some((x) => Number(x) === Number(player.id))
  );
  const hasCMHistory = cmEvents.some((s) =>
    (Array.isArray(s?.playerIds) ? s.playerIds : []).some((x) => Number(x) === Number(player.id))
  );
  const hasAnyListHistory = hasScoutHistory || hasCMHistory;
  const showScoutButton = hasAnyListHistory || typeLabel === "SS" || typeLabel === "CM" || typeLabel === "CM/SS";
  const pos = (player.position || "-").toUpperCase();
  const posClass = positionClass(pos);
  const peakBlock = `<div class="peak-periods peak-in-body">${peakHtml}</div>`;
  let normalViewHtml = `<div class="param-view deferred-pane"></div>`;
  if (viewMode === 0) {
    const mind = {
      zisei: displayMetrics?.["知性"] ?? 0,
      kansei: displayMetrics?.["感性"] ?? 0,
      kojin: displayMetrics?.["個人"] ?? 0,
      soshiki: displayMetrics?.["組織"] ?? 0,
    };
    const sensitivityAxis = browserRelativeMentalAxis(mind.kansei - mind.zisei) ?? 0;
    const organizationAxis = browserRelativeMentalAxis(mind.soshiki - mind.kojin) ?? 0;
    const showRelativeMind = relativeMindChartPlayerIds.has(player.id);

    const cx = 70;
    const cy = 70;
    const r = 54;
    const nTop = Math.max(0, Math.min(30, mind.zisei)) / 30;
    const nRight = Math.max(0, Math.min(30, mind.soshiki)) / 30;
    const nBottom = Math.max(0, Math.min(30, mind.kansei)) / 30;
    const nLeft = Math.max(0, Math.min(30, mind.kojin)) / 30;
    const pTop = `${cx},${cy - r * nTop}`;
    const pRight = `${cx + r * nRight},${cy}`;
    const pBottom = `${cx},${cy + r * nBottom}`;
    const pLeft = `${cx - r * nLeft},${cy}`;
    const areaPoints = `${pTop} ${pRight} ${pBottom} ${pLeft}`;
    normalViewHtml = `
      <div class="param-view">
          <div class="media-row">
            <div class="thumbs">
              <img loading="lazy" src="${staticImg}" alt="${player.name} 静止" />
              <img loading="lazy" src="${actionImg}" alt="${player.name} アクション" />
            </div>
            <button
              type="button"
              class="mind-chart mind-chart-toggle${showRelativeMind ? " is-relative" : ""}"
              data-player-id="${player.id}"
              aria-pressed="${showRelativeMind ? "true" : "false"}"
              aria-label="${showRelativeMind ? "知性・感性・個人・組織の4値表示に戻す" : "知性・感性、個人・組織の相対表示に切り替え"}"
            >
              <span class="mind-chart-absolute" aria-hidden="${showRelativeMind ? "true" : "false"}">
                <svg viewBox="0 0 140 140">
                  <polygon class="grid" points="70,16 124,70 70,124 16,70"></polygon>
                  <polygon class="grid" points="70,34 106,70 70,106 34,70"></polygon>
                  <polygon class="grid" points="70,52 88,70 70,88 52,70"></polygon>
                  <line class="axis" x1="70" y1="16" x2="70" y2="124"></line>
                  <line class="axis" x1="16" y1="70" x2="124" y2="70"></line>
                  <polygon class="area" points="${areaPoints}"></polygon>
                </svg>
                <span class="mind-label top">知性 ${mind.zisei}</span>
                <span class="mind-label right">組織 ${mind.soshiki}</span>
                <span class="mind-label bottom">感性 ${mind.kansei}</span>
                <span class="mind-label left">個人 ${mind.kojin}</span>
              </span>
              <span class="mind-relative-chart" aria-hidden="${showRelativeMind ? "false" : "true"}">
                ${mindRelativeAxisHtml("知性", "感性", sensitivityAxis)}
                ${mindRelativeAxisHtml("個人", "組織", organizationAxis)}
              </span>
            </button>
          </div>
      ${peakBlock}
      <div class="metrics-wrap">
        <div class="metrics main-3">${mainMetrics.map(metricBox).join("")}</div>
        <div class="metric-group">
          <div class="metrics group-4">${group2.map(metricBox).join("")}</div>
        </div>
        <div class="metric-group">
          <div class="metrics group-4">${group1.map(metricBox).join("")}</div>
        </div>
      </div>
      </div>
    `;
  }
  const detailViewHtml = viewMode === 1
    ? periodTableHtml(player, staticImg, actionImg)
    : `<div class="expanded-view deferred-pane"></div>`;
  const thirdViewHtml = viewMode === 2
    ? profileViewHtml(player, staticImg, actionImg)
    : `<div class="profile-view deferred-pane"></div>`;
  const bodyHtml = swipeDeckHtml(viewMode, normalViewHtml, detailViewHtml, thirdViewHtml);
  const cardStateClass = viewMode === 1 ? "is-expanded" : "is-collapsed";

  return `
    <article class="card ${cardStateClass} mode-${viewMode}" data-player-id="${player.id}">
      <div class="card-top">
        ${cardTabsHtml(player.id, viewMode)}
        ${showScoutButton ? `<button type="button" class="scout-list-toggle" data-player-id="${player.id}" aria-label="履歴" ${hasAnyListHistory ? "" : "disabled"}>List</button>` : ""}
        <button type="button" class="usage-toggle" data-player-id="${player.id}" aria-label="使用順位">Rank</button>
        <span class="card-id">ID: ${player.id}</span>
        <div class="card-head-main">
          <h3 class="card-name">
            <span class="badge pos-badge ${posClass}">${pos}</span>
            ${typeBadges}
            <span>${player.name}</span>
            ${retiredBadge}
          </h3>
        </div>
      </div>
      <div class="card-body">
        ${bodyHtml}
      </div>
    </article>
  `;
}

function rerenderSingleCard(playerId) {
  const target = els.results.querySelector(`.card[data-player-id="${playerId}"]`);
  if (!target) {
    render();
    return;
  }
  const player = players.find((p) => p.id === playerId);
  if (!player) return;

  const host = document.createElement("div");
  host.innerHTML = cardHtml(player).trim();
  const next = host.firstElementChild;
  if (!next) return;
  target.replaceWith(next);
}

function render() {
  for (const select of [els.scoutEventFilter, els.cmEventFilter]) {
    const label = select?.nextElementSibling;
    if (label?.classList.contains("event-selection")) {
      label.textContent = select.selectedOptions[0]?.label || "";
    }
  }
  cancelScheduledRender();
  renderJobToken += 1;
  const filters = getParameterFilters();
  const filtered = filterPlayers(filters);
  const hasSearchCriteria = hasActiveSearchCriteria(filters);
  const scoutEventFilter = Number(els.scoutEventFilter?.value || 0);
  const cmEventFilter = Number(els.cmEventFilter?.value || 0);
  const categoryRank = {
    "NR": 0,
    "CC": 1,
    "SS": 2,
    "CM": 3,
    "CM/SS": 3,
    "NA": 4,
    "RT": 99,
  };
  if (cmEventFilter > 0) {
    const event = cmEventsByEventId.get(cmEventFilter);
    const orderMap = new Map(
      (Array.isArray(event?.playerIds) ? event.playerIds : [])
        .map((id, idx) => [Number(id), idx]),
    );
    filtered.sort((a, b) => {
      const ai = orderMap.has(a.id) ? orderMap.get(a.id) : Number.MAX_SAFE_INTEGER;
      const bi = orderMap.has(b.id) ? orderMap.get(b.id) : Number.MAX_SAFE_INTEGER;
      if (ai !== bi) return ai - bi;
      const ar = categoryRank[getCategory(a)] ?? 50;
      const br = categoryRank[getCategory(b)] ?? 50;
      if (ar !== br) return ar - br;
      return (b.bestTotal - a.bestTotal) || a.name.localeCompare(b.name, "ja");
    });
  } else if (scoutEventFilter > 0) {
    const scout = scoutsByEventId.get(scoutEventFilter);
    const orderMap = new Map(
      (Array.isArray(scout?.playerIds) ? scout.playerIds : [])
        .map((id, idx) => [Number(id), idx]),
    );
    filtered.sort((a, b) => {
      const ai = orderMap.has(a.id) ? orderMap.get(a.id) : Number.MAX_SAFE_INTEGER;
      const bi = orderMap.has(b.id) ? orderMap.get(b.id) : Number.MAX_SAFE_INTEGER;
      if (ai !== bi) return ai - bi;
      const ar = categoryRank[getCategory(a)] ?? 50;
      const br = categoryRank[getCategory(b)] ?? 50;
      if (ar !== br) return ar - br;
      return (b.bestTotal - a.bestTotal) || a.name.localeCompare(b.name, "ja");
    });
  } else if (!hasSearchCriteria) {
    filtered.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
  } else {
    filtered.sort((a, b) => {
      const ar = categoryRank[getCategory(a)] ?? 50;
      const br = categoryRank[getCategory(b)] ?? 50;
      if (ar !== br) return ar - br;
      return (b.bestTotal - a.bestTotal) || a.name.localeCompare(b.name, "ja");
    });
  }
  currentFilteredPlayers = filtered;
  renderedCount = 0;
  els.results.innerHTML = "";
  renderNextBatch(true);
}

function cancelScheduledRender() {
  if (scheduledRenderTimer) {
    clearTimeout(scheduledRenderTimer);
    scheduledRenderTimer = 0;
  }
  if (scheduledRenderFrame) {
    cancelAnimationFrame(scheduledRenderFrame);
    scheduledRenderFrame = 0;
  }
}

function scheduleRender(delayMs = 0) {
  cancelScheduledRender();
  const queueFrame = () => {
    scheduledRenderTimer = 0;
    scheduledRenderFrame = requestAnimationFrame(() => {
      scheduledRenderFrame = 0;
      render();
    });
  };
  if (delayMs > 0) {
    scheduledRenderTimer = window.setTimeout(queueFrame, delayMs);
  } else {
    queueFrame();
  }
}

function updateResultSummary() {
  const total = currentFilteredPlayers.length;
  if (total > renderedCount) {
    els.resultCount.textContent = `${total} results (showing ${renderedCount})`;
  } else {
    els.resultCount.textContent = `${total} results`;
  }
  if (els.loadMoreResults) {
    els.loadMoreResults.hidden = renderedCount >= total;
  }
}

function renderNextBatch(reset = false) {
  const jobToken = ++renderJobToken;
  if (reset) {
    renderedCount = 0;
    els.results.innerHTML = "";
  }
  const total = currentFilteredPlayers.length;
  if (renderedCount >= total) {
    updateResultSummary();
    return;
  }
  const nextCount = Math.min(total, renderedCount + RENDER_BATCH_SIZE);
  const appendStep = () => {
    if (jobToken !== renderJobToken) return;
    if (renderedCount >= nextCount) {
      updateResultSummary();
      return;
    }
    const frameCount = Math.min(RENDER_CARDS_PER_FRAME, nextCount - renderedCount);
    const chunk = currentFilteredPlayers.slice(renderedCount, renderedCount + frameCount);
    els.results.insertAdjacentHTML("beforeend", chunk.map((p) => cardHtml(p)).join(""));
    renderedCount += frameCount;
    updateResultSummary();
    if (renderedCount < nextCount) {
      requestAnimationFrame(appendStep);
    }
  };
  requestAnimationFrame(appendStep);
}

async function init() {
  setupModalScrollLock();
  loadStartingLineup();
  loadCloudConfig();
  setCloudStatus(hasCloudConfig() ? "Cloud: ready" : "Cloud: not configured");
  updateMenuState();
  syncMenuButtonSize();
  window.addEventListener("resize", syncMenuButtonSize);

  if (els.resetSearch) els.resetSearch.addEventListener("click", () => {
    cancelScheduledRender();
    clearParameterFilters();
    els.nameQuery.value = "";
    hideNameSuggest();
    [
      els.nrWhiteOnly, els.nrBronzeOnly, els.nrSilverOnly, els.nrGoldOnly, els.nrAllOnly,
      els.ssOnly, els.cmOnly, els.ccOnly,
    ].forEach((el) => setCategoryChipActive(el, false));
    els.positionFilter.value = "";
    clearAptitudeFilters();
    if (els.includeRetired) els.includeRetired.checked = false;
    if (els.scoutEventFilter) els.scoutEventFilter.value = "";
    if (els.cmEventFilter) els.cmEventFilter.value = "";
    updateScoutFilterVisibility();
    updateCMFilterVisibility();
    render();
  });
  if (els.includeRetired) {
    els.includeRetired.addEventListener("change", () => scheduleRender());
  }
  if (els.positionFilter) {
    els.positionFilter.addEventListener("change", () => scheduleRender());
  }
  if (els.nrAllOnly) {
    els.nrAllOnly.addEventListener("click", () => {
      const next = !isCategoryChipActive(els.nrAllOnly);
      [els.nrAllOnly, els.nrWhiteOnly, els.nrBronzeOnly, els.nrSilverOnly, els.nrGoldOnly]
        .forEach((el) => setCategoryChipActive(el, next));
      updateScoutFilterVisibility();
      updateCMFilterVisibility();
      scheduleRender();
    });
  }
  [els.nrWhiteOnly, els.nrBronzeOnly, els.nrSilverOnly, els.nrGoldOnly].forEach((el) => {
    if (!el) return;
    el.addEventListener("click", () => {
      setCategoryChipActive(el, !isCategoryChipActive(el));
      syncNRAllChip();
      updateScoutFilterVisibility();
      updateCMFilterVisibility();
      scheduleRender();
    });
  });
  [els.ccOnly, els.ssOnly, els.cmOnly].forEach((el) => {
    if (!el) return;
    el.addEventListener("click", () => {
      setCategoryChipActive(el, !isCategoryChipActive(el));
      updateScoutFilterVisibility();
      updateCMFilterVisibility();
      scheduleRender();
    });
  });

  if (els.scoutEventFilter) {
    els.scoutEventFilter.addEventListener("change", () => {
      renderScoutEventPreview();
      scheduleRender();
    });
  }
  if (els.cmEventFilter) {
    els.cmEventFilter.addEventListener("change", () => scheduleRender());
  }
  if (els.nameQuery) {
    els.nameQuery.addEventListener("input", (e) => {
      updateNameSuggest();
      if (e.isComposing || e.keyCode === 229) return;
      scheduleRender(NAME_SEARCH_DEBOUNCE_MS);
    });
    els.nameQuery.addEventListener("compositionend", () => {
      updateNameSuggest();
      scheduleRender(NAME_SEARCH_DEBOUNCE_MS);
    });
    els.nameQuery.addEventListener("focus", updateNameSuggest);
    els.nameQuery.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.isComposing || e.keyCode === 229) return;
      e.preventDefault();
      cancelScheduledRender();
      hideNameSuggest();
      render();
      els.nameQuery.blur();
    });
  }
  if (els.nameSuggest) {
    els.nameSuggest.addEventListener("click", (e) => {
      const btn = e.target.closest(".name-suggest-item");
      if (!btn || !els.nameQuery) return;
      const name = String(btn.dataset.name || "");
      els.nameQuery.value = name;
      cancelScheduledRender();
      hideNameSuggest();
      render();
    });
  }
  if (els.loadMoreResults) {
    els.loadMoreResults.addEventListener("click", () => renderNextBatch(false));
  }
  if (els.aptitudePickerOpen) {
    els.aptitudePickerOpen.addEventListener("click", openAptitudeModal);
  }
  if (els.aptitudeBackdrop) {
    els.aptitudeBackdrop.addEventListener("click", closeAptitudeModal);
  }
  if (els.aptitudeClose) {
    els.aptitudeClose.addEventListener("click", closeAptitudeModal);
  }
  if (els.aptitudeMatchAll) {
    els.aptitudeMatchAll.addEventListener("click", () => setDraftAptitudeMatchMode("all"));
  }
  if (els.aptitudeMatchAny) {
    els.aptitudeMatchAny.addEventListener("click", () => setDraftAptitudeMatchMode("any"));
  }
  if (els.aptitudeDirectionAbove) {
    els.aptitudeDirectionAbove.addEventListener("click", () => setDraftAptitudeDirection("gte"));
  }
  if (els.aptitudeDirectionBelow) {
    els.aptitudeDirectionBelow.addEventListener("click", () => setDraftAptitudeDirection("lte"));
  }
  if (els.aptitudeGrid) {
    els.aptitudeGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".aptitude-area-cell");
      if (!btn) return;
      cycleDraftAptitudeArea(btn.dataset.code);
    });
  }
  if (els.aptitudeRows) {
    els.aptitudeRows.addEventListener("click", (e) => {
      const remove = e.target.closest(".aptitude-row-remove");
      if (!remove) return;
      const row = remove.closest(".aptitude-row");
      if (!row) return;
      draftAptitudeFilters = draftAptitudeFilters.filter((filter) => filter.code !== row.dataset.code);
      renderAptitudePicker();
    });
  }
  if (els.aptitudeClear) {
    els.aptitudeClear.addEventListener("click", clearDraftAptitudeFilters);
  }
  if (els.aptitudeApply) {
    els.aptitudeApply.addEventListener("click", applyAptitudeFilters);
  }
  if (els.parameterPickerOpen) {
    els.parameterPickerOpen.addEventListener("click", openParameterModal);
  }
  if (els.parameterBackdrop) {
    els.parameterBackdrop.addEventListener("click", closeParameterModal);
  }
  if (els.parameterClose) {
    els.parameterClose.addEventListener("click", closeParameterModal);
  }
  if (els.parameterRows) {
    els.parameterRows.addEventListener("input", (e) => {
      const input = e.target.closest(".parameter-range-input");
      if (!input) return;
      updateDraftParameterRange(input.closest(".parameter-range-row"), input);
    });
    els.parameterRows.addEventListener("click", (e) => {
      const gaugeCell = e.target.closest(".parameter-gauge-cell");
      if (gaugeCell) {
        selectDraftParameterGauge(gaugeCell.closest(".parameter-range-row"), gaugeCell.dataset.value);
        return;
      }
      const direction = e.target.closest(".parameter-direction-toggle");
      if (direction) {
        toggleDraftParameterDirection(direction.closest(".parameter-range-row"));
        return;
      }
      const reset = e.target.closest(".parameter-range-reset");
      if (!reset) return;
      resetDraftParameterRow(reset.closest(".parameter-range-row"));
    });
  }
  if (els.parameterClear) {
    els.parameterClear.addEventListener("click", clearDraftParameterFilters);
  }
  if (els.parameterApply) {
    els.parameterApply.addEventListener("click", applyParameterFilters);
  }
  if (els.menuButton) {
    els.menuButton.addEventListener("click", () => {
      if (!els.menuPanel) return;
      els.menuPanel.classList.toggle("is-open");
    });
  }
  if (els.playersButton) {
    els.playersButton.addEventListener("click", () => {
      closeMenuPanel();
    });
  }
  if (els.myTeamButton) {
    els.myTeamButton.addEventListener("click", () => {
      closeMenuPanel();
      window.location.href = "./myteam.html";
    });
  }
  if (els.formationsButton) {
    els.formationsButton.addEventListener("click", () => {
      closeMenuPanel();
      window.location.href = "./formations.html";
    });
  }
  if (els.coachesButton) {
    els.coachesButton.addEventListener("click", () => {
      closeMenuPanel();
      window.location.href = "./coaches.html";
    });
  }
  if (els.collectionsButton) {
    els.collectionsButton.addEventListener("click", () => {
      closeMenuPanel();
      window.location.href = "./collections.html";
    });
  }
  if (els.stocksButton) {
    els.stocksButton.addEventListener("click", () => {
      closeMenuPanel();
      window.location.href = "./stocks.html";
    });
  }
  if (els.loginButton) {
    els.loginButton.addEventListener("click", () => {
      closeMenuPanel();
      openLoginModal();
    });
  }
  const pageParams = new URLSearchParams(window.location.search);
  if (pageParams.get("openLogin") === "1") {
    openLoginModal();
    pageParams.delete("openLogin");
    const next = `${window.location.pathname}${pageParams.toString() ? `?${pageParams.toString()}` : ""}${window.location.hash || ""}`;
    window.history.replaceState({}, "", next);
  }
  if (els.logoutButton) {
    els.logoutButton.addEventListener("click", () => {
      closeMenuPanel();
      logoutLineupKey();
    });
  }
  document.addEventListener("click", (e) => {
    if (!els.menuPanel || !els.menuButton) return;
    if (!els.menuPanel.classList.contains("is-open")) return;
    if (e.target.closest("#menuButton") || e.target.closest("#menuPanel")) return;
    closeMenuPanel();
  });
  document.addEventListener("click", (e) => {
    if (!els.nameSuggest || !els.nameQuery || els.nameSuggest.hidden) return;
    if (e.target.closest("#nameQuery") || e.target.closest("#nameSuggest")) return;
    hideNameSuggest();
  });
  els.results.addEventListener("click", (e) => {
    const mindChartBtn = e.target.closest(".mind-chart-toggle");
    if (mindChartBtn) {
      const mindPlayerId = Number(mindChartBtn.dataset.playerId);
      if (!Number.isInteger(mindPlayerId)) return;
      const showRelativeMind = !mindChartBtn.classList.contains("is-relative");
      mindChartBtn.classList.toggle("is-relative", showRelativeMind);
      mindChartBtn.setAttribute("aria-pressed", showRelativeMind ? "true" : "false");
      mindChartBtn.setAttribute(
        "aria-label",
        showRelativeMind
          ? "知性・感性・個人・組織の4値表示に戻す"
          : "知性・感性、個人・組織の相対表示に切り替え"
      );
      const absoluteChart = mindChartBtn.querySelector(".mind-chart-absolute");
      const relativeChart = mindChartBtn.querySelector(".mind-relative-chart");
      if (absoluteChart) absoluteChart.setAttribute("aria-hidden", showRelativeMind ? "true" : "false");
      if (relativeChart) relativeChart.setAttribute("aria-hidden", showRelativeMind ? "false" : "true");
      if (showRelativeMind) relativeMindChartPlayerIds.add(mindPlayerId);
      else relativeMindChartPlayerIds.delete(mindPlayerId);
      return;
    }
    const usageBtn = e.target.closest(".usage-toggle");
    if (usageBtn) {
      const usageId = Number(usageBtn.dataset.playerId);
      if (Number.isInteger(usageId)) {
        openUsageModal(usageId);
      }
      return;
    }
    const scoutBtn = e.target.closest(".scout-list-toggle");
    if (scoutBtn) {
      const scoutId = Number(scoutBtn.dataset.playerId);
      if (Number.isInteger(scoutId)) {
        openScoutListModal(scoutId);
      }
      return;
    }
    const lineupBtn = e.target.closest(".lineup-toggle");
    if (lineupBtn) {
      const lineupId = Number(lineupBtn.dataset.playerId);
      if (Number.isInteger(lineupId)) {
        if (!isLoggedIn()) {
          pendingLoginForAddPlayerId = lineupId;
          openLoginModal();
        } else {
          openLineupModal(lineupId);
        }
      }
      return;
    }
    const tabBtn = e.target.closest(".card-tab");
    if (!tabBtn) return;
    const id = Number(tabBtn.dataset.playerId);
    const mode = Number(tabBtn.dataset.mode);
    if (!Number.isInteger(id)) return;
    if (!Number.isInteger(mode) || mode < 0 || mode > 2) return;
    cardViewModeById.set(id, mode);
    rerenderSingleCard(id);
  });

  if (els.lineupBackdrop) {
    els.lineupBackdrop.addEventListener("click", closeLineupModal);
  }
  if (els.lineupClose) {
    els.lineupClose.addEventListener("click", closeLineupModal);
  }
  if (els.lineupStarterMode) {
    els.lineupStarterMode.addEventListener("click", () => {
      if (!Number.isInteger(Number(pendingLineupPlayerId))) return;
      lineupRegisterMode = "starter";
      setLineupModalTitle(true, "スタメン登録");
      renderLineupModeSwitch();
      openLineupModal(Number(pendingLineupPlayerId));
    });
  }
  if (els.lineupSuccessorMode) {
    els.lineupSuccessorMode.addEventListener("click", () => {
      if (!Number.isInteger(Number(pendingLineupPlayerId))) return;
      lineupRegisterMode = "successor";
      setLineupModalTitle(true, "後継選手登録");
      renderLineupModeSwitch();
      openLineupModal(Number(pendingLineupPlayerId));
    });
  }
  if (els.lineupSlots) {
    els.lineupSlots.addEventListener("click", (e) => {
      const slotBtn = e.target.closest(".lineup-slot");
      if (!slotBtn || pendingLineupPlayerId == null) return;
      const slotIndex = Number(slotBtn.dataset.slotIndex);
      if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= LINEUP_SIZE) return;
      const player = players.find((p) => p.id === pendingLineupPlayerId);
      if (!player) return;
      openSeasonModal(player, slotIndex, lineupRegisterMode);
    });
  }
  if (els.seasonBackdrop) {
    els.seasonBackdrop.addEventListener("click", closeSeasonModal);
  }
  if (els.seasonClose) {
    els.seasonClose.addEventListener("click", closeSeasonModal);
  }
  if (els.seasonCancel) {
    els.seasonCancel.addEventListener("click", closeSeasonModal);
  }
  if (els.seasonApply) {
    els.seasonApply.addEventListener("click", async () => {
      const playerId = Number(pendingLineupPlayerId);
      const slotIndex = Number(pendingLineupSlotIndex);
      const selectedSeason = normalizeSeasonInput(els.seasonSelect?.value || "");
      const mode = pendingLineupMode === "successor" ? "successor" : "starter";
      if (!Number.isInteger(playerId)) return;
      if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= LINEUP_SIZE) return;
      if (!selectedSeason) return;
      if (mode === "successor") {
        const player = players.find((p) => p.id === playerId);
        if (!player) return;
        openSuccessorSourceModal(player, slotIndex, selectedSeason);
        closeSeasonModal();
        return;
      } else {
        const currentEntry = startingLineup[slotIndex];
        const currentSuccessor = normalizeSuccessor(currentEntry?.successor);
        startingLineup[slotIndex] = { playerId, season: selectedSeason, successor: currentSuccessor };
      }
      saveStartingLineup();
      const player = players.find((p) => p.id === playerId);
      if (els.lineupTarget) {
        els.lineupTarget.textContent = mode === "successor"
          ? (player ? `${player.name}選手の後継選手登録が完了しました` : "後継選手の登録が完了しました")
          : (player ? `${player.name}選手の登録が完了しました` : "選手の登録が完了しました");
      }
      lineupSlotsLocked = true;
      renderLineupSlots();
      if (hasCloudConfig()) {
        try {
          await cloudSaveLineup();
          setCloudStatus("Cloud: saved");
        } catch (e) {
          setCloudStatus(`Cloud save failed: ${e.message}`, true);
        }
      }
      closeSeasonModal();
    });
  }
  if (els.loginBackdrop) {
    els.loginBackdrop.addEventListener("click", closeLoginModal);
  }
  if (els.loginClose) {
    els.loginClose.addEventListener("click", closeLoginModal);
  }
  if (els.signupOpen) {
    els.signupOpen.addEventListener("click", () => {
      closeLoginModal();
      openSignupModal();
    });
  }
  if (els.loginApply) {
    els.loginApply.addEventListener("click", async () => {
      const key = String(els.loginLineupKey?.value || "").trim();
      const prevKey = String(cloudConfig.lineupKey || "").trim();
      if (!saveCloudConfig(key)) return;
      updateMenuState();
      try {
        const ok = await cloudLoadLineup();
        if (!ok) {
          const create = window.confirm("入力されたIDの登録はありません。IDを新規作成しますか？");
          if (!create) {
            saveCloudConfig(prevKey);
            updateMenuState();
            return;
          }
          startingLineup = Array.from({ length: LINEUP_SIZE }, () => null);
          saveStartingLineup();
          await cloudSaveLineup();
          setCloudStatus("Cloud: key created");
        } else {
          setCloudStatus("Cloud: loaded");
        }
      } catch (e) {
        saveCloudConfig(prevKey);
        updateMenuState();
        setCloudStatus(`Cloud load failed: ${e.message}`, true);
        return;
      }
      closeLoginModal();
      if (Number.isInteger(pendingLoginForAddPlayerId)) {
        const id = pendingLoginForAddPlayerId;
        pendingLoginForAddPlayerId = null;
        openLineupModal(id);
      } else {
        const returnPath = consumePostLoginReturnPath();
        if (returnPath) {
          window.location.href = returnPath;
          return;
        }
      }
    });
  }
  if (els.signupBackdrop) {
    els.signupBackdrop.addEventListener("click", closeSignupModal);
  }
  if (els.signupClose) {
    els.signupClose.addEventListener("click", closeSignupModal);
  }
  if (els.signupCancel) {
    els.signupCancel.addEventListener("click", closeSignupModal);
  }
  if (els.signupApply) {
    els.signupApply.addEventListener("click", async () => {
      const key = String(els.signupLineupKey?.value || "").trim();
      if (!saveCloudConfig(key)) return;
      updateMenuState();
      try {
        startingLineup = Array.from({ length: LINEUP_SIZE }, () => null);
        saveStartingLineup();
        await cloudSaveLineup();
        setCloudStatus("Cloud: key created");
      } catch (e) {
        setCloudStatus(`Cloud create failed: ${e.message}`, true);
      }
      closeSignupModal();
      if (Number.isInteger(pendingLoginForAddPlayerId)) {
        const id = pendingLoginForAddPlayerId;
        pendingLoginForAddPlayerId = null;
        openLineupModal(id);
      } else {
        const returnPath = consumePostLoginReturnPath();
        if (returnPath) {
          window.location.href = returnPath;
          return;
        }
      }
    });
  }
  if (els.settingBackdrop) {
    els.settingBackdrop.addEventListener("click", closeSettingModal);
  }
  if (els.settingClose) {
    els.settingClose.addEventListener("click", closeSettingModal);
  }
  if (els.scoutListBackdrop) {
    els.scoutListBackdrop.addEventListener("click", closeScoutListModal);
  }
  if (els.scoutListClose) {
    els.scoutListClose.addEventListener("click", closeScoutListModal);
  }
  if (els.usageBackdrop) {
    els.usageBackdrop.addEventListener("click", closeUsageModal);
  }
  if (els.usageClose) {
    els.usageClose.addEventListener("click", closeUsageModal);
  }
  if (els.usageSort) {
    els.usageSort.addEventListener("click", (e) => {
      const sourceBtn = e.target.closest("[data-usage-source]");
      if (!sourceBtn) return;
      const mode = String(sourceBtn.dataset.usageSource || "cc");
      if (!["cc", "rohm", "rohm-person"].includes(mode)) return;
      currentUsageSourceMode = mode;
      renderUsageModalContent();
    });
  }
  if (els.scoutListItems) {
    els.scoutListItems.addEventListener("click", (e) => {
      const btn = e.target.closest(".scout-list-item");
      if (!btn) return;
      const eventId = Number(btn.dataset.eventId);
      const source = String(btn.dataset.source || "scout");
      if (!Number.isInteger(eventId)) return;
      closeScoutListModal();
      renderListResultsByEvent(eventId, source);
    });
  }
  if (els.renameIdApply) {
    els.renameIdApply.addEventListener("click", async () => {
      const oldKey = String(cloudConfig.lineupKey || "").trim();
      const newKey = String(els.renameLineupKey?.value || "").trim();
      if (!oldKey || !newKey) return;
      if (oldKey === newKey) {
        closeSettingModal();
        return;
      }
      try {
        const prevKey = oldKey;
        if (!saveCloudConfig(newKey)) return;
        const exists = await cloudLineupExists(newKey);
        if (exists) {
          window.alert("そのIDは既に使われています。別のIDを入力してください。");
          saveCloudConfig(prevKey);
          updateMenuState();
          return;
        }
        startingLineup = normalizeLineupArray(startingLineup);
        await cloudSaveLineup();
        await cloudDeleteLineupById(prevKey);
        saveStartingLineup();
        updateMenuState();
        closeSettingModal();
      } catch (e) {
        setCloudStatus(`Cloud rename failed: ${e.message}`, true);
        const msg = e?.message === "delete_not_applied"
          ? "Rename後の旧ID削除に失敗しました。SupabaseのDelete権限を確認してください。"
          : "Rename IDに失敗しました。";
        window.alert(msg);
      }
    });
  }
  if (els.deleteIdApply) {
    els.deleteIdApply.addEventListener("click", async () => {
      const key = String(cloudConfig.lineupKey || "").trim();
      if (!key) {
        window.alert("TeamIDが未設定です。");
        return;
      }
      const ok = window.confirm("このIDを削除します。よろしいですか？");
      if (!ok) return;
      try {
        await cloudDeleteLineupById(key);
        startingLineup = Array.from({ length: LINEUP_SIZE }, () => null);
        saveStartingLineup();
        logoutLineupKey();
        closeSettingModal();
      } catch (e) {
        setCloudStatus(`Cloud delete failed: ${e.message}`, true);
        const msg = e?.message === "delete_not_applied"
          ? "Delete IDに失敗しました。SupabaseのDelete権限を確認してください。"
          : "Delete IDに失敗しました。";
        window.alert(msg);
      }
    });
  }
  if (els.successorSourceBackdrop) {
    els.successorSourceBackdrop.addEventListener("click", closeSuccessorSourceModal);
  }
  if (els.successorSourceClose) {
    els.successorSourceClose.addEventListener("click", closeSuccessorSourceModal);
  }
  if (els.successorSourceCancel) {
    els.successorSourceCancel.addEventListener("click", closeSuccessorSourceModal);
  }
  if (els.successorSourceType) {
    els.successorSourceType.addEventListener("change", syncSuccessorSourceInput);
  }
  if (els.successorSourceApply) {
    els.successorSourceApply.addEventListener("click", async () => {
      const draft = pendingSuccessorRegistration;
      if (!draft) return;
      const sourceType = els.successorSourceType?.value === "custom" ? "custom" : "self";
      const source = sourceType === "custom"
        ? String(els.successorSourceInput?.value || "").trim()
        : "自チーム";
      if (!source) return;

      const slotIndex = Number(draft.slotIndex);
      const playerId = Number(draft.playerId);
      const season = normalizeSeasonInput(draft.season || "");
      if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= LINEUP_SIZE) return;
      if (!Number.isInteger(playerId) || !season) return;

      const currentEntry = startingLineup[slotIndex];
      const currentMainId = Number(currentEntry?.playerId);
      if (!Number.isInteger(currentMainId)) return;
      startingLineup[slotIndex] = {
        ...currentEntry,
        successor: { playerId, season, source },
      };
      saveStartingLineup();
      const player = players.find((p) => p.id === playerId);
      if (els.lineupTarget) {
        els.lineupTarget.textContent = player
          ? `${player.name}選手の後継選手登録が完了しました`
          : "後継選手の登録が完了しました";
      }
      lineupSlotsLocked = true;
      renderLineupSlots();
      if (hasCloudConfig()) {
        try {
          await cloudSaveLineup();
          setCloudStatus("Cloud: saved");
        } catch (e) {
          setCloudStatus(`Cloud save failed: ${e.message}`, true);
        }
      }
      closeSuccessorSourceModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && els.lineupModal && !els.lineupModal.hidden) {
      closeLineupModal();
      return;
    }
    if (e.key === "Escape" && els.seasonModal && !els.seasonModal.hidden) {
      closeSeasonModal();
      return;
    }
    if (e.key === "Escape" && els.loginModal && !els.loginModal.hidden) {
      closeLoginModal();
      closeMenuPanel();
      return;
    }
    if (e.key === "Escape" && els.signupModal && !els.signupModal.hidden) {
      closeSignupModal();
      closeMenuPanel();
      return;
    }
    if (e.key === "Escape" && els.successorSourceModal && !els.successorSourceModal.hidden) {
      closeSuccessorSourceModal();
      return;
    }
    if (e.key === "Escape" && els.settingModal && !els.settingModal.hidden) {
      closeSettingModal();
      return;
    }
    if (e.key === "Escape" && els.scoutListModal && !els.scoutListModal.hidden) {
      closeScoutListModal();
      return;
    }
    if (e.key === "Escape" && els.usageModal && !els.usageModal.hidden) {
      closeUsageModal();
      return;
    }
    if (e.key === "Escape" && els.parameterModal && !els.parameterModal.hidden) {
      closeParameterModal();
      return;
    }
    if (e.key === "Escape" && els.nameSuggest && !els.nameSuggest.hidden) {
      hideNameSuggest();
    }
  });

  loadSiteMeta();
  const [res, formationsRes, rohmRes] = await Promise.all([
    fetchWithTimeout("./data.json?v=20260811-cm331-v1"),
    fetchWithTimeout("./formations_data.json?v=20260601-cc2627").catch(() => null),
    fetchWithTimeout(ROHM_SLOT_DATA_URL).catch(() => null),
  ]);
  const data = await res.json();
  const formationData = formationsRes ? await formationsRes.json().catch(() => ({})) : {};
  const rohmData = rohmRes ? await rohmRes.json().catch(() => ({})) : {};
  players = data.players || [];
  rebuildPlayerByIdIndex();
  formations = Array.isArray(formationData.formations) ? formationData.formations : [];
  buildPlayerUsageIndex(formations);
  buildPlayerRohmUsageIndex(rohmData, formations);
  syncProfileSideWidthFromPlayers(players);
  scouts = Array.isArray(data.scouts) ? data.scouts : [];
  cmEvents = Array.isArray(data.cmEvents) ? data.cmEvents : [];
  scoutsByEventId.clear();
  scouts.forEach((s) => {
    const eventId = Number(s?.eventId || 0);
    if (Number.isInteger(eventId)) scoutsByEventId.set(eventId, s);
  });
  cmEventsByEventId.clear();
  cmEvents.forEach((s) => {
    const eventId = Number(s?.eventId || 0);
    if (Number.isInteger(eventId)) cmEventsByEventId.set(eventId, s);
  });
  appUpdatedAtJst = APP_UPDATED_AT_JST;
  syncAptitudeAreaLabel();
  updateParameterSummary();
  syncNRAllChip();
  renderScoutEventFilterOptions();
  renderCMEventFilterOptions();
  updateScoutFilterVisibility();
  updateCMFilterVisibility();
  renderHeaderMeta();
  refreshUpdatedAtFromGitHub();
  render();
}

init().catch((e) => {
  els.metaText.textContent = "Failed to load data.";
  console.error(e);
});
