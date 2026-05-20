# Link Pocket — 純 GitHub Pages 版本

「把所有重要連結，集中收藏。」

這是不用 React、不用 npm、不用 build 的純前端版本。直接上傳到 GitHub Pages / Vercel 即可使用。

## 檔案

- `index.html`：主頁
- `style.css`：介面設計
- `script.js`：功能邏輯

## 功能

- 新增 / 編輯 / 刪除連結
- 自動判斷平台：YouTube、Instagram、Facebook、Google Drive、Notion、Canva、GitHub、一般網站
- 搜尋連結
- 分類篩選
- 標籤篩選
- 拖動卡片自由排序
- 深色 / 淺色模式
- 匯出 JSON
- 匯入 JSON
- 清除全部資料
- localStorage 本地儲存
- 手機及電腦響應式

## GitHub Pages 部署方法

1. 建立一個新的 GitHub Repository，例如：`link-pocket`
2. 上傳以下 3 個檔案到 Repository 根目錄：
   - `index.html`
   - `style.css`
   - `script.js`
3. 到 Repository 的 `Settings`
4. 左側選擇 `Pages`
5. Source 選擇 `Deploy from a branch`
6. Branch 選擇 `main`，Folder 選擇 `/root`
7. 儲存後等待 GitHub Pages 生成網址

## Vercel 部署方法

1. 登入 Vercel
2. Import GitHub Repository
3. Framework Preset 選擇 `Other`
4. Build Command 留空
5. Output Directory 留空或設為 `.`
6. Deploy

## 注意

資料儲存在使用者自己的瀏覽器 localStorage。換裝置時，請先用「匯出 JSON」，再到另一部裝置「匯入 JSON」。
