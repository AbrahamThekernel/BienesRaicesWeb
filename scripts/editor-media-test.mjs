/**
 * Prueba de medios del editor: importación y borrado de fuentes, subida y borrado de
 * imagen de fondo y reemplazo de la imagen de un bloque en una página de propiedad.
 */
import { chromium } from 'playwright';
import path from 'node:path';

const base = 'http://127.0.0.1:5173';
const root = process.cwd();
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const errors = [];
page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
page.on('pageerror', (err) => errors.push(err.message));
let checks = 0;
let failed = 0;
/**
 * Registra y muestra una comprobación individual, actualizando los contadores.
 * @param {string} name Nombre de la comprobación.
 * @param {boolean} ok Resultado de la comprobación.
 * @param {string} [detail] Detalle opcional para diagnóstico.
 */
const check = (name, ok, detail = '') => {
  checks += 1;
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ` :: ${detail}` : ''}`);
};

await page.goto(`${base}/`, { waitUntil: 'networkidle' });
await page.locator('.header-editor-button').click();
await page.waitForTimeout(300);

// Font import.
await page.locator('.hbg-tool-button[title="Editar estilos de la página"]').click();
await page.waitForTimeout(200);
await page.locator('.hbg-style-row').filter({ hasText: 'Tipografía' }).click();
await page.waitForTimeout(200);
const fontInput = page.locator('.hbg-sidebar input[type=file]').first();
await fontInput.setInputFiles(path.join(root, 'public/fonts/cormorant-garamond-normal-500.woff2'));
await page.waitForTimeout(500);
const fontRows = await page.locator('.hbg-font-row').count();
check('font imported', fontRows === 1, `rows=${fontRows}`);
check('font face injected', (await page.locator('#hbg-imported-fonts').textContent()).includes('cormorant-garamond-normal-500'.replaceAll('-', '')) || (await page.locator('#hbg-imported-fonts').textContent()).includes('@font-face'));
check('font delete icon', await page.locator('.hbg-font-row .hbg-mini-icon').isVisible());
await page.locator('.hbg-font-row .hbg-mini-icon').click();
await page.waitForTimeout(300);
check('font removed', (await page.locator('.hbg-font-row').count()) === 0);

// Background image upload + delete.
await page.locator('.hbg-icon-button[aria-label="Volver"]').click();
await page.waitForTimeout(200);
await page.locator('.hbg-style-row').filter({ hasText: 'Fondo' }).click();
await page.waitForTimeout(200);
await page.locator('.hbg-mode-main').filter({ hasText: 'Imagen' }).click();
await page.waitForTimeout(200);
const bgInput = page.locator('.hbg-sidebar input[type=file]').first();
await bgInput.setInputFiles(path.join(root, 'public/images/lifestyle-patio.webp'));
await page.waitForTimeout(500);
const bodyBg = await page.evaluate(() => document.body.style.backgroundImage);
check('background image set', bodyBg.includes('data:image'));
check('background delete icon', await page.locator('.hbg-image-picker .hbg-mini-icon').isVisible());
await page.locator('.hbg-image-picker .hbg-mini-icon').click();
await page.waitForTimeout(300);
check('background image removed', (await page.evaluate(() => document.body.style.backgroundImage)) === 'none');

// Block image replacement on property page.
await page.goto(`${base}/propiedades/casa-de-la-canal`, { waitUntil: 'networkidle' });
await page.locator('.header-editor-button').click();
await page.waitForTimeout(300);
const hero = page.locator('main > [data-editor-block-id]').first();
await hero.click({ position: { x: 500, y: 500 } });
await page.waitForTimeout(300);
await page.locator('.hbg-block-action[aria-label="Estilo del bloque"]').click();
await page.waitForTimeout(300);
const imgInput = page.locator('.hbg-block-images input[type=file]');
check('block image file control exists', (await imgInput.count()) === 1);
if ((await imgInput.count()) === 1) {
  await imgInput.setInputFiles(path.join(root, 'public/images/lifestyle-colonial.webp'));
  await page.waitForTimeout(500);
  const src = await hero.locator('img').first().getAttribute('src');
  check('block image replaced', src.startsWith('data:image'));
}

// Reset all.
await page.locator('.hbg-tool-button[title="Más opciones"]').click();
page.once('dialog', (dialog) => dialog.accept());
await page.getByRole('button', { name: /Restablecer todo el sitio/ }).click();
await page.waitForTimeout(900);

console.log(`\n${checks} checks · ${failed} failed`);
if (errors.length) console.log('Console errors:\n' + errors.join('\n'));
await browser.close();
