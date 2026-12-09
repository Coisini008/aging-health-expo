const I18N = {
  zh: {
    siteTitle: "高齡健康展覽公告網",
    siteSubtitle: "輔具・長照・遠距醫療・智慧醫療（自動更新）",
    scopeDomestic: "國內展覽",
    scopeInternational: "國外展覽",
    langToggleLabel: "English",
    autoUpdateText: "系統每日自動同步國內外展覽資訊",
    lastUpdatedLabel: "最後更新：",
    labelCategories: "主題領域：",
    searchPlaceholder: "搜尋展覽名稱、城市或主辦單位...",
    resetFilters: "清除篩選",
    emptyStateText: "目前沒有符合篩選條件的展覽。",
    emptyResetBtn: "顯示全部展覽",
    footerNote: "僅提供高齡健康領域展覽公告資訊・資料由自動化排程定期更新",
    resultsCount: (n) => `顯示 ${n} 筆展覽`,
    statusOptions: {
      all: "全部時間狀態",
      active: "即將舉辦 / 展覽中",
      past: "已結束",
    },
    categories: {
      assistive_tech: "輔具",
      long_term_care: "長照",
      telemedicine: "遠距醫療",
      smart_healthcare: "智慧醫療",
    },
    venueGroups: {
      domestic: [
        { id: "all", label: "全部國內場館" },
        { id: "tainex", label: "南港展覽館" },
        { id: "twtc", label: "台北世貿中心" },
        { id: "other_tw", label: "其他場館（高雄等）" },
      ],
      international: [
        { id: "all", label: "全部國外地區" },
        { id: "asia", label: "亞太地區" },
        { id: "europe", label: "歐洲地區" },
        { id: "americas_me", label: "美洲與中東" },
      ],
    },
    badges: {
      ongoing: "展覽中",
      past: "已結束",
      upcomingDays: (d) => (d === 0 ? "今日開展" : `還有 ${d} 天`),
    },
    btnOfficial: "前往官網",
    btnCalendar: "加入行事曆",
    organizerPrefix: "主辦：",
  },
  en: {
    siteTitle: "Aging & Health Expo Hub",
    siteSubtitle: "Assistive Tech · Long-Term Care · Telemedicine · Smart Healthcare",
    scopeDomestic: "Domestic (TW)",
    scopeInternational: "International",
    langToggleLabel: "繁體中文",
    autoUpdateText: "Automated daily sync for domestic & global aging-health expos",
    lastUpdatedLabel: "Last Updated: ",
    labelCategories: "Topics:",
    searchPlaceholder: "Search expo name, city, or organizer...",
    resetFilters: "Reset Filters",
    emptyStateText: "No exhibitions match your current filters.",
    emptyResetBtn: "Show All Exhibitions",
    footerNote: "Exhibition announcements only · Automatically updated via scheduled pipeline",
    resultsCount: (n) => `Showing ${n} exhibition${n === 1 ? "" : "s"}`,
    statusOptions: {
      all: "All Dates",
      active: "Upcoming & Ongoing",
      past: "Past Events",
    },
    categories: {
      assistive_tech: "Assistive Tech",
      long_term_care: "Long-Term Care",
      telemedicine: "Telemedicine",
      smart_healthcare: "Smart Healthcare",
    },
    venueGroups: {
      domestic: [
        { id: "all", label: "All Taiwan Venues" },
        { id: "tainex", label: "TaiNEX (Nangang)" },
        { id: "twtc", label: "TWTC (World Trade Center)" },
        { id: "other_tw", label: "Other Venues (Kaohsiung, etc.)" },
      ],
      international: [
        { id: "all", label: "All Regions" },
        { id: "asia", label: "Asia-Pacific" },
        { id: "europe", label: "Europe" },
        { id: "americas_me", label: "Americas & Middle East" },
      ],
    },
    badges: {
      ongoing: "Ongoing",
      past: "Ended",
      upcomingDays: (d) => (d === 0 ? "Starts Today" : `In ${d} day${d === 1 ? "" : "s"}`),
    },
    btnOfficial: "Official Site",
    btnCalendar: "Add to Calendar",
    organizerPrefix: "Organizer: ",
  },
};

const state = {
  data: null,
  scope: "domestic", // "domestic" | "international"
  lang: "zh", // "zh" | "en"
  venueGroup: "all",
  categories: new Set(),
  statusFilter: "all", // "all" | "active" | "past"
  search: "",
};

const els = {
  siteTitle: document.getElementById("site-title"),
  siteSubtitle: document.getElementById("site-subtitle"),
  btnDomestic: document.getElementById("btn-scope-domestic"),
  btnInternational: document.getElementById("btn-scope-international"),
  btnLangToggle: document.getElementById("btn-lang-toggle"),
  langLabel: document.getElementById("lang-label"),
  autoUpdateText: document.getElementById("auto-update-text"),
  lastUpdatedLabel: document.getElementById("last-updated-label"),
  lastUpdatedTime: document.getElementById("last-updated-time"),
  venueTabs: document.getElementById("venue-tabs"),
  labelCategories: document.getElementById("label-categories"),
  categoryChips: document.getElementById("category-chips"),
  statusFilter: document.getElementById("status-filter"),
  searchInput: document.getElementById("search-input"),
  resultsCount: document.getElementById("results-count"),
  btnResetFilters: document.getElementById("btn-reset-filters"),
  expoGrid: document.getElementById("expo-grid"),
  emptyState: document.getElementById("empty-state"),
  emptyStateText: document.getElementById("empty-state-text"),
  btnEmptyReset: document.getElementById("btn-empty-reset"),
  footerNote: document.getElementById("footer-note"),
};

function getTodayDateOnly() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseDateOnly(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function getExpoStatus(expo) {
  const today = getTodayDateOnly();
  const start = parseDateOnly(expo.start_date);
  const end = parseDateOnly(expo.end_date);

  if (today > end) {
    return { type: "past", daysUntil: -1 };
  }
  if (today >= start && today <= end) {
    return { type: "ongoing", daysUntil: 0 };
  }
  const diffDays = Math.ceil((start - today) / (1000 * 60 * 60 * 24));
  return { type: "upcoming", daysUntil: diffDays };
}

function formatDateRange(startStr, endStr) {
  return `${startStr.replace(/-/g, "/")} – ${endStr.replace(/-/g, "/")}`;
}

function buildGoogleCalendarUrl(expo, lang) {
  const info = expo[lang];
  const start = expo.start_date.replace(/-/g, "");
  const endDate = parseDateOnly(expo.end_date);
  endDate.setDate(endDate.getDate() + 1);
  const end =
    endDate.getFullYear().toString() +
    String(endDate.getMonth() + 1).padStart(2, "0") +
    String(endDate.getDate()).padStart(2, "0");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: info.name,
    dates: `${start}/${end}`,
    location: `${info.venue}, ${info.city}`,
    details: `${info.description}\n\n${expo.url}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function formatLastUpdated(isoStr, lang) {
  if (!isoStr) return "--";
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  return d.toLocaleString(lang === "zh" ? "zh-TW" : "en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getVenueLabel(venueGroupId, scope, lang) {
  const groups = I18N[lang].venueGroups[scope];
  const found = groups.find((g) => g.id === venueGroupId);
  return found ? found.label : venueGroupId;
}

function renderStaticTexts() {
  const t = I18N[state.lang];
  document.documentElement.lang = state.lang === "zh" ? "zh-Hant" : "en";

  els.siteTitle.textContent = t.siteTitle;
  els.siteSubtitle.textContent = t.siteSubtitle;
  els.btnDomestic.querySelector("[data-i18n='scope_domestic']").textContent = t.scopeDomestic;
  els.btnInternational.querySelector("[data-i18n='scope_international']").textContent = t.scopeInternational;
  els.langLabel.textContent = t.langToggleLabel;

  els.autoUpdateText.textContent = t.autoUpdateText;
  els.lastUpdatedLabel.textContent = t.lastUpdatedLabel;
  if (state.data) {
    els.lastUpdatedTime.textContent = formatLastUpdated(state.data.last_updated, state.lang);
  }

  els.labelCategories.textContent = t.labelCategories;
  els.searchInput.placeholder = t.searchPlaceholder;
  els.btnResetFilters.textContent = t.resetFilters;
  els.emptyStateText.textContent = t.emptyStateText;
  els.btnEmptyReset.textContent = t.emptyResetBtn;
  els.footerNote.textContent = t.footerNote;

  // Scope buttons active state
  els.btnDomestic.classList.toggle("active", state.scope === "domestic");
  els.btnInternational.classList.toggle("active", state.scope === "international");

  // Category chips
  els.categoryChips.querySelectorAll(".chip").forEach((chip) => {
    const cat = chip.dataset.cat;
    chip.textContent = t.categories[cat];
    chip.classList.toggle("active", state.categories.has(cat));
  });

  // Status select options
  const opts = els.statusFilter.options;
  opts[0].textContent = t.statusOptions.all;
  opts[1].textContent = t.statusOptions.active;
  opts[2].textContent = t.statusOptions.past;
}

function renderVenueTabs() {
  const t = I18N[state.lang];
  const groups = t.venueGroups[state.scope];
  const scopedExpos = (state.data?.exhibitions || []).filter((e) => e.scope === state.scope);

  els.venueTabs.innerHTML = "";
  groups.forEach((group) => {
    const count =
      group.id === "all"
        ? scopedExpos.length
        : scopedExpos.filter((e) => e.venue_group === group.id).length;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.role = "tab";
    btn.className = `venue-tab ${state.venueGroup === group.id ? "active" : ""}`;
    btn.setAttribute("aria-selected", state.venueGroup === group.id ? "true" : "false");
    btn.innerHTML = `<span>${group.label}</span><span class="tab-count">${count}</span>`;
    btn.addEventListener("click", () => {
      state.venueGroup = group.id;
      renderVenueTabs();
      renderExhibitions();
    });
    els.venueTabs.appendChild(btn);
  });
}

function getFilteredExhibitions() {
  if (!state.data) return [];
  const query = state.search.trim().toLowerCase();

  return state.data.exhibitions
    .filter((expo) => {
      if (expo.scope !== state.scope) return false;
      if (state.venueGroup !== "all" && expo.venue_group !== state.venueGroup) return false;

      if (state.categories.size > 0) {
        const hasMatch = expo.categories.some((c) => state.categories.has(c));
        if (!hasMatch) return false;
      }

      const status = getExpoStatus(expo);
      if (state.statusFilter === "active" && status.type === "past") return false;
      if (state.statusFilter === "past" && status.type !== "past") return false;

      if (query) {
        const haystack = [
          expo.zh.name,
          expo.zh.venue,
          expo.zh.city,
          expo.zh.organizer,
          expo.en.name,
          expo.en.venue,
          expo.en.city,
          expo.en.organizer,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    })
    .sort((a, b) => {
      const sa = getExpoStatus(a);
      const sb = getExpoStatus(b);
      const aPast = sa.type === "past" ? 1 : 0;
      const bPast = sb.type === "past" ? 1 : 0;
      if (aPast !== bPast) return aPast - bPast;
      return a.start_date.localeCompare(b.start_date);
    });
}

function renderExhibitions() {
  const t = I18N[state.lang];
  const list = getFilteredExhibitions();

  els.resultsCount.textContent = t.resultsCount(list.length);
  els.expoGrid.innerHTML = "";

  if (list.length === 0) {
    els.emptyState.classList.remove("hidden");
    return;
  }
  els.emptyState.classList.add("hidden");

  list.forEach((expo) => {
    const info = expo[state.lang];
    const status = getExpoStatus(expo);
    const card = document.createElement("article");
    card.className = `expo-card ${status.type === "past" ? "is-past" : ""}`;

    let statusText = "";
    let statusClass = "";
    if (status.type === "ongoing") {
      statusText = t.badges.ongoing;
      statusClass = "status-ongoing";
    } else if (status.type === "past") {
      statusText = t.badges.past;
      statusClass = "status-past";
    } else {
      statusText = t.badges.upcomingDays(status.daysUntil);
      statusClass = "status-upcoming";
    }

    const venueGroupLabel = getVenueLabel(expo.venue_group, expo.scope, state.lang);
    const tagsHtml = expo.categories
      .map((c) => `<span class="tag">${t.categories[c] || c}</span>`)
      .join("");

    card.innerHTML = `
      <div>
        <div class="card-top">
          <span class="status-badge ${statusClass}">${statusText}</span>
          <span class="venue-pill">${venueGroupLabel}</span>
        </div>
        <h2 class="card-title">${info.name}</h2>
      </div>

      <div class="card-meta">
        <div class="meta-item">📅 <span>${formatDateRange(expo.start_date, expo.end_date)}</span></div>
        <div class="meta-item">📍 <span>${info.venue} · ${info.city}</span></div>
        <div class="meta-item">🏢 <span>${t.organizerPrefix}${info.organizer}</span></div>
      </div>

      <p class="card-desc">${info.description}</p>

      <div class="card-tags">${tagsHtml}</div>

      <div class="card-actions">
        <a class="btn-primary" href="${expo.url}" target="_blank" rel="noopener noreferrer">
          ${t.btnOfficial} ↗
        </a>
        <a class="btn-secondary" href="${buildGoogleCalendarUrl(expo, state.lang)}" target="_blank" rel="noopener noreferrer">
          + ${t.btnCalendar}
        </a>
      </div>
    `;

    els.expoGrid.appendChild(card);
  });
}

function switchScope(newScope) {
  if (state.scope === newScope) return;
  state.scope = newScope;
  state.venueGroup = "all";
  // 切到國外時自動切換為英文，切回國內時自動切換為繁體中文
  state.lang = newScope === "international" ? "en" : "zh";
  renderStaticTexts();
  renderVenueTabs();
  renderExhibitions();
}

function resetAllFilters() {
  state.venueGroup = "all";
  state.categories.clear();
  state.statusFilter = "all";
  els.statusFilter.value = "all";
  state.search = "";
  els.searchInput.value = "";
  renderStaticTexts();
  renderVenueTabs();
  renderExhibitions();
}

function bindEvents() {
  els.btnDomestic.addEventListener("click", () => switchScope("domestic"));
  els.btnInternational.addEventListener("click", () => switchScope("international"));

  els.btnLangToggle.addEventListener("click", () => {
    state.lang = state.lang === "zh" ? "en" : "zh";
    renderStaticTexts();
    renderVenueTabs();
    renderExhibitions();
  });

  els.categoryChips.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const cat = chip.dataset.cat;
      if (state.categories.has(cat)) {
        state.categories.delete(cat);
      } else {
        state.categories.add(cat);
      }
      renderStaticTexts();
      renderExhibitions();
    });
  });

  els.statusFilter.addEventListener("change", (e) => {
    state.statusFilter = e.target.value;
    renderExhibitions();
  });

  els.searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    renderExhibitions();
  });

  els.btnResetFilters.addEventListener("click", resetAllFilters);
  els.btnEmptyReset.addEventListener("click", resetAllFilters);
}

async function init() {
  bindEvents();
  try {
    const resp = await fetch("./data/exhibitions.json", { cache: "no-store" });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    state.data = await resp.json();
  } catch (err) {
    console.error("Failed to load exhibitions.json:", err);
    state.data = { last_updated: null, exhibitions: [] };
  }
  renderStaticTexts();
  renderVenueTabs();
  renderExhibitions();
}

init();
