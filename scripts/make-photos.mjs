// Thu nhỏ ảnh cưới từ ../longan-hongmay thành webp. Chạy: node scripts/make-photos.mjs
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const from = path.join(root, '../longan-hongmay/public/assets');
const to = path.join(root, 'public/photos');
const names = ['strip-top', 'strip-middle', 'strip-bottom', 'hero-round', 'hero-portrait', 'invitation', 'couple', 'groom', 'bride', 'celebration-nho00181', 'calendar', 'footer', ...Array.from({ length: 38 }, (_, i) => `album-${i + 1}`)];
fs.mkdirSync(path.join(to, 'thumb'), { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
await Promise.all([0, 1, 2, 3].map(async (lane) => {
  const page = await browser.newPage();
  for (const name of names.filter((_, i) => i % 4 === lane)) {
    const data = fs.readFileSync(path.join(from, `${name}.jpg`)).toString('base64');
    const [large, small] = await page.evaluate(async (src) => {
      const img = new Image(); img.src = src; await img.decode();
      return [[1600, .8], [260, .72]].map(([max, q]) => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
        return c.toDataURL('image/webp', q).split(',')[1];
      });
    }, `data:image/jpeg;base64,${data}`);
    fs.writeFileSync(path.join(to, `${name}.webp`), Buffer.from(large, 'base64'));
    if (name.startsWith('album')) fs.writeFileSync(path.join(to, 'thumb', `${name}.webp`), Buffer.from(small, 'base64'));
  }
}));
await browser.close();
