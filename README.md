# 能源儀表板專案

## 專案概述
這是一個純前端的能源消耗監控儀表板，使用HTML、CSS和JavaScript原生實現，不依賴任何外部套件。

## 專案文件
- **requirements.md** - 需求規格文件
- **design.md** - 設計文件
- **tasks.md** - 開發任務分解

## 技術要求
- 純前端實現（HTML、CSS、JavaScript）
- 僅使用三個主要檔案：
  - index.html：主頁面結構
  - styles.css：樣式設計  
  - app.js：資料處理與圖表呈現
- 不引入外部套件或CDN
- 所有資源使用相對路徑
- 原生SVG或CSS圖表實現
- 響應式設計

## 專案結構
```
kiro-energy-dashboard/
├── docs/                    # GitHub Pages部署檔案
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── requirements.md         # 需求規格
├── design.md              # 設計文件
├── tasks.md               # 開發任務
└── README.md              # 本文件
```

## 開發流程
按照 tasks.md 中的4個主要任務順序開發：
1. HTML結構與基礎佈局
2. CSS樣式與視覺設計
3. 資料模組與SVG圖表
4. 功能整合與最終優化

## 部署
專案可透過GitHub Pages部署：
1. 將 docs/ 資料夾設為GitHub Pages來源
2. 訪問 `https://[username].github.io/kiro-energy-dashboard/`

## 瀏覽器支援
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 授權
專案用於學習與展示目的。