import { test, expect } from '@playwright/test';

const open = (page, query = '?intro=0') => page.goto(`/${query}`, { waitUntil: 'domcontentloaded' });

test('màn mở đầu kéo rèm rồi mở thiệp', async ({ page }) => {
  await open(page, '?name=Lan');
  await expect(page.locator('.doors')).toContainText('Thân gửi Lan');
  await page.getByRole('button', { name: 'Mở thiệp' }).click();
  await expect(page.locator('.doors')).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveClass(/intro-open/);
});

test('?intro=0 bỏ qua màn mở đầu', async ({ page }) => {
  await open(page);
  await expect(page.locator('#home h1')).toContainText('Long An');
  await expect(page.locator('.doors')).toHaveCount(0);
});

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`không cuộn ngang ở ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await open(page);
    await page.evaluate(() => document.fonts.ready);
    // overflow-x được cắt ở html/body nên đo trực tiếp xem người dùng có kéo ngang được không và nội dung có tràn mép không.
    const result = await page.evaluate(() => {
      scrollTo(500, 0);
      const w = document.documentElement.clientWidth;
      const outside = [...document.querySelectorAll('h1,h2,h3,p,button:not(.thumbnail),a,.event-card,.frame,.plate,.arch')]
        .filter(el => { const r = el.getBoundingClientRect(); return r.width && !el.closest('dialog') && (r.left < -1 || r.right > w + 1); })
        .map(el => el.className || el.tagName);
      return { x: scrollX, outside };
    });
    expect(result).toEqual({ x: 0, outside: [] });
  });
}

test('trên máy tính mọi phần trải hết bề ngang màn hình', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const widths = await page.locator('.spread').evaluateAll(els => els.map(el => el.getBoundingClientRect().width));
  expect(widths.length).toBeGreaterThan(8);
  expect(new Set(widths)).toEqual(new Set([await page.evaluate(() => document.documentElement.clientWidth)]));
});

test('hai thiệp tiệc cưới đứng cạnh nhau trên máy tính, xếp dọc trên điện thoại', async ({ page }) => {
  await open(page);
  const cards = page.locator('.event-card');
  let [a, b] = [await cards.nth(0).boundingBox(), await cards.nth(1).boundingBox()];
  expect(b.y).toBeGreaterThan(a.y + a.height - 1);
  await page.setViewportSize({ width: 1440, height: 900 });
  [a, b] = [await cards.nth(0).boundingBox(), await cards.nth(1).boundingBox()];
  expect(Math.abs(a.y - b.y)).toBeLessThan(2);
  expect(b.x).toBeGreaterThan(a.x + a.width - 1);
});

test('tên khách mời được hiển thị an toàn và điền sẵn vào xác nhận', async ({ page }) => {
  const name = '<img src=x onerror=alert(1)>';
  await open(page, `?intro=0&name=${encodeURIComponent(name)}`);
  await expect(page.locator('.guest-name')).toHaveText(name);
  await expect(page.locator('.guest-name img')).toHaveCount(0);
  await page.locator('[data-attending=yes]').click();
  await expect(page.locator('#rsvp-name')).toHaveValue(name);
});

test('tên khách mặc định là "Bạn iu"', async ({ page }) => {
  await open(page);
  await expect(page.locator('.guest-name').first()).toHaveText('Bạn iu');
});

test('đếm ngược trước ngày cưới', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-27T15:00:00+07:00'));
  await open(page);
  await expect(page.locator('[data-count=days]')).toHaveText('01');
  await expect(page.locator('#countdown-lead')).toBeHidden();
});

test('sau ngày cưới đếm thời gian đã về chung một nhà', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-08T15:00:00+07:00'));
  await open(page);
  await expect(page.locator('#countdown-lead')).toHaveText('Chúng mình đã về chung một nhà được');
  await expect(page.locator('[data-count=days]')).toHaveText('10');
});

test('xác nhận tham dự chỉ lưu trên máy, không gửi ra ngoài', async ({ page }) => {
  const outside = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (request.method() !== 'GET' || (url.protocol.startsWith('http') && url.hostname !== '127.0.0.1')) outside.push(request.url());
  });
  await open(page);
  await page.locator('[data-attending=yes]').click();
  await page.locator('#rsvp-name').fill('Anh Nam');
  await page.locator('#rsvp-note').fill('Chúc hai bạn trăm năm hạnh phúc');
  await page.getByRole('button', { name: 'Gửi xác nhận' }).click();
  await expect(page.locator('#toast')).toContainText('chỉ lưu trên thiết bị này');
  await expect(page.locator('#rsvp-status')).toContainText('Anh Nam: Đã xác nhận tham dự');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('longan-hongmay-ruby:rsvp')).name)).toBe('Anh Nam');
  expect(outside).toEqual([]);
});

test('album chuyển ảnh và phóng to', async ({ page }) => {
  await open(page);
  const viewer = page.locator('.album-viewer');
  await viewer.getByRole('button', { name: 'Ảnh sau' }).click();
  await expect(page.locator('#album-count')).toHaveText('2 / 38');
  await viewer.getByRole('button', { name: 'Ảnh trước' }).click();
  await expect(page.locator('#album-count')).toHaveText('1 / 38');
  await page.locator('#open-lightbox').click();
  await expect(page.locator('#lightbox')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#lightbox-count')).toHaveText('38 / 38');
  await page.keyboard.press('Escape');
  await expect(page.locator('#lightbox')).toBeHidden();
});

test('hộp mừng cưới hiện cả hai tài khoản', async ({ page }) => {
  await open(page);
  await page.locator('#open-gift').click();
  const dialog = page.locator('#gift-dialog');
  await expect(dialog).toContainText('9966834597');
  await expect(dialog).toContainText('6839812027');
  await expect(dialog.locator('.gift-qr')).toHaveCount(2);
});

test('không có tệp nào bị 404', async ({ page }) => {
  const bad = [];
  page.on('response', response => { if (response.status() >= 400) bad.push(response.url()); });
  page.on('requestfailed', request => { if (!/\.mp3/.test(request.url())) bad.push(request.url()); });
  await page.goto('/?intro=0', { waitUntil: 'networkidle' });
  // Tải hết ảnh lười và thử mọi tệp mà trang tham chiếu (kể cả url() trong CSS và mask).
  const missing = await page.evaluate(async () => {
    const urls = new Set();
    const add = text => { for (const m of text.matchAll(/url\(["']?([^"')]+)["']?\)/g)) urls.add(new URL(m[1], location.href).href); };
    document.querySelectorAll('img[src], audio[src], a[download]').forEach(el => urls.add(el.src || el.href));
    document.querySelectorAll('link[rel=icon], link[rel=preload]').forEach(el => urls.add(el.href));
    document.querySelectorAll('[style]').forEach(el => add(el.getAttribute('style')));
    for (const sheet of document.styleSheets) for (const rule of sheet.cssRules) add(rule.cssText);
    const results = await Promise.all([...urls].filter(u => u.startsWith(location.origin)).map(async u => {
      const r = await fetch(u, { method: 'HEAD' });
      // Vite trả index.html cho đường dẫn không tồn tại, nên kiểm tra cả loại nội dung.
      return !r.ok || r.headers.get('content-type')?.includes('text/html') ? u : null;
    }));
    return results.filter(Boolean);
  });
  expect(missing).toEqual([]);
  expect(bad).toEqual([]);
});
