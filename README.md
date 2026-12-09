# 高齡健康展覽公告網 (Aging & Health Expo Hub)

專注於**高齡健康領域（輔具、長照、遠距醫療、智慧醫療）**的國內外展覽自動公告網站。

## 核心功能
- **國內 / 國外一鍵切換**：切至「國內展覽」時預設顯示繁體中文；切至「國外展覽」時**自動切換為英文介面與英文展覽資訊**。
- **自由切換語言**：右上角提供 `繁體中文 / English` 切換按鈕，可隨時手動切換語言。
- **場館與區域細分頁欄**：
  - 國內：`全部國內場館`、`南港展覽館`、`台北世貿中心`、`其他場館（高雄等）`
  - 國外：`All Regions`、`Asia-Pacific`、`Europe`、`Americas & Middle East`
- **多維度篩選**：支援四大主題複選（輔具、長照、遠距醫療、智慧醫療）、時間狀態篩選（即將舉辦 / 展覽中 / 已結束）與關鍵字即時搜尋。
- **自動化更新排程**：透過 `scripts/update_exhibitions.py` 搭配 GitHub Actions 每日定時抓取展覽資訊並自動更新 `data/exhibitions.json`。

## 本機預覽測試
由於網頁會透過 `fetch` 讀取 `data/exhibitions.json`，請使用本機 HTTP 伺服器開啟（不要直接雙擊 HTML 檔）：
```bash
cd aging-health-expo
python -m http.server 8080
```
接著開啟瀏覽器前往 `http://localhost:8080`。

## 部署到公開網址（GitHub Pages 免費方案）
1. 在 GitHub 建立一個新的 Repository（例如 `aging-health-expo`），將本資料夾所有檔案推送上去。
2. 進入 Repository 的 **Settings → Pages**：
   - **Source** 選擇 `Deploy from a branch`
   - **Branch** 選擇 `main` / `/ (root)`，點擊 **Save**。
3. 等待約 1～2 分鐘，頁面會顯示你的公開網址（格式為 `https://<你的帳號>.github.io/aging-health-expo/`）。
4. 進入 **Settings → Actions → General → Workflow permissions**，確認勾選 **Read and write permissions**，GitHub Actions 即可每日自動更新資料並同步部署到公開網址。
