/* =========================================================
 * 展覽 AI 助手（純前端、免金鑰，可部署於 GitHub Pages）
 * - 快速問題點選欄 + 打字輸入 + 語音輸入（Web Speech API）
 * - 只回答本站展覽相關問題，其餘問題一律婉拒
 * - 依賴 app.js 的全域：state、els、getExpoStatus、render* 函式
 * ========================================================= */
(function () {
  const T = {
    zh: {
      fab: "AI 助手",
      title: "展覽 AI 助手",
      subtitle: "只回答本站展覽相關問題",
      placeholder: "輸入問題，例如：ATLife 在哪裡？",
      send: "送出",
      micStart: "語音輸入",
      micListening: "聆聽中…請說話",
      micUnsupported: "此瀏覽器不支援語音輸入（建議使用 Chrome / Edge）",
      micError: "語音辨識失敗，請再試一次或改用打字。",
      ttsOn: "朗讀回覆：開",
      ttsOff: "朗讀回覆：關",
      close: "關閉",
      welcome:
        "您好！我是展覽小幫手 👋\n請點選下方常見問題，或直接打字／按 🎤 用說的問我。\n（我只能回答本站高齡健康展覽的相關問題）",
      quick: [
        { id: "not_found", label: "找不到我要的展覽？" },
        { id: "mismatch", label: "展覽資訊與官網不一致？" },
        { id: "location", label: "不確定展覽地點？" },
        { id: "upcoming", label: "最近有哪些展覽？" },
        { id: "filter_help", label: "篩選功能怎麼用？" },
        { id: "calendar_help", label: "如何加入行事曆？" },
      ],
      offTopic:
        "抱歉，我只能回答「本站展覽」的相關問題 🙏\n例如：展覽日期、地點、主題、怎麼找展覽、怎麼使用篩選。您可以點選下方問題試試看。",
      noMatch:
        "我在本站資料中找不到符合的展覽 🤔\n可以試試：\n• 換個關鍵字（例如展覽英文名稱、城市）\n• 切換上方「國內展覽 / 國外展覽」\n• 該展覽可能尚未公告或不屬於高齡健康主題",
      notFound:
        "找不到展覽時，可以依序檢查：\n1️⃣ 右上角是否切換到正確的「國內展覽 / 國外展覽」\n2️⃣ 場館頁欄是否選「全部」\n3️⃣ 主題標籤（輔具、長照…）是否勾選過多\n4️⃣ 時間狀態若選「即將舉辦」，已結束的展覽會被隱藏\n5️⃣ 按「清除篩選」重新開始\n\n也可以直接告訴我展覽名稱、城市或月份，我幫您找！",
      mismatch: (updated) =>
        `本站資料由系統每日自動整理，可能與官網有時間差：\n• 標示「預計檔期」的展覽，日期以主辦單位正式公告為準\n• 主辦單位若臨時改期或換場地，本站會在下次自動更新後同步\n• 請以卡片上「前往官網 ↗」的官方資訊為最終依據\n\n📅 本站最後更新：${updated}`,
      locationAsk:
        "請告訴我是哪一個展覽（例如：ATLife、HATS、CareTEX），我會給您地點與地圖連結。\n\n本站國內主要場館：",
      upcomingTitle: "近期即將舉辦／展覽中的展覽：",
      filterHelp:
        "篩選功能使用方式：\n🇹🇼🌐 右上角按鈕：切換國內／國外展覽（國外會自動切英文）\nA/文：手動切換中文／English\n🏛️ 場館頁欄：南港展覽館、台北世貿中心、亞太、歐洲…\n🏷️ 主題標籤：輔具、長照、遠距醫療、智慧醫療（可複選）\n⏱️ 時間狀態：即將舉辦／展覽中、已結束\n🔍 搜尋框：輸入展覽名稱、城市或主辦單位",
      calendarHelp:
        "每張展覽卡片下方都有「＋加入行事曆」按鈕，點選後會開啟 Google 日曆並自動帶入展覽名稱、日期與地點，按「儲存」即可 📅",
      greet: "您好！請問想找哪一個展覽呢？可以告訴我展覽名稱、城市、月份或主題（輔具、長照、遠距醫療、智慧醫療）。",
      thanks: "不客氣！還有其他展覽問題都可以問我 😊",
      resultsTitle: (n) => `幫您找到 ${n} 個相關展覽：`,
      moreResults: (n) => `…另外還有 ${n} 個，可按下方按鈕在列表中查看全部。`,
      showInList: "在列表中查看",
      official: "官網",
      map: "地圖",
      dateLabel: "日期",
      venueLabel: "地點",
      ongoing: "展覽中",
      past: "已結束",
      inDays: (d) => (d === 0 ? "今日開展" : `${d} 天後開展`),
      loading: "展覽資料載入中，請稍候再試一次。",
    },
    en: {
      fab: "AI Assistant",
      title: "Expo AI Assistant",
      subtitle: "Answers exhibition questions only",
      placeholder: "Ask e.g. Where is MEDICA?",
      send: "Send",
      micStart: "Voice input",
      micListening: "Listening… please speak",
      micUnsupported: "Voice input is not supported in this browser (try Chrome / Edge).",
      micError: "Speech recognition failed. Please try again or type instead.",
      ttsOn: "Read aloud: ON",
      ttsOff: "Read aloud: OFF",
      close: "Close",
      welcome:
        "Hi! I'm your exhibition assistant 👋\nTap a question below, type, or press 🎤 to ask by voice.\n(I can only answer questions about exhibitions on this site.)",
      quick: [
        { id: "not_found", label: "Can't find an exhibition?" },
        { id: "mismatch", label: "Info differs from official site?" },
        { id: "location", label: "Not sure about the venue?" },
        { id: "upcoming", label: "What's coming up soon?" },
        { id: "filter_help", label: "How do filters work?" },
        { id: "calendar_help", label: "Add to my calendar?" },
      ],
      offTopic:
        "Sorry, I can only answer questions about exhibitions on this site 🙏\nFor example: dates, venues, topics, finding an expo, or using filters. Try one of the questions below.",
      noMatch:
        "I couldn't find a matching exhibition in our data 🤔\nTry:\n• Another keyword (name, city, country)\n• Switching between Domestic / International at the top\n• The event may not be announced yet or may be outside the aging-health scope",
      notFound:
        "If you can't find an exhibition, please check:\n1️⃣ The Domestic / International toggle (top right)\n2️⃣ The venue/region tab is set to \"All\"\n3️⃣ Not too many topic tags are selected\n4️⃣ \"Upcoming & Ongoing\" hides past events\n5️⃣ Click \"Reset Filters\" to start over\n\nOr just tell me the expo name, city, or month and I'll search for you!",
      mismatch: (updated) =>
        `Our data is collected automatically every day, so there may be a delay:\n• Events marked \"Expected\" use estimated dates until officially announced\n• Date or venue changes will sync after the next automatic update\n• Please treat the \"Official Site ↗\" link as the final source\n\n📅 Last updated: ${updated}`,
      locationAsk:
        "Which exhibition do you mean (e.g. HIMSS, CareTEX, REHACARE)? I'll give you the venue and a map link.\n\nMain venues listed on this site:",
      upcomingTitle: "Upcoming & ongoing exhibitions:",
      filterHelp:
        "How to use the filters:\n🇹🇼🌐 Top-right toggle: Domestic / International (International switches to English)\nA/文: switch Chinese / English manually\n🏛️ Venue / region tabs: TaiNEX, TWTC, Asia-Pacific, Europe…\n🏷️ Topic tags: Assistive Tech, Long-Term Care, Telemedicine, Smart Healthcare (multi-select)\n⏱️ Status: Upcoming & Ongoing / Past\n🔍 Search box: name, city or organizer",
      calendarHelp:
        "Each exhibition card has a \"+ Add to Calendar\" button. It opens Google Calendar with the name, dates and venue filled in — just click Save 📅",
      greet: "Hello! Which exhibition are you looking for? Tell me a name, city, month, or topic (assistive tech, long-term care, telemedicine, smart healthcare).",
      thanks: "You're welcome! Feel free to ask anything else about the exhibitions 😊",
      resultsTitle: (n) => `I found ${n} related exhibition${n === 1 ? "" : "s"}:`,
      moreResults: (n) => `…and ${n} more. Use the button below to see them all in the list.`,
      showInList: "Show in list",
      official: "Official site",
      map: "Map",
      dateLabel: "Dates",
      venueLabel: "Venue",
      ongoing: "Ongoing",
      past: "Ended",
      inDays: (d) => (d === 0 ? "Starts today" : `Starts in ${d} day${d === 1 ? "" : "s"}`),
      loading: "Exhibition data is still loading, please try again in a moment.",
    },
  };

  /* ---------- 意圖關鍵字 ---------- */
  const INTENT_WORDS = {
    not_found: ["找不到", "搜不到", "沒看到", "沒有出現", "can't find", "cannot find", "not find", "missing", "not showing"],
    mismatch: ["不一致", "不一樣", "不同", "錯誤", "有誤", "改期", "官網", "differ", "different", "wrong", "incorrect", "outdated", "mismatch"],
    location: ["地點", "在哪", "哪裡", "地址", "怎麼去", "場館", "交通", "地圖", "where", "location", "venue", "address", "map", "how to get"],
    date: ["什麼時候", "何時", "幾號", "日期", "時間", "展期", "when", "date", "dates", "schedule"],
    upcoming: ["最近", "近期", "即將", "接下來", "下個月", "有哪些", "有什麼展", "upcoming", "soon", "next", "coming up", "what's on"],
    filter_help: ["篩選", "過濾", "怎麼用", "如何使用", "切換", "語言", "英文", "filter", "how to use", "language", "switch"],
    calendar_help: ["行事曆", "日曆", "提醒", "calendar", "remind"],
    greet: ["你好", "您好", "哈囉", "嗨", "hello", "hi", "hey"],
    thanks: ["謝謝", "感謝", "thank", "thanks"],
  };

  // 判斷是否為「展覽相關」問題的通用詞
  const DOMAIN_WORDS = [
    "展", "博覽", "會展", "參觀", "門票", "報名", "主辦", "南港", "世貿", "高雄",
    "expo", "exhibition", "fair", "show", "conference", "event", "venue", "organizer",
  ];

  const CATEGORY_WORDS = {
    assistive_tech: ["輔具", "復健", "無障礙", "輪椅", "assistive", "rehab", "wheelchair", "mobility", "accessibility"],
    long_term_care: ["長照", "照護", "照顧", "銀髮", "高齡", "樂齡", "老人", "long-term", "long term", "eldercare", "elderly", "senior", "aging", "ageing", "nursing"],
    telemedicine: ["遠距", "視訊", "在宅醫療", "telemedicine", "telehealth", "remote", "virtual care"],
    smart_healthcare: ["智慧醫療", "醫療科技", "數位", "ai", "smart", "digital health", "health it", "healthtech"],
  };

  const VENUE_WORDS = {
    tainex: ["南港", "nangang", "tainex"],
    twtc: ["世貿", "twtc", "world trade"],
    other_tw: ["高雄", "kaohsiung", "台中", "taichung"],
  };

  const COUNTRY_WORDS = [
    ["日本", "japan", "東京", "tokyo", "大阪", "osaka", "名古屋", "nagoya"],
    ["韓國", "korea", "首爾", "seoul"],
    ["新加坡", "singapore"],
    ["中國", "china", "上海", "shanghai"],
    ["泰國", "thailand", "曼谷", "bangkok"],
    ["德國", "germany", "杜塞道夫", "düsseldorf", "dusseldorf"],
    ["英國", "uk", "united kingdom", "伯明罕", "birmingham"],
    ["荷蘭", "netherlands", "阿姆斯特丹", "amsterdam"],
    ["美國", "usa", "united states", "芝加哥", "chicago", "拉斯維加斯", "las vegas", "奧蘭多", "orlando", "納許維爾", "nashville"],
    ["台灣", "臺灣", "taiwan", "台北", "臺北", "taipei"],
  ];

  const EN_MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const NAME_STOPWORDS = new Set([
    "the", "and", "int'l", "international", "exhibition", "expo", "show", "fair", "trade", "conference",
    "global", "health", "healthcare", "medical", "care", "with", "co-located", "edition", "expected", "taiwan",
    "taipei", "tokyo", "nagoya", "osaka", "kaohsiung", "seoul", "shanghai", "singapore", "bangkok", "asia",
    "europe", "usa", "china", "korea", "japan", "thailand", "world", "smart", "digital", "assistive",
    "technology", "long-term", "rehabilitation", "home", "hospital", "equipment", "spring", "winter",
    "summer", "autumn", "festival", "healthy", "longevity", "aging", "ageing", "tech", "innovation", "center",
  ]);

  /* ---------- 工具 ---------- */
  const lang = () => (typeof state !== "undefined" && state.lang === "en" ? "en" : "zh");
  const t = () => T[lang()];
  const expos = () => (typeof state !== "undefined" && state.data ? state.data.exhibitions || [] : []);

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  const hasAny = (text, words) => words.some((w) => text.includes(w));
  const mapUrl = (expo) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${expo.en.venue}, ${expo.en.city}`)}`;

  function statusText(expo) {
    const s = getExpoStatus(expo);
    if (s.type === "ongoing") return t().ongoing;
    if (s.type === "past") return t().past;
    return t().inDays(s.daysUntil);
  }

  function nameTokens(expo) {
    const tokens = new Set();
    expo.en.name
      .toLowerCase()
      .replace(/[()\[\]\-–,·]/g, " ")
      .split(/\s+/)
      .forEach((w) => {
        if (w.length >= 3 && !NAME_STOPWORDS.has(w) && !/^\d+$/.test(w) && !/^\d+(st|nd|rd|th)$/.test(w)) tokens.add(w);
      });
    // 中文名稱：取括號前主名稱
    const zhMain = expo.zh.name.split(/[（(]/)[0].trim().toLowerCase();
    if (zhMain) tokens.add(zhMain);
    return [...tokens];
  }

  /* ---------- 查詢解析與搜尋 ---------- */
  function searchExpos(q) {
    const list = expos();
    const filters = { names: [], venue: null, cats: [], country: null, month: null, year: null };

    // 1. 名稱比對
    const nameHits = list.filter((e) =>
      nameTokens(e).some((tok) => (tok.length >= 3 || /[\u4e00-\u9fff]/.test(tok)) && q.includes(tok))
    );
    if (nameHits.length) filters.names = nameHits.map((e) => e.id);

    // 2. 場館
    for (const [g, words] of Object.entries(VENUE_WORDS)) if (hasAny(q, words)) filters.venue = g;
    // 3. 主題
    for (const [c, words] of Object.entries(CATEGORY_WORDS)) {
      if (words.some((w) => (w === "ai" ? /\bai\b/.test(q) : q.includes(w)))) filters.cats.push(c);
    }
    // 4. 國家 / 城市
    for (const group of COUNTRY_WORDS) if (hasAny(q, group)) filters.country = group;
    // 5. 月份 / 年份
    const zhMonth = q.match(/(\d{1,2})\s*月/);
    if (zhMonth) filters.month = Number(zhMonth[1]);
    EN_MONTHS.forEach((m, i) => {
      if (new RegExp(`\\b${m}`).test(q)) filters.month = i + 1;
    });
    const yr = q.match(/20(2\d)/);
    if (yr) filters.year = Number(`20${yr[1]}`);

    // 6. 中文名稱片段比對（僅在沒有其他條件時才使用，避免「遠距醫療」等主題詞被當成名稱）
    const otherFilter = filters.venue || filters.cats.length || filters.country || filters.month || filters.year;
    if (!filters.names.length && !otherFilter && q.trim().length >= 2 && /[\u4e00-\u9fff]/.test(q)) {
      const core = q.replace(/[？?！!。，,\s]|在哪裡|在哪|什麼時候|何時|幾號|日期|地點|展覽|資訊|的/g, "");
      if (core.length >= 2) {
        const hits = list.filter((e) => e.zh.name.includes(core));
        if (hits.length) filters.names = hits.map((e) => e.id);
      }
    }

    const hasFilter =
      filters.names.length || filters.venue || filters.cats.length || filters.country || filters.month || filters.year;
    if (!hasFilter) return { hasFilter: false, results: [] };

    let results = list.filter((e) => {
      if (filters.names.length && !filters.names.includes(e.id)) return false;
      if (filters.venue && e.venue_group !== filters.venue) return false;
      if (filters.cats.length && !filters.cats.some((c) => e.categories.includes(c))) return false;
      if (filters.country) {
        const loc = `${e.zh.city} ${e.en.city} ${e.zh.venue} ${e.en.venue}`.toLowerCase();
        if (!filters.country.some((w) => loc.includes(w))) return false;
      }
      if (filters.month || filters.year) {
        const s = parseDateOnly(e.start_date);
        const en = parseDateOnly(e.end_date);
        if (filters.year && s.getFullYear() !== filters.year && en.getFullYear() !== filters.year) return false;
        if (filters.month && s.getMonth() + 1 !== filters.month && en.getMonth() + 1 !== filters.month) return false;
      }
      return true;
    });

    // 未結束的優先，再依日期排序
    results.sort((a, b) => {
      const pa = getExpoStatus(a).type === "past" ? 1 : 0;
      const pb = getExpoStatus(b).type === "past" ? 1 : 0;
      return pa - pb || a.start_date.localeCompare(b.start_date);
    });
    return { hasFilter: true, results, filters };
  }

  function detectIntent(q) {
    const order = ["not_found", "mismatch", "calendar_help", "filter_help", "location", "date", "upcoming", "thanks", "greet"];
    for (const key of order) {
      const words = INTENT_WORDS[key];
      const hit =
        key === "greet" || key === "thanks"
          ? words.some((w) => (/^[a-z]+$/.test(w) ? new RegExp(`\\b${w}\\b`).test(q) : q.includes(w)))
          : hasAny(q, words);
      if (hit) return key;
    }
    return null;
  }

  /* ---------- 回覆組裝 ---------- */
  function expoCardHtml(expo, mode) {
    const info = expo[lang()];
    const L = t();
    const date = `${expo.start_date.replace(/-/g, "/")} – ${expo.end_date.replace(/-/g, "/")}`;
    return `
      <div class="ai-expo">
        <div class="ai-expo-name">${esc(info.name)}</div>
        <div class="ai-expo-meta">📅 ${L.dateLabel}：${esc(date)} <span class="ai-expo-status">${esc(statusText(expo))}</span></div>
        <div class="ai-expo-meta">📍 ${L.venueLabel}：${esc(info.venue)} · ${esc(info.city)}</div>
        <div class="ai-expo-links">
          <a href="${esc(expo.url)}" target="_blank" rel="noopener noreferrer">${L.official} ↗</a>
          ${mode === "location" || mode === "full" ? `<a href="${mapUrl(expo)}" target="_blank" rel="noopener noreferrer">🗺️ ${L.map}</a>` : ""}
        </div>
      </div>`;
  }

  function resultsReply(results, mode) {
    const L = t();
    const shown = results.slice(0, 4);
    let html = `<p>${esc(L.resultsTitle(results.length))}</p>`;
    html += shown.map((e) => expoCardHtml(e, mode)).join("");
    if (results.length > shown.length) html += `<p class="ai-note">${esc(L.moreResults(results.length - shown.length))}</p>`;
    const speak = `${L.resultsTitle(results.length)} ${shown.map((e) => e[lang()].name).join("、")}`;
    return { html, speak, action: { label: L.showInList, ids: results.map((e) => e.id) } };
  }

  function upcomingReply() {
    const list = expos()
      .filter((e) => getExpoStatus(e).type !== "past")
      .sort((a, b) => a.start_date.localeCompare(b.start_date))
      .slice(0, 5);
    const L = t();
    return {
      html: `<p>${esc(L.upcomingTitle)}</p>` + list.map((e) => expoCardHtml(e, "full")).join(""),
      speak: `${L.upcomingTitle} ${list.map((e) => e[lang()].name).join("、")}`,
      action: { label: L.showInList, ids: list.map((e) => e.id) },
    };
  }

  function locationOverview() {
    const L = t();
    const domestic = expos().filter((e) => e.scope === "domestic");
    const venues = new Map();
    domestic.forEach((e) => {
      const key = e[lang()].venue;
      if (!venues.has(key)) venues.set(key, e);
    });
    const items = [...venues.entries()]
      .map(
        ([v, e]) =>
          `<li>${esc(v)} — <a href="${mapUrl(e)}" target="_blank" rel="noopener noreferrer">🗺️ ${L.map}</a></li>`
      )
      .join("");
    return { html: `<p>${esc(L.locationAsk)}</p><ul class="ai-list">${items}</ul>`, speak: L.locationAsk };
  }

  const textReply = (text) => ({ html: `<p>${esc(text)}</p>`, speak: text });

  function answer(raw) {
    const L = t();
    if (!expos().length) return textReply(L.loading);
    const q = raw.toLowerCase().trim();
    const intent = detectIntent(q);
    const search = searchExpos(q);

    // 有指定展覽／條件 → 以搜尋結果為主（地點、日期問題也在卡片中回答）
    if (search.hasFilter) {
      if (!search.results.length) return textReply(L.noMatch);
      return resultsReply(search.results, intent === "location" ? "location" : "full");
    }

    switch (intent) {
      case "not_found": return textReply(L.notFound);
      case "mismatch": return textReply(L.mismatch(formatLastUpdated(state.data.last_updated, lang())));
      case "location": return locationOverview();
      case "upcoming":
      case "date": return upcomingReply();
      case "filter_help": return textReply(L.filterHelp);
      case "calendar_help": return textReply(L.calendarHelp);
      case "thanks": return textReply(L.thanks);
      case "greet": return textReply(L.greet);
      default:
        // 有展覽相關詞但無具體條件 → 列出近期展覽；否則婉拒
        return hasAny(q, DOMAIN_WORDS) ? upcomingReply() : textReply(L.offTopic);
    }
  }

  function answerQuick(id) {
    const L = t();
    if (!expos().length) return textReply(L.loading);
    switch (id) {
      case "not_found": return textReply(L.notFound);
      case "mismatch": return textReply(L.mismatch(formatLastUpdated(state.data.last_updated, lang())));
      case "location": return locationOverview();
      case "upcoming": return upcomingReply();
      case "filter_help": return textReply(L.filterHelp);
      case "calendar_help": return textReply(L.calendarHelp);
      default: return textReply(L.offTopic);
    }
  }

  /* ---------- 「在列表中查看」：套用到主頁面 ---------- */
  function showInList(ids) {
    const list = expos().filter((e) => ids.includes(e.id));
    if (!list.length) return;
    const scope = list.every((e) => e.scope === "international")
      ? "international"
      : list.every((e) => e.scope === "domestic")
        ? "domestic"
        : list[0].scope;
    state.scope = scope;
    state.venueGroup = "all";
    state.categories.clear();
    state.statusFilter = "all";
    els.statusFilter.value = "all";
    const sameScope = list.filter((e) => e.scope === scope);
    state.search = sameScope.length === 1 ? sameScope[0][state.lang].name : "";
    els.searchInput.value = state.search;
    renderStaticTexts();
    renderVenueTabs();
    renderExhibitions();
    document.getElementById("expo-grid").scrollIntoView({ behavior: "smooth", block: "start" });
    if (window.innerWidth < 640) togglePanel(false);
  }

  /* ---------- UI ---------- */
  const root = document.createElement("div");
  root.className = "ai-assistant";
  root.innerHTML = `
    <button class="ai-fab" type="button" aria-expanded="false" aria-controls="ai-panel">
      <span class="ai-fab-icon" aria-hidden="true">💬</span><span class="ai-fab-label"></span>
    </button>
    <section id="ai-panel" class="ai-panel hidden" role="dialog" aria-label="AI Assistant">
      <header class="ai-header">
        <div>
          <div class="ai-title"></div>
          <div class="ai-subtitle"></div>
        </div>
        <div class="ai-header-actions">
          <button class="ai-icon-btn ai-tts" type="button" aria-pressed="false">🔇</button>
          <button class="ai-icon-btn ai-close" type="button">✕</button>
        </div>
      </header>
      <div class="ai-messages" aria-live="polite"></div>
      <div class="ai-quick"></div>
      <form class="ai-input-row">
        <button class="ai-mic" type="button">🎤</button>
        <input class="ai-input" type="text" autocomplete="off" maxlength="200" />
        <button class="ai-send" type="submit"></button>
      </form>
    </section>`;
  document.body.appendChild(root);

  const $ = (sel) => root.querySelector(sel);
  const fab = $(".ai-fab");
  const panel = $(".ai-panel");
  const msgBox = $(".ai-messages");
  const quickBox = $(".ai-quick");
  const form = $(".ai-input-row");
  const input = $(".ai-input");
  const micBtn = $(".ai-mic");
  const ttsBtn = $(".ai-tts");
  let ttsEnabled = false;
  let started = false;

  function applyTexts() {
    const L = t();
    $(".ai-fab-label").textContent = L.fab;
    $(".ai-title").textContent = L.title;
    $(".ai-subtitle").textContent = L.subtitle;
    input.placeholder = L.placeholder;
    $(".ai-send").textContent = L.send;
    $(".ai-close").title = L.close;
    ttsBtn.title = ttsEnabled ? L.ttsOn : L.ttsOff;
    micBtn.title = Recognition ? L.micStart : L.micUnsupported;
    quickBox.innerHTML = "";
    L.quick.forEach((q) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ai-chip";
      b.textContent = q.label;
      b.addEventListener("click", () => {
        addUser(q.label);
        respond(answerQuick(q.id));
      });
      quickBox.appendChild(b);
    });
  }

  function addUser(text) {
    const div = document.createElement("div");
    div.className = "ai-msg ai-msg-user";
    div.textContent = text;
    msgBox.appendChild(div);
    msgBox.scrollTop = msgBox.scrollHeight;
  }

  function addBot(reply) {
    const div = document.createElement("div");
    div.className = "ai-msg ai-msg-bot";
    div.innerHTML = reply.html;
    if (reply.action && reply.action.ids.length) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ai-action";
      btn.textContent = `🔎 ${reply.action.label}`;
      btn.addEventListener("click", () => showInList(reply.action.ids));
      div.appendChild(btn);
    }
    msgBox.appendChild(div);
    msgBox.scrollTop = msgBox.scrollHeight;
  }

  function respond(reply) {
    const typing = document.createElement("div");
    typing.className = "ai-msg ai-msg-bot ai-typing";
    typing.innerHTML = "<span></span><span></span><span></span>";
    msgBox.appendChild(typing);
    msgBox.scrollTop = msgBox.scrollHeight;
    setTimeout(() => {
      typing.remove();
      addBot(reply);
      speak(reply.speak);
    }, 450);
  }

  function togglePanel(open) {
    const willOpen = open ?? panel.classList.contains("hidden");
    panel.classList.toggle("hidden", !willOpen);
    fab.setAttribute("aria-expanded", String(willOpen));
    root.classList.toggle("is-open", willOpen);
    if (willOpen) {
      applyTexts();
      if (!started) {
        started = true;
        addBot(textReply(t().welcome));
      }
      setTimeout(() => input.focus(), 50);
    } else {
      stopListening();
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    }
  }

  fab.addEventListener("click", () => togglePanel());
  $(".ai-close").addEventListener("click", () => togglePanel(false));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    addUser(text);
    respond(answer(text));
  });

  // 主頁切換語言／國內外時，同步助手介面語言
  ["btn-lang-toggle", "btn-scope-domestic", "btn-scope-international"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", () => setTimeout(applyTexts, 0));
  });

  /* ---------- 朗讀（語音輸出） ---------- */
  ttsBtn.addEventListener("click", () => {
    ttsEnabled = !ttsEnabled;
    ttsBtn.textContent = ttsEnabled ? "🔊" : "🔇";
    ttsBtn.setAttribute("aria-pressed", String(ttsEnabled));
    ttsBtn.title = ttsEnabled ? t().ttsOn : t().ttsOff;
    if (!ttsEnabled && window.speechSynthesis) window.speechSynthesis.cancel();
  });
  if (!window.speechSynthesis) ttsBtn.style.display = "none";

  function speak(text) {
    if (!ttsEnabled || !window.speechSynthesis || !text) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, ""));
    u.lang = lang() === "en" ? "en-US" : "zh-TW";
    u.rate = 1;
    window.speechSynthesis.speak(u);
  }

  /* ---------- 語音輸入 ---------- */
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognizer = null;
  let listening = false;

  function stopListening() {
    if (recognizer && listening) recognizer.stop();
  }

  if (!Recognition) {
    micBtn.disabled = true;
    micBtn.classList.add("is-disabled");
  } else {
    micBtn.addEventListener("click", () => {
      if (listening) return stopListening();
      recognizer = new Recognition();
      recognizer.lang = lang() === "en" ? "en-US" : "zh-TW";
      recognizer.interimResults = true;
      recognizer.maxAlternatives = 1;

      recognizer.onstart = () => {
        listening = true;
        micBtn.classList.add("is-listening");
        input.placeholder = t().micListening;
      };
      recognizer.onresult = (event) => {
        const transcript = Array.from(event.results).map((r) => r[0].transcript).join("");
        input.value = transcript;
        if (event.results[event.results.length - 1].isFinal) {
          stopListening();
          form.requestSubmit();
        }
      };
      recognizer.onerror = (event) => {
        if (event.error !== "no-speech" && event.error !== "aborted") addBot(textReply(t().micError));
      };
      recognizer.onend = () => {
        listening = false;
        micBtn.classList.remove("is-listening");
        input.placeholder = t().placeholder;
      };
      recognizer.start();
    });
  }

  applyTexts();
})();
