# GitHub Pages 發布指南

根據官方文檔整理的本項目發布方式。

## 發布配置

### 發布來源設置
1. 推送所有代碼到 GitHub（主分支為 `main`）
2. 在 Repository Settings → Pages 中選擇發布來源
3. 選擇 **Deploy from a branch**
4. 分支：`main`，資料夾：`/docs`

### 必需檔案結構
```
repo/
├── .git/
├── .gitignore
├── docs/
│   ├── .nojekyll          # 禁用 Jekyll 建置
│   ├── index.html         # 入口檔案（必需）
│   ├── style.css
│   └── app.js
└── README.md
```

## 發布步驟

### 1. 本地開發
- 在 `docs/` 資料夾中編輯 HTML/CSS/JavaScript 檔案
- 無需 build 流程（純靜態檔案）

### 2. 提交與推送
```bash
git add docs/
git commit -m "更新儀表板"
git push origin main
```

### 3. GitHub 自動發布
- GitHub Actions 自動檢測 `docs/` 資料夾變更
- 約 1-2 分鐘內完成發布
- 網址：`https://<username>.github.io/<repository>/`

## 注意事項

### .nojekyll 檔案
- 必須在 `docs/` 資料夾根目錄
- 告訴 GitHub Pages 跳過 Jekyll 建置
- 對純 HTML/CSS/JS 項目必需

### index.html 作為入口
- GitHub Pages 自動尋找 `index.html`、`index.md` 或 `README.md`
- 本項目使用 `index.html` 作為首頁

### 發布延遲
- 推送後最多 10 分鐘內可見更新
- 如 1 小時後仍未更新，檢查 Repository Settings 中的 Pages 配置

## 驗收清單

- [ ] `docs/` 資料夾包含 `index.html`
- [ ] `docs/` 資料夾根目錄有 `.nojekyll`
- [ ] Repository Settings → Pages 配置為 `/docs on main`
- [ ] 推送後 1-2 分鐘內可在公網訪問
- [ ] 頁面在手機與桌面上正常顯示
