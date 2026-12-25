/**
 * Prueba integral del editor visual: activación, edición de texto, estilos, colores,
 * formas de fondo, biblioteca de bloques, plantillas, guardado, recarga, preview,
 * zoom, diálogo HTML, reset y acceso desde móvil.
 */
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:5173';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const errors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
});
page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));

const results = [];
/**
 * Ejecuta una comprobación, guarda el resultado y lo imprime en consola.
 * @param {string} name Nombre de la comprobación.
 * @param {*} condition Valor evaluado como verdadero/falso.
 * @param {string} [detail] Detalle opcional para diagnóstico.
 */
function check(name, condition, detail = '') {
  results.push({ name, ok: Boolean(condition), detail });
  console.log(`${condition ? 'ok  ' : 'FAIL'} ${name}${detail ? ` :: ${detail}` : ''}`);
}

await page.goto(`${base}/`, { waitUntil: 'networkidle' });
await page.screenshot({ path: '/tmp/opencode/hbg/editor-01-home.png', fullPage: false });

const editorButton = page.locator('.header-editor-button');
check('editor button visible', await editorButton.isVisible());
check('editor button label', (await editorButton.textContent()).trim() === '</>');

await editorButton.click();
await page.waitForTimeout(500);
check('editing body class', await page.locator('body.hbg-editing').count() === 1);
check('editor toolbar visible', await page.locator('.hbg-toolbar').isVisible());
await page.screenshot({ path: '/tmp/opencode/hbg/editor-02-enabled.png', fullPage: false });

// Select first base block by clicking hero heading.
const firstBlock = page.locator('main > [data-editor-block-id]').first();
check('base blocks tagged', (await page.locator('main > [data-editor-block-id]').count()) > 3);
await firstBlock.click({ position: { x: 40, y: 420 } });
await page.waitForTimeout(300);
check('block selected', (await page.locator('main > .hbg-selected').count()) === 1);
check('block toolbar visible', await page.locator('.hbg-block-toolbar').isVisible());

// Edit heading via contenteditable.
const heading = page.locator('main h1').first();
const original = (await heading.innerHTML()).trim();
await heading.click();
await page.waitForTimeout(200);
check('heading contenteditable', (await heading.getAttribute('contenteditable')) === 'true');
await page.keyboard.press('Control+A');
await page.keyboard.type('Casas con alma y prueba');
await page.waitForTimeout(200);
await page.keyboard.press('Escape');
await page.waitForTimeout(200);
check('heading changed', (await heading.textContent()).includes('prueba'));

// Open styles panel and change colours.
await page.locator('.hbg-tool-button[title="Editar estilos de la página"]').click();
await page.waitForTimeout(300);
check('styles sidebar visible', await page.locator('.hbg-sidebar').isVisible());
check('style views shown', (await page.locator('.hbg-style-row').count()) >= 5);
await page.locator('.hbg-style-row').filter({ hasText: 'Colores' }).click();
await page.waitForTimeout(250);
check('colour panel shown', (await page.locator('.hbg-color-row').count()) >= 5);
const paperColor = page.locator('.hbg-color-row').filter({ hasText: 'Fondo principal' }).locator('input[type=color]');
await paperColor.fill('#f3eee5');
await page.waitForTimeout(250);
check('colour applied', (await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--paper').trim())) === '#f3eee5');
await page.screenshot({ path: '/tmp/opencode/hbg/editor-03-styles.png', fullPage: false });

// Background shapes + delete icons.
await page.locator('.hbg-icon-button[aria-label="Volver"]').click();
await page.waitForTimeout(200);
await page.locator('.hbg-style-row').filter({ hasText: 'Fondo' }).click();
await page.waitForTimeout(200);
await page.getByRole('button', { name: 'Añadir forma' }).click();
await page.waitForTimeout(250);
check('shape added', (await page.locator('.hbg-shape-card').count()) === 1);
check('shape backdrop rendered', (await page.locator('.hbg-page-shape').count()) === 1);
check('shape delete icon', await page.locator('.hbg-shape-card .hbg-mini-icon').isVisible());
await page.locator('.hbg-shape-card .hbg-mini-icon').click();
await page.waitForTimeout(200);
check('shape removed', (await page.locator('.hbg-shape-card').count()) === 0);

// Close sidebar, open library, add a block.
await page.locator('.hbg-icon-button[aria-label="Cerrar panel"]').click();
await page.locator('.hbg-tool-button[title="Añadir bloque"]').click();
await page.waitForTimeout(300);
check('library visible', (await page.locator('.hbg-library-card').count()) > 8);
await page.locator('.hbg-library-card').filter({ hasText: 'Cita' }).click();
await page.waitForTimeout(900);
check('custom block added', (await page.locator('main > [data-hbg-custom="true"]').count()) === 1);
check('custom block selected', (await page.locator('main > .hbg-selected[data-hbg-custom="true"]').count()) === 1);

// Move it up via toolbar.
const customBlock = page.locator('main > [data-hbg-custom="true"]');
const orderBefore = await customBlock.evaluate((node) => node.style.order);
await page.locator('.hbg-block-action[aria-label="Mover arriba"]').click();
await page.waitForTimeout(450);
const orderAfter = await customBlock.evaluate((node) => node.style.order);
check('block reordered', orderBefore !== orderAfter, JSON.stringify({ orderBefore, orderAfter }));

// Templates panel.
await page.locator('.hbg-tool-button[title="Editar header y footer"]').click();
await page.waitForTimeout(250);
check('templates panel', (await page.locator('.hbg-select-row').count()) >= 2);
await page.locator('.hbg-select-row').filter({ hasText: 'Footer' }).click();
await page.waitForTimeout(250);
check('footer selected', (await page.locator('.site-footer.hbg-selected').count()) === 1);
await page.locator('.hbg-icon-button[aria-label="Cerrar panel"]').click();

// Save, reload, verify persistence.
await page.locator('.hbg-save-button').click();
await page.waitForTimeout(400);
check('saved toast', await page.locator('.hbg-toast').isVisible());
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(500);
check('colour persisted', (await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--paper').trim())) === '#f3eee5');
check('custom block persisted', (await page.locator('main > [data-hbg-custom="true"]').count()) === 1);
check('text persisted', (await page.locator('main h1').first().textContent()).includes('prueba'));
check('editor disabled overrides hidden settings?', (await page.locator('body.hbg-editing').count()) === 0);

// Preview.
await page.locator('.header-editor-button').click();
await page.waitForTimeout(250);
await page.locator('.hbg-tool-button[title="Previsualizar página"]').click();
await page.waitForTimeout(700);
check('preview visible', await page.locator('.hbg-preview').isVisible());
check('preview iframe has src', ((await page.locator('.hbg-preview iframe').getAttribute('src')) || '').includes('hbg_preview=1'));
check('preview iframe loaded', (await page.locator('.hbg-preview iframe').count()) === 1);
await page.screenshot({ path: '/tmp/opencode/hbg/editor-04-preview.png', fullPage: false });
await page.locator('.hbg-preview-close').click();
await page.waitForTimeout(250);
check('preview closed', (await page.locator('.hbg-preview').count()) === 0);

// Zoom.
await page.locator('.hbg-zoom-button[aria-label="Acercar"]').first().click();
await page.waitForTimeout(150);
check('zoom changed', (await page.locator('.hbg-zoom span').first().textContent()).trim() === '110%');

// HTML dialog.
await page.locator('.hbg-tool-button[title="Más opciones"]').click();
await page.waitForTimeout(150);
await page.getByRole('button', { name: /Añadir HTML personalizado/ }).click();
await page.waitForTimeout(200);
check('html dialog visible', await page.locator('.hbg-dialog').isVisible());
await page.locator('.hbg-code-input').fill('<section class="container section hbg-custom-block"><p class="eyebrow">Test</p><h2>Bloque HTML de prueba</h2></section>');
await page.getByRole('button', { name: 'Insertar bloque' }).click();
await page.waitForTimeout(400);
check('html block inserted', (await page.locator('main > [data-hbg-custom="true"]').count()) === 2);

// Clean test changes.
await page.locator('.hbg-tool-button[title="Más opciones"]').click();
page.once('dialog', (dialog) => dialog.accept());
await page.getByRole('button', { name: /Restablecer todo el sitio/ }).click();
await page.waitForTimeout(1000);
check('reset cleared edits', (await page.locator('main > [data-hbg-custom="true"]').count()) === 0);

// Mobile editor access.
const mobile = await context.newPage();
await mobile.setViewportSize({ width: 390, height: 844 });
await mobile.goto(`${base}/`, { waitUntil: 'networkidle' });
await mobile.locator('.mobile-toggle').click();
await mobile.waitForTimeout(300);
check('mobile editor button visible', await mobile.locator('.mobile-editor-button').isVisible());
await mobile.screenshot({ path: '/tmp/opencode/hbg/editor-05-mobile.png' });

console.log(`\n${results.length} checks · ${results.filter((r) => !r.ok).length} failed`);
if (errors.length) {
  console.log('Console errors:');
  errors.forEach((error) => console.log(error));
}
await browser.close();
