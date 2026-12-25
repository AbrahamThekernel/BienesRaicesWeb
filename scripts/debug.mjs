/**
 * Script de depuración: recorre la portada local, registra alturas, secciones,
 * elementos `.reveal` sin mostrar y errores de consola, y guarda una captura completa.
 */
import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const logs = [];
page.on('console', (msg) => logs.push(`${msg.type()}: ${msg.text()}`));
page.on('pageerror', (err) => logs.push(`pageerror: ${err}`));
await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
await page.evaluate(async () => {
  /** Espera el número de milisegundos indicado. */
  const delay = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let y = 0; y < document.body.scrollHeight; y += 500) {
    window.scrollTo(0, y);
    await delay(150);
  }
});
await page.waitForTimeout(2000);
console.log('scrollHeight', await page.evaluate(() => document.body.scrollHeight));
console.log('sections', await page.evaluate(() => Array.from(document.querySelectorAll('main > *')).map(el => ({ tag: el.tagName, cls: el.className, h: el.getBoundingClientRect().height, top: el.getBoundingClientRect().top + window.scrollY, text: (el.innerText || '').slice(0, 60) }))));
console.log('not visible', await page.evaluate(() => Array.from(document.querySelectorAll('.reveal:not(.is-visible)')).map(el => ({ cls: el.className, h: el.getBoundingClientRect().height, text: (el.innerText || '').slice(0, 50) }))));
console.log('logs', logs);
await page.screenshot({ path: '/tmp/opencode/hbg/home-debug.png', fullPage: true });
await browser.close();
