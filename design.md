# 能源儀表板設計文件

## 設計概覽
一個現代化、響應式的能源消耗監控儀表板，專注於資料視覺化與使用者體驗。

## 頁面架構

### 1. 整體佈局
```
┌─────────────────────────────────────────┐
│           頁面標題與簡介                   │
├─────────────────────────────────────────┤
│ 主要數據卡片區 (4個卡片)                   │
│ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐       │
│ │今日 │ │本週 │ │月均 │ │效率 │       │
│ │用電 │ │用電 │ │用電 │ │指數 │       │
│ └─────┘ └─────┘ └─────┘ └─────┘       │
├─────────────────────────────────────────┤
│ 圖表區                                   │
│ ┌─────────────────────────────────────┐ │
│ │ 週趨勢圖 (SVG折線圖)                  │ │
│ └─────────────────────────────────────┘ │
│ ┌─────────────────────────────────────┐ │
│ │ 時間分佈圖 (SVG長條圖)                │ │
│ └─────────────────────────────────────┘ │
├─────────────────────────────────────────┤
│ 節能建議區                               │
└─────────────────────────────────────────┘
```

### 2. 響應式設計
- **桌面版 (> 768px)**：4欄卡片，圖表並排
- **平板版 (480px-768px)**：2欄卡片，圖表垂直堆疊
- **手機版 (< 480px)**：1欄卡片，圖表垂直堆疊

## 視覺設計

### 色彩方案
- **主色調**：`#2E7D32` (能源綠)
- **輔助色**：`#4CAF50`, `#81C784`
- **背景色**：`#F5F5F5`
- **卡片背景**：`#FFFFFF`
- **文字顏色**：`#212121` (主要), `#757575` (次要)
- **圖表顏色**：`#2196F3` (趨勢線), `#FF9800` (長條圖)

### 字體
- **主要字體**：系統字體堆疊
  ```
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  ```
- **標題**：`font-weight: 600`
- **內文**：`font-weight: 400`
- **數據**：`font-weight: 700`

### 間距系統
- **基礎間距**：`16px`
- **卡片內距**：`24px`
- **區塊間距**：`32px`
- **頁面邊距**：`24px` (手機版), `48px` (桌面版)

## 元件設計

### 1. 數據卡片
- **尺寸**：最小高度 `120px`
- **圓角**：`12px`
- **陰影**：輕微陰影創造深度感
- **內容**：
  - 圖示 (emoji 或簡單SVG)
  - 標籤文字
  - 主要數值
  - 輔助說明文字

### 2. 趨勢圖 (SVG實現)
- **尺寸**：`600px × 300px` (響應式調整)
- **樣式**：
  - 折線：寬度 `3px`，圓角端點
  - 節點：圓形半徑 `4px`
  - 網格線：淺灰色虛線
  - 座標軸：深灰色細線
- **動畫**：CSS transition 實現漸入效果

### 3. 時間分佈圖 (SVG實現)
- **尺寸**：`600px × 200px` (響應式調整)
- **樣式**：
  - 長條：漸變色填充
  - 寬度：依時段數量動態計算
  - 標籤：小時標記

## 技術實現

### HTML結構
```html
<!DOCTYPE html>
<html lang="zh-TW">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>能源儀表板</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <header>...</header>
    <main>
        <section class="dashboard-cards">...</section>
        <section class="charts">
            <div class="trend-chart">...</div>
            <div class="distribution-chart">...</div>
        </section>
        <section class="recommendations">...</section>
    </main>
    <script src="app.js"></script>
</body>
</html>
```

### CSS架構
- **Reset/Normalize**：基本樣式重置
- **Utility Classes**：輔助類別
- **Component Styles**：元件樣式
- **Responsive Media Queries**：響應式斷點

### JavaScript架構
- **資料模組**：模擬資料管理
- **圖表模組**：SVG圖表生成
- **UI模組**：動態資料更新
- **工具函數**：輔助功能

## 模擬資料結構

### 週趨勢資料
```javascript
const weeklyData = [
  { day: '週一', usage: 45 },
  { day: '週二', usage: 52 },
  { day: '週三', usage: 48 },
  { day: '週四', usage: 55 },
  { day: '週五', usage: 60 },
  { day: '週六', usage: 65 },
  { day: '週日', usage: 50 }
];
```

### 時段分佈資料
```javascript
const hourlyData = [
  { hour: '00:00', usage: 12 },
  { hour: '06:00', usage: 25 },
  { hour: '12:00', usage: 65 },
  { hour: '18:00', usage: 85 },
  { hour: '22:00', usage: 40 }
];
```

### 主要統計資料
```javascript
const stats = {
  todayUsage: 58,
  weeklyUsage: 385,
  monthlyAvg: 1750,
  efficiency: 85
};
```

## 開發準則
1. 模組化開發，保持代碼清晰
2. 註解重要邏輯與函數
3. 遵循可訪問性最佳實踐
4. 確保跨瀏覽器相容性
5. 定期測試響應式設計