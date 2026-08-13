/**
 * 能源儀表板應用程式
 * 主要模組：資料處理、圖表生成、UI 更新
 * 
 * 架構：
 * - BrowserCompat: 瀏覽器相容性檢查
 * - EnergyData: 模擬資料定義
 * - DataProcessor: 資料處理和驗證
 * - ChartRenderer: SVG 圖表生成
 * - UIController: UI 更新控制
 */

// ============================================
// 瀏覽器相容性檢查
// ============================================
const BrowserCompat = {
    /**
     * 檢查 SVG 支援
     */
    supportsSVG: function() {
        return !!document.createElementNS && !!document.createElementNS('http://www.w3.org/2000/svg', 'svg').createSVGRect;
    },

    /**
     * 檢查 requestAnimationFrame 支援
     */
    supportsRAF: function() {
        return !!(window.requestAnimationFrame || window.webkitRequestAnimationFrame || window.mozRequestAnimationFrame);
    },

    /**
     * 取得 requestAnimationFrame 函數
     */
    getRAF: function() {
        return window.requestAnimationFrame || window.webkitRequestAnimationFrame || window.mozRequestAnimationFrame || function(cb) {
            return setTimeout(cb, 1000 / 60);
        };
    },

    /**
     * 驗證瀏覽器相容性
     */
    validate: function() {
        if (!this.supportsSVG()) {
            console.warn('SVG not supported, charts may not render properly');
        }
        return true;
    }
};

// ============================================
// 資料模組 - 模擬資料定義
// ============================================
const EnergyData = {
    // 週趨勢資料 (過去7天，kWh)
    weekly: [
        { day: '週一', usage: 45, dayName: 'Monday' },
        { day: '週二', usage: 52, dayName: 'Tuesday' },
        { day: '週三', usage: 48, dayName: 'Wednesday' },
        { day: '週四', usage: 55, dayName: 'Thursday' },
        { day: '週五', usage: 60, dayName: 'Friday' },
        { day: '週六', usage: 65, dayName: 'Saturday' },
        { day: '週日', usage: 50, dayName: 'Sunday' }
    ],

    // 時段分佈資料 (24 小時，kWh)
    hourly: [
        { hour: '00:00', usage: 12, period: '午夜' },
        { hour: '06:00', usage: 25, period: '清晨' },
        { hour: '12:00', usage: 65, period: '中午' },
        { hour: '18:00', usage: 85, period: '傍晚' },
        { hour: '22:00', usage: 40, period: '夜間' }
    ],

    // 主要統計資料
    stats: {
        todayUsage: 58,        // 今日用電 (kWh)
        weeklyUsage: 385,      // 本週用電 (kWh)
        monthlyAvg: 1750,      // 月平均用電 (kWh)
        efficiency: 85         // 效率指數 (%)
    },

    // 元資料
    meta: {
        lastUpdate: new Date().toISOString(),
        unit: 'kWh',
        timezone: 'Asia/Taipei'
    }
};

// ============================================
// 資料處理模組
// ============================================
const DataProcessor = {
    /**
     * 驗證資料有效性
     */
    validateData: function(data) {
        if (!data || typeof data !== 'object') {
            console.error('Invalid data format');
            return false;
        }
        return true;
    },

    /**
     * 計算週的總用電量
     */
    calculateWeeklyTotal: function() {
        return EnergyData.weekly.reduce((total, day) => total + day.usage, 0);
    },

    /**
     * 計算平均值
     */
    calculateAverage: function(data, key) {
        if (!data || data.length === 0) return 0;
        const sum = data.reduce((acc, item) => acc + item[key], 0);
        return Math.round(sum / data.length);
    },

    /**
     * 獲取最大值用於圖表縮放
     */
    getMaxValue: function(data, key) {
        if (!data || data.length === 0) return 100;
        return Math.max(...data.map(item => item[key]));
    },

    /**
     * 獲取最小值
     */
    getMinValue: function(data, key) {
        if (!data || data.length === 0) return 0;
        return Math.min(...data.map(item => item[key]));
    },

    /**
     * 格式化數字為固定小數點
     */
    formatNumber: function(num, decimals = 0) {
        const parsed = parseFloat(num);
        if (isNaN(parsed)) return '0';
        return parsed.toFixed(decimals);
    },

    /**
     * 格式化數值為帶單位的字串
     */
    formatWithUnit: function(num, unit = 'kWh') {
        return `${this.formatNumber(num)} ${unit}`;
    }
};

// ============================================
// 圖表渲染模組
// ============================================
const ChartRenderer = {
    // SVG 顏色配置
    colors: {
        line: '#1565c0',
        bar: '#f57c00',
        axis: '#424242',
        grid: '#e0e0e0',
        text: '#757575',
        point: '#1565c0'
    },

    /**
     * 渲染趨勢圖（SVG 折線圖）
     */
    renderTrendChart: function() {
        const container = document.getElementById('trend-chart');
        if (!container) return;

        try {
            const width = Math.max(container.offsetWidth || 600, 300);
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
            svg.setAttribute('role', 'img');
            svg.setAttribute('aria-label', '過去七天用電趨勢圖表');
            svg.style.display = 'block';
            svg.style.margin = '0 auto';
            svg.style.maxWidth = '100%';
            svg.style.height = 'auto';

            const data = EnergyData.weekly;
            const maxUsage = DataProcessor.getMaxValue(data, 'usage');
            const pointSpacing = chartWidth / (data.length - 1);

            // 繪製網格線
            for (let i = 0; i <= 4; i++) {
                const y = padding + (chartHeight / 4) * i;
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', padding);
                line.setAttribute('y1', y);
                line.setAttribute('x2', width - padding);
                line.setAttribute('y2', y);
                line.setAttribute('stroke', this.colors.grid);
                line.setAttribute('stroke-dasharray', '4');
                line.setAttribute('stroke-width', '1');
                svg.appendChild(line);
            }

            // 繪製座標軸
            const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            xAxis.setAttribute('x1', padding);
            xAxis.setAttribute('y1', height - padding);
            xAxis.setAttribute('x2', width - padding);
            xAxis.setAttribute('y2', height - padding);
            xAxis.setAttribute('stroke', this.colors.axis);
            xAxis.setAttribute('stroke-width', '2');
            svg.appendChild(xAxis);

            const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            yAxis.setAttribute('x1', padding);
            yAxis.setAttribute('y1', padding);
            yAxis.setAttribute('x2', padding);
            yAxis.setAttribute('y2', height - padding);
            yAxis.setAttribute('stroke', this.colors.axis);
            yAxis.setAttribute('stroke-width', '2');
            svg.appendChild(yAxis);

            // 繪製數據點和折線
            let pathData = '';
            const points = [];

            data.forEach((item, index) => {
                const x = padding + index * pointSpacing;
                const y = height - padding - (item.usage / maxUsage) * chartHeight;
                points.push({ x, y, usage: item.usage });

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
            polyline.setAttribute('stroke', this.colors.line);
            polyline.setAttribute('stroke-width', '3');
            polyline.setAttribute('stroke-linecap', 'round');
            polyline.setAttribute('stroke-linejoin', 'round');
            polyline.setAttribute('vector-effect', 'non-scaling-stroke');
            svg.appendChild(polyline);

            // 繪製數據點
            points.forEach((point, index) => {
                const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                circle.setAttribute('cx', point.x);
                circle.setAttribute('cy', point.y);
                circle.setAttribute('r', '5');
                circle.setAttribute('fill', this.colors.point);
                circle.setAttribute('stroke', 'white');
                circle.setAttribute('stroke-width', '2');
                circle.setAttribute('role', 'tooltip');
                circle.setAttribute('aria-label', `${data[index].day}: ${point.usage} kWh`);
                svg.appendChild(circle);

                // 添加標籤
                const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                text.setAttribute('x', point.x);
                text.setAttribute('y', height - padding + 20);
                text.setAttribute('text-anchor', 'middle');
                text.setAttribute('font-size', '12');
                text.setAttribute('fill', this.colors.text);
                text.setAttribute('font-weight', '500');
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
                text.setAttribute('fill', this.colors.text);
                text.textContent = value;
                svg.appendChild(text);
            }

            // 添加單位標籤
            const unitText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            unitText.setAttribute('x', 15);
            unitText.setAttribute('y', 20);
            unitText.setAttribute('font-size', '11');
            unitText.setAttribute('fill', this.colors.text);
            unitText.textContent = 'kWh';
            svg.appendChild(unitText);

            container.appendChild(svg);
        } catch (error) {
            console.error('Error rendering trend chart:', error);
            container.innerHTML = '<p style="color: #999; text-align: center;">圖表載入失敗</p>';
        }
    },

    /**
     * 渲染時段分佈圖（SVG 長條圖）
     */
    renderDistributionChart: function() {
        const container = document.getElementById('distribution-chart');
        if (!container) return;

        try {
            const width = Math.max(container.offsetWidth || 600, 300);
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
            svg.setAttribute('role', 'img');
            svg.setAttribute('aria-label', '一天各時段用電分佈圖表');
            svg.style.display = 'block';
            svg.style.margin = '0 auto';
            svg.style.maxWidth = '100%';
            svg.style.height = 'auto';

            const data = EnergyData.hourly;
            const maxUsage = DataProcessor.getMaxValue(data, 'usage');
            const barWidth = chartWidth / (data.length * 1.5);
            const barSpacing = chartWidth / data.length;

            // 繪製網格線
            for (let i = 0; i <= 4; i++) {
                const y = padding + (chartHeight / 4) * i;
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', padding);
                line.setAttribute('y1', y);
                line.setAttribute('x2', width - padding);
                line.setAttribute('y2', y);
                line.setAttribute('stroke', this.colors.grid);
                line.setAttribute('stroke-dasharray', '4');
                line.setAttribute('stroke-width', '1');
                svg.appendChild(line);
            }

            // 繪製座標軸
            const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            xAxis.setAttribute('x1', padding);
            xAxis.setAttribute('y1', height - padding);
            xAxis.setAttribute('x2', width - padding);
            xAxis.setAttribute('y2', height - padding);
            xAxis.setAttribute('stroke', this.colors.axis);
            xAxis.setAttribute('stroke-width', '2');
            svg.appendChild(xAxis);

            const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            yAxis.setAttribute('x1', padding);
            yAxis.setAttribute('y1', padding);
            yAxis.setAttribute('x2', padding);
            yAxis.setAttribute('y2', height - padding);
            yAxis.setAttribute('stroke', this.colors.axis);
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
                rect.setAttribute('fill', this.colors.bar);
                rect.setAttribute('opacity', '0.85');
                rect.setAttribute('rx', '2');
                rect.setAttribute('role', 'tooltip');
                rect.setAttribute('aria-label', `${item.hour} (${item.period}): ${item.usage} kWh`);
                svg.appendChild(rect);

                // 添加標籤
                const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                text.setAttribute('x', x + barWidth / 2);
                text.setAttribute('y', height - padding + 20);
                text.setAttribute('text-anchor', 'middle');
                text.setAttribute('font-size', '12');
                text.setAttribute('fill', this.colors.text);
                text.setAttribute('font-weight', '500');
                text.textContent = item.hour;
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
                text.setAttribute('fill', this.colors.text);
                text.textContent = value;
                svg.appendChild(text);
            }

            // 添加單位標籤
            const unitText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            unitText.setAttribute('x', 15);
            unitText.setAttribute('y', 20);
            unitText.setAttribute('font-size', '11');
            unitText.setAttribute('fill', this.colors.text);
            unitText.textContent = 'kWh';
            svg.appendChild(unitText);

            container.appendChild(svg);
        } catch (error) {
            console.error('Error rendering distribution chart:', error);
            container.innerHTML = '<p style="color: #999; text-align: center;">圖表載入失敗</p>';
        }
    }
};

// ============================================
// UI 控制模組
// ============================================
const UIController = {
    /**
     * 更新數據卡片
     */
    updateDashboardCards: function() {
        const elements = {
            todayUsage: document.getElementById('today-usage'),
            weeklyUsage: document.getElementById('weekly-usage'),
            monthlyAvg: document.getElementById('monthly-avg'),
            efficiency: document.getElementById('efficiency')
        };

        try {
            if (elements.todayUsage) {
                elements.todayUsage.textContent = DataProcessor.formatNumber(EnergyData.stats.todayUsage);
            }
            if (elements.weeklyUsage) {
                elements.weeklyUsage.textContent = DataProcessor.formatNumber(EnergyData.stats.weeklyUsage);
            }
            if (elements.monthlyAvg) {
                elements.monthlyAvg.textContent = DataProcessor.formatNumber(EnergyData.stats.monthlyAvg);
            }
            if (elements.efficiency) {
                elements.efficiency.textContent = DataProcessor.formatNumber(EnergyData.stats.efficiency);
            }
        } catch (error) {
            console.error('Error updating dashboard cards:', error);
        }
    },

    /**
     * 初始化所有圖表
     */
    renderAllCharts: function() {
        ChartRenderer.renderTrendChart();
        ChartRenderer.renderDistributionChart();
    },

    /**
     * 初始化應用程式
     */
    initialize: function() {
        // 驗證瀏覽器相容性
        BrowserCompat.validate();

        // 驗證資料
        if (!DataProcessor.validateData(EnergyData)) {
            console.error('Invalid energy data');
            return;
        }

        // 更新數據卡片
        this.updateDashboardCards();

        // 渲染圖表
        this.renderAllCharts();

        // 監聽視窗大小改變，響應式調整圖表
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.renderAllCharts();
            }, 150);
        });

        // 性能監測
        if (window.performance && window.performance.timing) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const timing = window.performance.timing;
                    const loadTime = timing.loadEventEnd - timing.navigationStart;
                    console.info(`Page load time: ${loadTime}ms`);
                }, 0);
            });
        }
    }
};

// ============================================
// 應用程式初始化
// ============================================

/**
 * 當 DOM 載入完成後初始化應用程式
 */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        UIController.initialize();
    });
} else {
    UIController.initialize();
}
