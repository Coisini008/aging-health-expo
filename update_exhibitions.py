#!/usr/bin/env python3
"""Automated updater for aging & health exhibition data.

Fetches RSS feeds for domestic (Taiwan) and international aging-health,
assistive technology, long-term care, telemedicine, and smart healthcare
exhibitions, classifies them, deduplicates against existing records, and
updates data/exhibitions.json.
"""

from __future__ import annotations

import argparse
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

TAIPEI_TZ = timezone(timedelta(hours=8))
DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "exhibitions.json"

RSS_QUERIES = [
    {
        "scope": "domestic",
        "hl": "zh-TW",
        "gl": "TW",
        "ceid": "TW:zh-Hant",
        "query": "(輔具 OR 長照 OR 高齡健康 OR 醫療科技展 OR 遠距醫療) 展覽 (南港展覽館 OR 世貿)",
    },
    {
        "scope": "international",
        "hl": "en-US",
        "gl": "US",
        "ceid": "US:en",
        "query": '("assistive technology" OR "long-term care" OR "telemedicine" OR "smart healthcare" OR "eldercare") (exhibition OR expo OR "trade fair") 2027',
    },
]

CATEGORY_KEYWORDS = {
    "assistive_tech": [
        "輔具", "復健", "無障礙", "福祉", "assistive", "rehabilitation",
        "mobility", "wheelchair", "accessibility", "rehacare", "naidex",
    ],
    "long_term_care": [
        "長照", "照顧", "銀髮", "高齡", "樂齡", "安老", "long-term care",
        "eldercare", "aging", "ageing", "senior", "nursing care", "caretex",
    ],
    "telemedicine": [
        "遠距醫療", "遠距照護", "在宅醫療", "telemedicine", "telehealth",
        "virtual care", "remote monitoring", "ata nexus",
    ],
    "smart_healthcare": [
        "智慧醫療", "醫療科技", "數位健康", "smart healthcare", "digital health",
        "health tech", "healthtech", "health it", "himss", "medica", "hlth",
    ],
}

DOMESTIC_VENUE_KEYWORDS = {
    "tainex": ["南港展覽館", "南港一館", "南港二館", "tainex", "nangang"],
    "twtc": ["世貿", "世界貿易中心", "twtc"],
}

INTL_REGION_KEYWORDS = {
    "asia": ["japan", "tokyo", "osaka", "nagoya", "singapore", "korea", "seoul", "china", "shanghai", "thailand", "bangkok", "asia"],
    "europe": ["germany", "düsseldorf", "dusseldorf", "uk", "london", "birmingham", "netherlands", "amsterdam", "europe"],
    "americas_me": ["usa", "united states", "las vegas", "chicago", "orlando", "nashville", "dubai", "uae"],
}

DATE_RANGE_RE = re.compile(r"(202[6-9])[/-](\d{1,2})[/-](\d{1,2})")


def build_google_news_rss_url(cfg: dict[str, str]) -> str:
    params = urllib.parse.urlencode(
        {
            "q": cfg["query"],
            "hl": cfg["hl"],
            "gl": cfg["gl"],
            "ceid": cfg["ceid"],
        }
    )
    return f"https://news.google.com/rss/search?{params}"


def fetch_rss_items(url: str, timeout: int = 12) -> list[dict[str, str]]:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "AgingHealthExpoBot/1.0 (+https://github.com)"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        xml_bytes = resp.read()

    root = ET.fromstring(xml_bytes)
    items: list[dict[str, str]] = []
    for item in root.findall("./channel/item"):
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").strip()
        pub_date = (item.findtext("pubDate") or "").strip()
        if title and link:
            items.append({"title": title, "link": link, "pub_date": pub_date})
    return items


def classify_categories(text: str) -> list[str]:
    lower = text.lower()
    matched = [
        cat
        for cat, keywords in CATEGORY_KEYWORDS.items()
        if any(kw in lower for kw in keywords)
    ]
    return matched or ["smart_healthcare"]


def classify_venue_group(text: str, scope: str) -> str:
    lower = text.lower()
    if scope == "domestic":
        for group, keywords in DOMESTIC_VENUE_KEYWORDS.items():
            if any(kw in lower for kw in keywords):
                return group
        return "other_tw"

    for region, keywords in INTL_REGION_KEYWORDS.items():
        if any(kw in lower for kw in keywords):
            return region
    return "americas_me"


def normalize_slug(text: str) -> str:
    cleaned = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return cleaned[:48] or f"expo-{int(datetime.now().timestamp())}"


def extract_dates(text: str) -> tuple[str, str] | None:
    matches = DATE_RANGE_RE.findall(text)
    if not matches:
        return None
    y, m, d = matches[0]
    start = f"{y}-{int(m):02d}-{int(d):02d}"
    if len(matches) >= 2:
        y2, m2, d2 = matches[1]
        end = f"{y2}-{int(m2):02d}-{int(d2):02d}"
    else:
        end = start
    return start, end


def is_similar_title(new_title: str, existing_expos: list[dict]) -> bool:
    norm_new = re.sub(r"\W+", "", new_title.lower())
    for expo in existing_expos:
        for lang in ("zh", "en"):
            existing_name = expo.get(lang, {}).get("name", "")
            norm_existing = re.sub(r"\W+", "", existing_name.lower())
            if norm_existing and (norm_existing in norm_new or norm_new in norm_existing):
                return True
    return False


def update_dataset(dry_run: bool = False) -> None:
    with DATA_PATH.open("r", encoding="utf-8") as f:
        dataset = json.load(f)

    exhibitions: list[dict] = dataset.get("exhibitions", [])
    existing_urls = {e.get("url", "").rstrip("/") for e in exhibitions}
    added_count = 0

    for cfg in RSS_QUERIES:
        rss_url = build_google_news_rss_url(cfg)
        try:
            items = fetch_rss_items(rss_url)
        except Exception as exc:
            print(f"[WARN] Failed to fetch RSS ({cfg['scope']}): {exc}")
            continue

        for item in items[:15]:
            title = item["title"]
            link = item["link"].rstrip("/")
            if link in existing_urls or is_similar_title(title, exhibitions):
                continue

            dates = extract_dates(title)
            if not dates:
                # 只收錄標題內有明確展期年份日期的公告，避免一般新聞混入
                continue

            start_date, end_date = dates
            scope = cfg["scope"]
            categories = classify_categories(title)
            venue_group = classify_venue_group(title, scope)
            expo_id = normalize_slug(f"{title}-{start_date}")

            new_entry = {
                "id": expo_id,
                "scope": scope,
                "venue_group": venue_group,
                "categories": categories,
                "start_date": start_date,
                "end_date": end_date,
                "url": link,
                "zh": {
                    "name": title,
                    "venue": "詳見官方公告",
                    "city": "台灣" if scope == "domestic" else "國際",
                    "organizer": "自動偵測來源",
                    "description": "由自動化排程從公開展覽新聞來源偵測並收錄之高齡健康相關展覽資訊。",
                },
                "en": {
                    "name": title,
                    "venue": "See official announcement",
                    "city": "Taiwan" if scope == "domestic" else "International",
                    "organizer": "Auto-discovered source",
                    "description": "Automatically discovered aging & health exhibition announcement from public feeds.",
                },
            }
            exhibitions.append(new_entry)
            existing_urls.add(link)
            added_count += 1

    dataset["last_updated"] = datetime.now(TAIPEI_TZ).isoformat(timespec="seconds")
    dataset["exhibitions"] = exhibitions

    if dry_run:
        print(f"[DRY RUN] Would save {len(exhibitions)} exhibitions (+{added_count} new).")
        return

    with DATA_PATH.open("w", encoding="utf-8") as f:
        json.dump(dataset, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(f"[OK] Updated {DATA_PATH} with {len(exhibitions)} exhibitions (+{added_count} new).")


def main() -> None:
    parser = argparse.ArgumentParser(description="Update aging & health exhibitions JSON.")
    parser.add_argument("--dry-run", action="store_true", help="Preview updates without writing file.")
    args = parser.parse_args()
    update_dataset(dry_run=args.dry_run)


if __name__ == "__main__":
    main()
