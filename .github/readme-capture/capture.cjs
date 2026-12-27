const { runCapture } = require('./common.cjs');

runCapture(async ({ page, snap, pause, goto }) => {
  const base = 'http://127.0.0.1:5173';
  await goto(base + '/products');
  const cake = page.locator('a[href="/products/pistachio"]').filter({ hasText: /کیک پسته/ }).first();
  await cake.waitFor();
  await cake.scrollIntoViewIfNeeded();
  await pause(4300);
  await snap('catalog');
  await cake.click();
  await page.waitForURL(/\/products\/pistachio\/?$/);
  await page.getByRole('heading', { name: /کیک پسته/ }).first().waitFor();
  await pause(4400);
  await snap('product-details');
  await page.getByRole('button', { name: /افزودن به سبد خرید/ }).first().click();
  await pause(3200);
  await goto(base + '/cart');
  await page.getByRole('link', { name: /کیک پسته/ }).first().waitFor();
  await pause(4300);
  await snap('cart');
  await pause(2200);
}, { locale: 'fa-IR', viewport: { width: 1440, height: 900 } });
