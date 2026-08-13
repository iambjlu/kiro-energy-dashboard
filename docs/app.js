/**
 * 能源儀表板應用程式
 * 主要模組：資料處理、圖表生成、UI更新
 */

// ============================================
// 資料模組 - 模擬資料定義
// ============================================
const EnergyData = {
    // 週趨勢資料 (過去7天)
    weekly: [
        { day: '週一', usage: 45 },
        { day: '週二', usage: 52 },
        { day: '週三', usage: 48 },
        { day: '週四', usage: 55 },
        { day: '週五', usage: 60 },
        { day: '週六', usage: 65 },
        { day: '週日', usage: 50 }
    ],

    // 時段分佈資料 (24小時)
    hourly: [
        { hour: '00:00', usage: 12 },
        { hour: '06:00', usage: 25 },
        { hour: '12:00', usage: 65 },
        { hour: '18:00', usage: 85 },
        { hour: '22:00', usage: 40 }
    ],

    // 主要統計資料
    stats: {
        todayUsage: 58,
        weeklyUsage: 385,
        monthlyAvg: 1750,
        efficiency: 85
    }
};

// ============================================
// 工具函數
// ============================================

/**
 * 計算週的總用電量
 */
function calculateWeeklyTotal() {
    return EnergyData.weekly.reduce((total, day) => total + day.usage, 0);
}

/**
 * 格式化數字為固定小數點
 */
function formatNumber(num, decimals = 0) {
    return num.toFixed(decimals);
}

/**
 * 獲取最大值用於圖表縮放
 */
function getMaxValue(data, key) {
    return Math.max(...data.map(item => item[key]));
}

// ============================================
// UI 更新模組
// ============================================

/**
 * 更新數據卡片
 */
function updateDashboardCards() {
    const elements = {
        todayUsage: document.getElementById('today-usage'),
        weeklyUsage: document.getElementById('weekly-usage'),
        monthlyAvg: document.getElementById('monthly-avg'),
        efficiency: document.getElementById('efficiency')
    };

    if (elements.todayUsage) {
        elements.todayUsage.textContent = formatNumber(EnergyData.stats.todayUsage);
    }
    if (elements.weeklyUsage) {
        elements.weeklyUsage.textContent = formatNumber(EnergyData.stats.weeklyUsage);
    }
    if (elements.monthlyAvg) {
        elements.monthlyAvg.textContent = formatNumber(EnergyData.stats.monthlyAvg);
    }
    if (elements.efficiency) {
        elements.efficiency.textContent = formatNumber(EnergyData.stats.efficiency);
    }
}

/**
 * 渲染趨勢圖（SVG）
 */
function renderTrendChart() {
    const container = document.getElementById('trend-chart');
    if (!container) return;

    const width = container.offsetWidth || 600;
    const height = 300;
    const padding = 40;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;

    // 清空容器
    container.innerHTML = '';

    // 建立 SVG 元素
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.style.display = 'block';
    svg.style.margin = '0 auto';

    const data = EnergyData.weekly;
    const maxUsage = getMaxValue(data, 'usage');
    const pointSpacing = chartWidth / (data.length - 1);

    // 繪製網格線
    for (let i = 0; i <= 4; i++) {
        const y = padding + (chartHeight / 4) * i;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', padding);
        line.setAttribute('y1', y);
        line.setAttribute('x2', width - padding);
        line.setAttribute('y2', y);
        line.setAttribute('stroke', '#e0e0e0');
        line.setAttribute('stroke-dasharray', '4');
        svg.appendChild(line);
    }

    // 繪製座標軸
    const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    xAxis.setAttribute('x1', padding);
    xAxis.setAttribute('y1', height - padding);
    xAxis.setAttribute('x2', width - padding);
    xAxis.setAttribute('y2', height - padding);
    xAxis.setAttribute('stroke', '#424242');
    xAxis.setAttribute('stroke-width', '2');
    svg.appendChild(xAxis);

    const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    yAxis.setAttribute('x1', padding);
    yAxis.setAttribute('y1', padding);
    yAxis.setAttribute('x2', padding);
    yAxis.setAttribute('y2', height - padding);
    yAxis.setAttribute('stroke', '#424242');
    yAxis.setAttribute('stroke-width', '2');
    svg.appendChild(yAxis);

    // 繪製數據點和折線
    let pathData = '';
    const points = [];

    data.forEach((item, index) => {
        const x = padding + index * pointSpacing;
        const y = height - padding - (item.usage / maxUsage) * chartHeight;
        points.push({ x, y });

        if (index === 0) {
            pathData = `M ${x} ${y}`;
        } else {
            pathData += ` L ${x} ${y}`;
        }
    });

    // 繪製折線
    const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    polyline.setAttribute('points', pathData);
    polyline.setAttribute('fill', 'none');
    polyline.setAttribute('stroke', '#2196F3');
    polyline.setAttribute('stroke-width', '3');
    polyline.setAttribute('stroke-linecap', 'round');
    polyline.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(polyline);

    // 繪製數據點
    points.forEach((point, index) => {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', point.x);
        circle.setAttribute('cy', point.y);
        circle.setAttribute('r', '4');
        circle.setAttribute('fill', '#2196F3');
        svg.appendChild(circle);

        // 添加標籤
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', point.x);
        text.setAttribute('y', height - padding + 20);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('font-size', '12');
        text.setAttribute('fill', '#757575');
        text.textContent = data[index].day;
        svg.appendChild(text);
    });

    // 添加 Y 軸標籤
    for (let i = 0; i <= 4; i++) {
        const value = Math.round((maxUsage / 4) * (4 - i));
        const y = padding + (chartHeight / 4) * i;
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', padding - 10);
        text.setAttribute('y', y + 4);
        text.setAttribute('text-anchor', 'end');
        text.setAttribute('font-size', '12');
        text.setAttribute('fill', '#757575');
        text.textContent = value;
        svg.appendChild(text);
    }

    container.appendChild(svg);
}

/**
 * 渲染時段分佈圖（SVG）
 */
function renderDistributionChart() {
    const container = document.getElementById('distribution-chart');
    if (!container) return;

    const width = container.offsetWidth || 600;
    const height = 300;
    const padding = 40;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;

    // 清空容器
    container.innerHTML = '';

    // 建立 SVG 元素
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.style.display = 'block';
    svg.style.margin = '0 auto';

    const data = EnergyData.hourly;
    const maxUsage = getMaxValue(data, 'usage');
    const barWidth = chartWidth / (data.length * 1.5);
    const barSpacing = chartWidth / data.length;

    // 繪製座標軸
    const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    xAxis.setAttribute('x1', padding);
    xAxis.setAttribute('y1', height - padding);
    xAxis.setAttribute('x2', width - padding);
    xAxis.setAttribute('y2', height - padding);
    xAxis.setAttribute('stroke', '#424242');
    xAxis.setAttribute('stroke-width', '2');
    svg.appendChild(xAxis);

    const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    yAxis.setAttribute('x1', padding);
    yAxis.setAttribute('y1', padding);
    yAxis.setAttribute('x2', padding);
    yAxis.setAttribute('y2', height - padding);
    yAxis.setAttribute('stroke', '#424242');
    yAxis.setAttribute('stroke-width', '2');
    svg.appendChild(yAxis);

    // 繪製長條
    data.forEach((item, index) => {
        const barHeight = (item.usage / maxUsage) * chartHeight;
        const x = padding + index * barSpacing + (barSpacing - barWidth) / 2;
        const y = height - padding - barHeight;

        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', x);
        rect.setAttribute('y', y);
        rect.setAttribute('width', barWidth);
        rect.setAttribute('height', barHeight);
        rect.setAttribute('fill', '#FF9800');
        rect.setAttribute('opacity', '0.8');
        svg.appendChild(rect);

        // 添加標籤
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x + barWidth / 2);
        text.setAttribute('y', height - padding + 20);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('font-size', '12');
        text.setAttribute('fill', '#757575');
        text.textContent = item.hour;
        svg.appendChild(text);
    });

    container.appendChild(svg);
}

// ============================================
// 初始化應用程式
// ============================================

/**
 * 初始化所有功能
 */
function initializeApp() {
    // 更新數據卡片
    updateDashboardCards();

    // 渲染圖表
    renderTrendChart();
    renderDistributionChart();

    // 監聽視窗大小改變，響應式調整圖表
    window.addEventListener('resize', () => {
        renderTrendChart();
        renderDistributionChart();
    });
}

// 當 DOM 載入完成後初始化應用程式
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
