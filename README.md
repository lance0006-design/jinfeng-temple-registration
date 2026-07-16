# 內湖無極金鳳寺 會靈報名網站

複製自 https://pilgrimage-registration-2026.pages.dev/ 的視覺與文字內容，改用自家後端（Cloudflare Pages Functions + D1 資料庫）取代原本的 Google Apps Script，報名資料會確實存下來，並提供後台可查詢與匯出 Excel(CSV)。

## 專案結構

```
public/
  index.html   報名頁（前台，跟原網站視覺、文字完全相同）
  admin.html   後台（密碼保護，查看報名名單 + 匯出 CSV）
  hero.jpg     首圖
functions/
  api/register.js   POST /api/register  →  寫入報名資料
  api/admin.js      GET  /api/admin     →  查詢報名列表（需密碼）
  api/export.js     GET  /api/export    →  匯出 CSV（需密碼）
migrations/
  0001_create_registrations.sql   D1 資料表結構
wrangler.jsonc   Cloudflare 專案設定
```

## 本機開發（已測試可用）

```bash
npm install
npx wrangler d1 migrations apply jinfeng-registrations --local
npx wrangler pages dev public --port 8788
```

開啟 http://localhost:8788 是報名頁，http://localhost:8788/admin.html 是後台。

本機後台密碼在 `.dev.vars`（`ADMIN_KEY`），預設是 `jinfeng2026`，可自行修改。

## 部署到 Cloudflare（正式上線步驟）

1. 登入 Cloudflare：`npx wrangler login`
2. 建立正式的 D1 資料庫：
   ```bash
   npx wrangler d1 create jinfeng-registrations
   ```
   把指令回傳的 `database_id` 貼到 `wrangler.jsonc` 裡取代 `REPLACE_WITH_REAL_D1_ID_AFTER_WRANGLER_D1_CREATE`
3. 套用資料表結構到正式資料庫：
   ```bash
   npx wrangler d1 migrations apply jinfeng-registrations --remote
   ```
4. 建立 Pages 專案並部署：
   ```bash
   npx wrangler pages project create jinfeng-temple-registration
   npx wrangler pages deploy public --project-name=jinfeng-temple-registration
   ```
5. 設定正式後台密碼（正式環境不要用 `.dev.vars` 裡的密碼）：
   ```bash
   npx wrangler pages secret put ADMIN_KEY --project-name=jinfeng-temple-registration
   ```
6. 部署完成後，Cloudflare 會給一個 `*.pages.dev` 網址，`/admin.html` 就是後台入口。

## 注意事項

- 後台網址（`/admin.html`）沒有做成隱藏路徑，只靠密碼保護，密碼請不要外流。
- `.dev.vars` 已加進 `.gitignore`，不會被提交到版本控制。
