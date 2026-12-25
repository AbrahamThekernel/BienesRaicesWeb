/**
 * Prueba de arrastre del editor: edición del texto del header, creación de bloques
 * personalizados, reordenación arrastrando, persistencia tras guardar/recargar,
 * previsualización y restablecimiento del sitio.
 */
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:5173';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const errors = [];
page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
page.on('pageerror', (err) => errors.push(err.message));
const out = [];
/**
 * Registra y muestra el resultado de una comprobación individual.
 * @param {string} name Nombre de la comprobación.
 * @param {boolean} ok Resultado de la comprobación.
 * @param {string} [detail] Detalle opcional para diagnóstico.
 */
const check = (name, ok, detail = '') => {
  out.push({ name, ok: Boolean(ok) });
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ` :: ${detail}` : ''}`);
};

await page.goto(`${base}/`, { waitUntil: 'networkidle' });
await page.locator('.header-editor-button').click();
await page.waitForTimeout(300);

// Edit header text.
const headerNav = page.locator('.site-nav a').first();
await headerNav.click();
await page.waitForTimeout(200);
check('header text editable', (await headerNav.getAttribute('contenteditable')) === 'true');
await page.keyboard.press('Control+A');
await page.keyboard.type('INICIO EDITADO');
await page.keyboard.press('Escape');
await page.waitForTimeout(200);

// Add two custom blocks.
for (const label of ['Cita', 'Lista']) {
  await page.locator('.hbg-tool-button[title="Añadir bloque"]').click();
  await page.waitForTimeout(250);
  await page.locator('.hbg-library-card').filter({ hasText: label }).click();
  await page.waitForTimeout(900);
}
check('two custom blocks', (await page.locator('main > [data-hbg-custom="true"]').count()) === 2);

// Drag the selected (last) custom block onto the first base block.
const selected = page.locator('main > .hbg-selected');
const target = page.locator('main > [data-editor-block-id]').nth(3);
const dragHandle = page.locator('.hbg-block-drag');
check('drag handle present', await dragHandle.isVisible());
await dragHandle.dragTo(target);
await page.waitForTimeout(600);
const draggedOrder = await selected.evaluate((node) => node.style.order);
const targetOrder = await target.evaluate((node) => node.style.order);
check('drag produced order values', draggedOrder !== '' && targetOrder !== '', JSON.stringify({ draggedOrder, targetOrder }));
check('drag moved block before', Number(draggedOrder) < Number(targetOrder), JSON.stringify({ draggedOrder, targetOrder }));

// Header content should have been captured and persisted on save.
await page.locator('.hbg-save-button').click();
await page.waitForTimeout(400);
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(500);
check('header text persisted', (await page.locator('.site-nav a').first().textContent()).includes('EDITADO'));
check('drag persisted', (await page.locator('main > [data-hbg-custom="true"]').first().evaluate((node) => node.style.order)) !== '');

// Header content in preview? Open preview and check iframe nav text.
await page.locator('.header-editor-button').click();
await page.waitForTimeout(250);
await page.locator('.hbg-tool-button[title="Previsualizar página"]').click();
await page.waitForTimeout(900);
const frame = page.frameLocator('.hbg-preview iframe');
check('preview shows persisted header', (await frame.locator('.site-nav a').first().textContent()).includes('EDITADO'));
await page.screenshot({ path: '/tmp/opencode/hbg/editor-06-drag-preview.png' });
await page.locator('.hbg-preview-close').click();
await page.waitForTimeout(200);

// Reset all.
await page.locator('.hbg-tool-button[title="Más opciones"]').click();
page.once('dialog', (dialog) => dialog.accept());
await page.getByRole('button', { name: /Restablecer todo el sitio/ }).click();
await page.waitForTimeout(900);

console.log(`\n${out.length} checks · ${out.filter((r) => !r.ok).length} failed`);
if (errors.length) console.log('Console errors:\n' + errors.join('\n'));
await browser.close();
