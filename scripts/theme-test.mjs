/**
 * Prueba de temas claro/oscuro: persistencia, colores de fondo/footer, flechas de
 * selects, listados, menú móvil, previsualización y editor en modo oscuro.
 */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:5173';
const outDir = '/tmp/opencode/hbg';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const issues = [];
let checks = 0;

/**
 * Registra una comprobación y acumula los fallos junto con su detalle.
 * @param {string} name Nombre de la comprobación.
 * @param {boolean} condition Resultado de la comprobación.
 * @param {string} [detail] Detalle opcional para diagnóstico.
 */
function check(name, condition, detail = '') {
  checks += 1;
  if (condition) {
    console.log(`ok   ${name}`);
  } else {
    issues.push(`${name}${detail ? ` :: ${detail}` : ''}`);
    console.log(`FAIL ${name}${detail ? ` :: ${detail}` : ''}`);
  }
}

/**
 * Crea un contexto y una página nuevos, escuchando errores de consola y de página.
 * @param {{ width: number, height: number }} [viewport] Tamaño de la ventana.
 * @returns {Promise<{ context: import('playwright').BrowserContext, page: import('playwright').Page }>}
 */
async function newPage(viewport = { width: 1280, height: 900 }) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') issues.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => issues.push(`pageerror: ${err.message}`));
  return { context, page };
}

/**
 * Borra la preferencia de tema guardada y recarga la portada.
 * @param {import('playwright').Page} page Página del navegador.
 */
async function resetTheme(page) {
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.localStorage.removeItem('hbg-theme'));
  await page.reload({ waitUntil: 'networkidle' });
}

/**
 * Inspecciona el estilo de la flecha nativa de un select, incluido su color si el
 * navegador soporta `base-select`.
 * @param {import('playwright').Page} page Página del navegador.
 * @param {string} selector Selector CSS del elemento select.
 * @returns {Promise<{ supports: boolean, appearance: string, backgroundImage: string, iconColor: string } | null>}
 */
async function selectArrow(page, selector) {
  return page.evaluate((sel) => {
    const select = document.querySelector(sel);
    if (!select) return null;
    const supports = CSS.supports('appearance', 'base-select');
    const style = getComputedStyle(select);
    return {
      supports,
      appearance: style.appearance,
      backgroundImage: style.backgroundImage,
      iconColor: supports ? getComputedStyle(select, '::picker-icon').color : '',
    };
  }, selector);
}

/* ---------- Escritorio: activar, aplicar y persistir ---------- */
{
  const { context, page } = await newPage();
  await resetTheme(page);

  check('tema claro inicial', (await page.locator('html').getAttribute('data-theme')) === 'light');

  const lightArrow = await selectArrow(page, '.home-search-field select');
  check(
    'flecha del buscador en claro',
    Boolean(lightArrow) &&
      (lightArrow.supports
        ? lightArrow.appearance === 'base-select' &&
          lightArrow.backgroundImage === 'none' &&
          lightArrow.iconColor === 'rgb(0, 0, 0)'
        : lightArrow.backgroundImage !== 'none')
  );

  const toggle = page.locator('.site-header-actions .theme-toggle');
  check('botón de tema visible en escritorio', await toggle.isVisible());
  check(
    'etiqueta para activar modo oscuro',
    (await toggle.getAttribute('aria-label')) === 'Activar modo oscuro'
  );

  await toggle.click();
  await page.waitForTimeout(400);

  check('html cambia a modo oscuro', (await page.locator('html').getAttribute('data-theme')) === 'dark');
  check(
    'preferencia guardada en localStorage',
    (await page.evaluate(() => window.localStorage.getItem('hbg-theme'))) === 'dark'
  );
  check(
    'fondo del sitio oscuro',
    (await page.evaluate(() => getComputedStyle(document.body).backgroundColor)) === 'rgb(20, 16, 14)'
  );
  check(
    'footer oscuro',
    (await page.evaluate(() => getComputedStyle(document.querySelector('.site-footer')).backgroundColor)) ===
      'rgb(13, 10, 9)'
  );
  check(
    'logo invertido en oscuro',
    (await page.evaluate(() => getComputedStyle(document.querySelector('.site-logo img')).filter)) !== 'none'
  );
  check(
    'etiqueta para volver a claro',
    (await toggle.getAttribute('aria-label')) === 'Activar modo claro'
  );

  await page.screenshot({ path: `${outDir}/theme-home-dark.png`, fullPage: false });

  const darkArrow = await selectArrow(page, '.home-search-field select');
  check(
    'flecha del buscador marrón claro en oscuro',
    Boolean(darkArrow) &&
      (darkArrow.supports
        ? darkArrow.appearance === 'base-select' &&
          darkArrow.backgroundImage === 'none' &&
          darkArrow.iconColor === 'rgb(217, 168, 143)'
        : darkArrow.backgroundImage !== 'none')
  );

  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(250);
  check('el tema persiste al recargar', (await page.locator('html').getAttribute('data-theme')) === 'dark');

  await page.locator('.site-header-actions .theme-toggle').click();
  await page.waitForTimeout(400);
  check('vuelve a modo claro', (await page.locator('html').getAttribute('data-theme')) === 'light');
  check(
    'fondo claro restaurado',
    (await page.evaluate(() => getComputedStyle(document.body).backgroundColor)) === 'rgb(250, 247, 241)'
  );

  await context.close();
}

/* ---------- Listados en oscuro ---------- */
{
  const { context, page } = await newPage();
  await page.goto(`${base}/propiedades`, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.localStorage.setItem('hbg-theme', 'dark'));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  check('listados cargan en oscuro', (await page.locator('html').getAttribute('data-theme')) === 'dark');
  check(
    'campo de búsqueda oscuro',
    (await page.evaluate(() => {
      const input = document.querySelector('.filter-search');
      return input ? getComputedStyle(input).backgroundColor : '';
    })) === 'rgb(31, 26, 23)'
  );
  const filterArrow = await selectArrow(page, '.filter-bar select');
  check(
    'flecha de filtros marrón claro en oscuro',
    Boolean(filterArrow) &&
      (filterArrow.supports
        ? filterArrow.appearance === 'base-select' &&
          filterArrow.backgroundImage === 'none' &&
          filterArrow.iconColor === 'rgb(217, 168, 143)'
        : filterArrow.backgroundImage !== 'none')
  );
  await page.screenshot({ path: `${outDir}/theme-listings-dark.png`, fullPage: false });
  await context.close();
}

/* ---------- Móvil: botón dentro del menú ---------- */
{
  const { context, page } = await newPage({ width: 390, height: 844 });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.localStorage.setItem('hbg-theme', 'dark'));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(250);

  await page.locator('.mobile-toggle').click();
  const menuToggle = page.locator('.mobile-panel .theme-toggle');
  check('botón de tema visible en menú móvil', await menuToggle.isVisible());
  check('menú móvil muestra la etiqueta', (await menuToggle.textContent()).includes('Activar modo claro'));

  await menuToggle.click();
  await page.waitForTimeout(350);
  check('botón móvil cambia el tema', (await page.locator('html').getAttribute('data-theme')) === 'light');

  await page.screenshot({ path: `${outDir}/theme-menu-mobile.png`, fullPage: false });
  await context.close();
}

/* ---------- Previsualización: sin botón de tema ---------- */
{
  const { context, page } = await newPage();
  await page.goto(`${base}/?hbg_preview=1`, { waitUntil: 'networkidle' });
  check('sin botón de tema en previsualización', (await page.locator('.theme-toggle').count()) === 0);
  await context.close();
}

/* ---------- Editor en oscuro ---------- */
{
  const { context, page } = await newPage();
  await resetTheme(page);
  await page.locator('.site-header-actions .theme-toggle').click();
  await page.waitForTimeout(300);
  await page.locator('.site-header-actions .header-editor-button').click();
  await page.waitForTimeout(350);
  await page.locator('.hbg-tool-button[title="Editar estilos de la página"]').click();
  await page.waitForTimeout(350);

  check('editor visible en oscuro', await page.locator('.hbg-toolbar').isVisible());
  check(
    'barra del editor oscura',
    (await page.evaluate(() => getComputedStyle(document.querySelector('.hbg-toolbar')).backgroundColor)) ===
      'rgba(20, 16, 14, 0.97)'
  );
  check(
    'panel lateral oscuro',
    (await page.evaluate(() => getComputedStyle(document.querySelector('.hbg-sidebar')).backgroundColor)) ===
      'rgb(28, 24, 22)'
  );
  await page.screenshot({ path: `${outDir}/theme-editor-dark.png`, fullPage: false });
  await context.close();
}

await browser.close();

if (issues.length) {
  console.log(`\n${checks} checks · ${issues.length} issues`);
  issues.forEach((issue) => console.log(` - ${issue}`));
  process.exitCode = 1;
} else {
  console.log(`\n${checks} checks · 0 failed`);
}
