# Screenshots

This directory should contain screenshots of the FlowSight application for the README.

## Required Screenshots

1. **dashboard-overview.png** - Main dashboard showing all key metrics and camera cards
2. **live-detection.png** - Live detection page with bounding boxes visualization
3. **analytics.png** - Analytics page with charts and time-series data
4. **system-health.png** - System health page showing service status
5. **grafana-dashboard.png** - Grafana dashboard with Prometheus metrics

## How to Create Screenshots

### 1. Start the Application
```bash
docker-compose up -d
```

### 2. Take Screenshots

**Dashboard Overview** (`http://localhost:3000`):
- Wait for data to load
- Ensure all metrics cards show data
- Capture full page view

**Live Detection** (`http://localhost:3000/detection`):
- Select a camera
- Wait for detection to render
- Show bounding boxes on the visualization
- Capture detection list panel

**Analytics** (`http://localhost:3000/analytics`):
- Show charts with data
- Multiple time series visible
- Capture full analytics view

**System Health** (`http://localhost:3000/health`):
- All services should show "healthy" status
- Capture service cards and metrics

**Grafana** (`http://localhost:3001`):
- Login with admin/admin
- Navigate to FlowSight dashboard
- Wait for metrics to populate
- Capture the full dashboard

### 3. Screenshot Guidelines

- **Resolution**: Minimum 1920x1080
- **Format**: PNG (for quality)
- **Size**: Optimize to < 500KB per image
- **Naming**: Use exact names listed above
- **Content**: Show real data, not loading states
- **Timing**: Take screenshots after system has run for 2-3 minutes

### 4. Image Optimization

```bash
# Install pngquant for optimization
brew install pngquant  # macOS
# or
apt-get install pngquant  # Linux

# Optimize images
pngquant --quality=65-80 --ext .png --force dashboard-overview.png
```

### Alternative: Use Placeholder Images

If you don't want to take screenshots, you can create placeholder images:

```python
from PIL import Image, ImageDraw, ImageFont

# Create placeholder
img = Image.new('RGB', (1920, 1080), color='#0a0a0a')
draw = ImageDraw.Draw(img)

# Add text
draw.text((960, 540), "FlowSight Dashboard", fill='white', anchor='mm')

img.save('dashboard-overview.png')
```

## Automated Screenshot Tool

For automated screenshot generation, you can use Puppeteer or Playwright:

```javascript
const puppeteer = require('puppeteer');

async function takeScreenshots() {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  // Dashboard Overview
  await page.goto('http://localhost:3000');
  await page.waitForTimeout(3000);  // Wait for data
  await page.screenshot({ path: 'dashboard-overview.png' });

  // Live Detection
  await page.goto('http://localhost:3000/detection');
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'live-detection.png' });

  // ... repeat for other pages

  await browser.close();
}

takeScreenshots();
```
