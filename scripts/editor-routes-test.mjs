/**
 * Prueba de rutas del editor: verifica que las rutas principales montan bloques y
 * toolbar del editor, revisa el panel de tipografía y recopila errores de consola.
 */
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:5173';
const routes = ['/', '/propiedades', '/rentas', '/todas-las-casas', '/propiedades/casa-de-la-canal', '/journal', '/journal/rooftops-of-centro', '/conoceme', '/contacto', '/ruta-inexistente'];
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on('console', (msg) => msg.type() === 'error' && errors.push(`console ${page.url()}: ${msg.text()}`));
page.on('pageerror', (err) => errors.push(`pageerror ${page.url()}: ${err.message}`));
let checks = 0;
let failed = 0;

await page.goto(`${base}/`, { waitUntil: 'networkidle' });
await page.locator('.header-editor-button').click();
await page.waitForTimeout(300);

for (const route of routes) {
  await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(250);
  if ((await page.locator('.header-editor-button').count()) > 0 && (await page.locator('body.hbg-editing').count()) === 0) {
    await page.locator('.header-editor-button').click();
    await page.waitForTimeout(250);
  }
  checks += 1;
  const blocks = await page.locator('main > [data-editor-block-id]').count();
  const hasToolbar = await page.locator('.hbg-toolbar').isVisible();
  const ok = blocks > 0 && hasToolbar;
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${route} · ${blocks} bloques · toolbar=${hasToolbar}`);
}

// Styles panel route persistence smoke.
await page.goto(`${base}/contacto`, { waitUntil: 'networkidle' });
if ((await page.locator('body.hbg-editing').count()) === 0) {
  await page.locator('.header-editor-button').click();
  await page.waitForTimeout(250);
}
await page.locator('.hbg-tool-button[title="Editar estilos de la página"]').click();
await page.waitForTimeout(200);
await page.locator('.hbg-style-row').filter({ hasText: 'Tipografía' }).click();
await page.waitForTimeout(200);
checks += 1;
const typographyOk = (await page.locator('.hbg-range-field').count()) >= 2;
if (!typographyOk) failed += 1;
console.log(`${typographyOk ? 'ok  ' : 'FAIL'} tipografía · controles=${await page.locator('.hbg-range-field').count()}`);
await page.screenshot({ path: '/tmp/opencode/hbg/editor-07-typography.png' });

console.log(`\n${checks} checks · ${failed} failed`);
if (errors.length) {
  console.log(`Console/page errors (${errors.length}):`);
  errors.forEach((error) => console.log(error));
} else {
  console.log('Sin errores de consola.');
}
await browser.close();
