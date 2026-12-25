/**
 * QA de la landing: comprueba menú móvil, filtros/moneda/búsqueda, lightbox de galería,
 * formulario de contacto, newsletter, buscador de home, cambio de idioma, imágenes y
 * página 404; recopila errores de consola y fallos.
 */
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:5173';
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
    console.log(`  ok  ${name}`);
  } else {
    issues.push(`${name}${detail ? ` :: ${detail}` : ''}`);
    console.log(`FAIL  ${name}${detail ? ` :: ${detail}` : ''}`);
  }
}

/**
 * Abre una página nueva con el viewport indicado y escucha errores de consola y página.
 * @param {{ width: number, height: number }} [viewport] Tamaño de la ventana.
 * @returns {Promise<import('playwright').Page>} Página lista para usar.
 */
async function newPage(viewport = { width: 1280, height: 900 }) {
  const page = await browser.newPage({ viewport });
  page.on('console', (msg) => {
    if (msg.type() === 'error') issues.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => issues.push(`pageerror: ${err.message}`));
  return page;
}

/* ---------- Mobile menu ---------- */
{
  const page = await newPage({ width: 390, height: 844 });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  const toggle = page.locator('.mobile-toggle');
  check('mobile toggle visible', await toggle.isVisible());
  await toggle.click();
  const panel = page.locator('.mobile-panel');
  check('mobile menu opens', await panel.isVisible());
  await page.screenshot({ path: '/tmp/opencode/hbg/menu-mobile.png' });
  await panel.getByRole('link', { name: 'Rentas' }).click();
  await page.waitForURL('**/rentas');
  check('mobile menu link navigates', page.url().endsWith('/rentas'));
  check('mobile menu closes on navigation', (await page.locator('.mobile-panel').count()) === 0);
  await page.close();
}

/* ---------- Filters, currency and search ---------- */
{
  const page = await newPage();
  await page.goto(`${base}/propiedades`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const cardsBefore = await page.locator('.site-card').count();
  check('featured listings render', cardsBefore === 12, `${cardsBefore} cards`);

  await page.locator('.filter-toggle').click();
  check('filter panel opens', await page.locator('#filter-panel').isVisible());

  await page.selectOption('#listing-currency', 'USD');
  await page.waitForTimeout(200);
  const usdText = await page.locator('.site-card .site-card-price').first().innerText();
  check('currency switch shows USD', usdText.includes('USD'), usdText);

  await page.fill('#listing-search', 'Quetzal');
  await page.waitForTimeout(300);
  const filteredCount = await page.locator('.site-card').count();
  check('search filters to one home', filteredCount === 1, `${filteredCount} cards`);
  const countCopy = await page.locator('.filter-count').innerText();
  check('result count updates', countCopy.trim().startsWith('1'), countCopy);

  await page.locator('.filter-reset').click();
  await page.waitForTimeout(300);
  const resetCount = await page.locator('.site-card').count();
  check('reset restores listings', resetCount === cardsBefore, `${resetCount} cards`);
  await page.screenshot({ path: '/tmp/opencode/hbg/qa-filters.png' });
  await page.close();
}

/* ---------- Gallery lightbox ---------- */
{
  const page = await newPage();
  await page.goto(`${base}/propiedades/casa-de-la-canal`, { waitUntil: 'networkidle' });
  await page.locator('.gallery-item').first().click();
  const dialog = page.locator('.lightbox');
  check('lightbox opens', await dialog.isVisible());
  const caption = page.locator('.lightbox-figure figcaption');
  check('lightbox starts at first image', (await caption.innerText()).trim() === '1 / 8');
  await page.keyboard.press('ArrowRight');
  check('lightbox advances with keyboard', (await caption.innerText()).trim() === '2 / 8');
  await page.locator('.lightbox-arrow--next').click();
  check('lightbox advances with arrow', (await caption.innerText()).trim() === '3 / 8');
  await page.screenshot({ path: '/tmp/opencode/hbg/qa-lightbox.png' });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  check('lightbox closes with Escape', (await page.locator('.lightbox').count()) === 0);
  await page.close();
}

/* ---------- Contact form validation and success ---------- */
{
  const page = await newPage();
  await page.goto(`${base}/contacto`, { waitUntil: 'networkidle' });
  await page.locator('.contact-form-card button[type="submit"]').click();
  const alerts = await page.locator('.form-error').count();
  check('empty contact form shows three errors', alerts === 3, `${alerts} errors`);
  await page.fill('#contact-name', 'Ana Torres');
  await page.fill('#contact-email', 'correo-invalido');
  await page.fill('#contact-message', 'Busco una casa con patio en el Centro.');
  await page.locator('.contact-form-card button[type="submit"]').click();
  const emailError = await page.locator('#contact-email-error').innerText();
  check('invalid email is rejected', emailError.length > 0);
  await page.fill('#contact-email', 'ana@example.com');
  await page.locator('.contact-form-card button[type="submit"]').click();
  await page.waitForTimeout(250);
  const success = page.locator('.form-success');
  check('valid contact form shows success', await success.isVisible());
  check(
    'success message personalizes the name',
    (await success.innerText()).includes('Ana'),
    await success.innerText()
  );
  await page.screenshot({ path: '/tmp/opencode/hbg/qa-contact-success.png' });
  await page.close();
}

/* ---------- Newsletter ---------- */
{
  const page = await newPage();
  await page.goto(`${base}/journal`, { waitUntil: 'networkidle' });
  await page.locator('#newsletter-email').fill('no-es-correo');
  await page.locator('.newsletter-form button[type="submit"]').click();
  check('newsletter validates email', await page.locator('#newsletter-error').isVisible());
  await page.locator('#newsletter-email').fill('lector@example.com');
  await page.locator('.newsletter-form button[type="submit"]').click();
  check('newsletter success state', await page.locator('.newsletter-form-wrap .form-success').isVisible());
  await page.close();
}

/* ---------- Home search ---------- */
{
  const page = await newPage();
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.locator('.home-search-field--query input').fill('Balcones');
  await page.locator('.home-search-form button[type="submit"]').click();
  await page.waitForURL('**/todas-las-casas?q=Balcones');
  check('home search opens filtered inventory', page.url().includes('/todas-las-casas?q=Balcones'));
  await page.waitForTimeout(300);
  check('home search query prefills', (await page.locator('#listing-search').inputValue()) === 'Balcones');
  await page.close();
}

/* ---------- Language switching and persistence ---------- */
{
  const page = await newPage();
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  const trigger = page.locator('.site-header-actions .locale-trigger');
  check('selector de idioma visible', await trigger.isVisible());
  check('código de idioma inicial ES', (await trigger.innerText()).trim().startsWith('ES'));
  check('flecha desplegable visible', await trigger.locator('.locale-trigger-chevron').isVisible());
  await trigger.click();
  const options = page.locator('.site-header-actions .locale-option');
  check('nueve opciones de idioma', (await options.count()) === 9, `${await options.count()} opciones`);
  await page.locator('.site-header-actions .locale-option[data-lang="en"]').click();
  await page.waitForTimeout(300);
  const title = await page.locator('h1').first().innerText();
  check('language switch translates home', title.includes('More than'), title);
  await page.reload({ waitUntil: 'networkidle' });
  const titleAfterReload = await page.locator('h1').first().innerText();
  check('language persists after reload', titleAfterReload.includes('More than'), titleAfterReload);
  const htmlLang = await page.locator('html').getAttribute('lang');
  check('html lang attribute updates', htmlLang === 'en', htmlLang);
  await page.screenshot({ path: '/tmp/opencode/hbg/qa-home-en.png' });
  await trigger.click();
  await page.locator('.site-header-actions .locale-option[data-lang="fr"]').click();
  await page.waitForTimeout(300);
  const titleFr = await page.locator('h1').first().innerText();
  check('third language translates home', titleFr.includes('Plus qu'), titleFr);
  await trigger.click();
  await page.locator('.site-header-actions .locale-option[data-lang="es"]').click();
  await page.waitForTimeout(200);
  await page.close();
}

/* ---------- Images and key routes ---------- */
{
  const page = await newPage();
  const routes = ['/', '/propiedades', '/rentas', '/todas-las-casas', '/journal', '/journal/rooftops-of-centro', '/conoceme', '/contacto', '/propiedades/casa-de-la-canal'];
  for (const route of routes) {
    await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
    const broken = await page.evaluate(() =>
      Array.from(document.images)
        .filter((image) => image.complete && image.naturalWidth === 0)
        .map((image) => image.getAttribute('src'))
    );
    check(`no broken images on ${route}`, broken.length === 0, broken.join(', '));
  }
  await page.goto(`${base}/ruta-inexistente`, { waitUntil: 'networkidle' });
  check('404 page renders', (await page.locator('h1').count()) === 1);
  await page.close();
}

await browser.close();
console.log(`\n${checks} checks · ${issues.length} issues`);
if (issues.length) {
  console.log(issues.join('\n'));
  process.exitCode = 1;
}
