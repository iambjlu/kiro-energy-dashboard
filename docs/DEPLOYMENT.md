# 部署指南

## 本地開發

### 1. 打開應用
最簡單的方式是直接在瀏覽器中打開 `index.html`：

```bash
open docs/index.html
```

### 2. 使用本地服務器
建議使用本地 HTTP 服務器以支援所有功能：

#### Python 3
```bash
cd docs
python -m http.server 8000
# 訪問: http://localhost:8000
```

#### Node.js (http-server)
```bash
cd docs
npx http-server
# 訪問: http://localhost:8080
```

#### Node.js (Express - 適合開發)
```bash
npm install express
node -e "const express = require('express'); const app = express(); app.use(express.static('docs')); app.listen(3000, () => console.log('Server running at http://localhost:3000'))"
```

## GitHub Pages 部署

### 快速部署 (5 分鐘)

1. **Fork 或複製倉庫**
   ```bash
   git clone https://github.com/your-username/your-repo.git
   cd your-repo
   ```

2. **推送到 GitHub**
   ```bash
   git push origin main
   ```

3. **啟用 GitHub Pages**
   - 前往 GitHub 倉庫設置
   - 找到 "Pages" 部分
   - 選擇 "Deploy from a branch"
   - Branch: `main`, Folder: `docs`
   - 保存

4. **訪問已部署的應用**
   - URL: `https://your-username.github.io/repo-name`
   - 等待 1-2 分鐘以更新 DNS

### 自訂域名

1. 在 GitHub Pages 設置中添加自訂域名
2. 在你的域名提供商中添加 CNAME 記錄：
   ```
   CNAME: your-username.github.io
   ```
3. 等待 DNS 傳播（通常 24 小時內）

## Netlify 部署

### 通過 GitHub 集成

1. **連接 GitHub**
   - 訪問 https://app.netlify.com
   - 登入並點擊 "New site from Git"
   - 選擇你的 GitHub 倉庫

2. **配置構建設置**
   - Build command: (留空 - 無構建步驟)
   - Publish directory: `docs`
   - 點擊 "Deploy"

3. **訪問應用**
   - Netlify 會自動分配 URL
   - 例如: `https://your-site-name.netlify.app`

### 通過拖放部署

1. 訪問 https://app.netlify.com/drop
2. 將整個 `docs` 資料夾拖到瀏覽器中
3. 應用立即上線

## Vercel 部署

1. **安裝 Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **部署**
   ```bash
   vercel --prod
   ```

3. **配置 vercel.json**
   在項目根目錄創建 `vercel.json`：
   ```json
   {
     "buildCommand": "",
     "outputDirectory": "docs"
   }
   ```

## 傳統服務器部署 (Apache/Nginx)

### Apache (.htaccess)

在 `docs/.htaccess` 添加：
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>

# MIME 類型
<IfModule mod_mime.c>
  AddType application/javascript js
  AddType text/css css
  AddType image/svg+xml svg
</IfModule>

# 啟用 GZIP
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/css text/javascript application/javascript
</IfModule>

# 設置緩存
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 1 hour"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 1 year"
</IfModule>

# 強制 HTTPS
Header set Strict-Transport-Security "max-age=31536000; includeSubDomains"
```

### Nginx

在 Nginx 配置中：
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/docs;
    index index.html;

    # GZIP 壓縮
    gzip on;
    gzip_types text/plain text/css text/javascript application/javascript image/svg+xml;

    # 緩存設置
    location ~* \.(js|css|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location ~* \.html$ {
        expires 1h;
        add_header Cache-Control "public";
    }

    # 強制 HTTPS
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # 安全標頭
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # 重新寫入規則
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 性能優化檢查表

部署前檢查：

- [ ] 啟用 GZIP 壓縮
- [ ] 設置適當的緩存頭
- [ ] 使用 HTTPS
- [ ] 啟用 HTTP/2
- [ ] 測試跨瀏覽器相容性
- [ ] 運行 Lighthouse 測試
- [ ] 驗證可訪問性
- [ ] 檢查移動裝置顯示
- [ ] 測試性能指標

## SSL/TLS 證書

### Let's Encrypt (免費)

#### 使用 Certbot
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot certonly --standalone -d your-domain.com
```

#### 自動續期
```bash
sudo certbot renew --dry-run  # 測試
sudo certbot renew              # 正式續期
```

## 監測和分析

### 添加分析代碼 (Google Analytics)

在 `index.html` 中 `</head>` 前添加：
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_ID');
</script>
```

### 性能監測

應用已內置性能監測：
```javascript
// 查看控制台日誌
console.info(`Page load time: ${loadTime}ms`);
```

## 故障排除

### 頁面空白

1. 檢查瀏覽器控制台是否有錯誤
2. 驗證文件路徑正確
3. 檢查 MIME 類型設置

### 樣式不加載

1. 檢查 `style.css` 路徑
2. 驗證服務器 MIME 類型為 `text/css`
3. 清除瀏覽器緩存

### 圖表不顯示

1. 檢查瀏覽器 SVG 支援
2. 驗證 JavaScript 無錯誤
3. 檢查容器 ID 正確

### 響應式設計問題

1. 驗證 viewport meta 標籤
2. 使用瀏覽器開發者工具測試各斷點
3. 清除瀏覽器緩存

## 通用檢查清單

部署後驗證：

```bash
# 檢查文件完整性
ls -la docs/
# 應該看到: index.html, style.css, app.js, README.md

# 檢查文件大小
du -sh docs/*

# 驗證 HTML
curl -s https://your-domain.com | head -20

# 性能測試
# 訪問 Chrome DevTools > Lighthouse
# 或使用: https://pagespeed.web.dev/
```

## 備份和恢復

### Git 備份
```bash
git commit -am "Deploy update"
git push origin main
```

### 完整備份
```bash
tar -czf energy-dashboard-backup.tar.gz docs/
# 恢復: tar -xzf energy-dashboard-backup.tar.gz
```

## 版本控制最佳實踐

1. **保持 docs 資料夾同步**
   ```bash
   git add docs/
   git commit -m "Update energy dashboard"
   ```

2. **使用標籤標記發佈**
   ```bash
   git tag -a v1.0.0 -m "Release version 1.0.0"
   git push origin v1.0.0
   ```

3. **使用 Release notes**
   - 在 GitHub 中創建 Release
   - 記錄變更內容

---

**上次更新**: 2024-08-13  
**部署狀態**: 就緒 ✓
