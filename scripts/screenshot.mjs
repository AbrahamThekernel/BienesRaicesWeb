/**
 * Utilidad de capturas: recibe páginas como "ruta::nombre[::desktop|mobile]" y guarda
 * pantallas completas en /tmp/opencode/hbg con los errores de consola detectados.
 */
import { chromium } from 'playwright';

const pages = process.argv.slice(2);
const browser = await chromium.launch();

/**
 * Desplaza la página en pasos para activar animaciones perezosas y vuelve arriba.
 * @param {import('playwright').Page} page Página a recorrer.
 */
async function autoScroll(page) {
  await page.evaluate(async () => {
    /** Espera el número de milisegundos indicado. */
    const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const step = Math.floor(window.innerHeight * 0.6);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await delay(180);
    }
    window.scrollTo(0, 0);
    await delay(500);
  });
}

/**
 * Abre la ruta indicada, hace scroll, espera y guarda una captura de página completa.
 * @param {string} path Ruta relativa del sitio.
 * @param {string} name Nombre base del archivo de salida.
 * @param {{ width: number, height: number }} viewport Tamaño de la página.
 */
async function shoot(path, name, viewport) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`http://127.0.0.1:5173${path}`, { waitUntil: 'networkidle' });
  await autoScroll(page);
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `/tmp/opencode/hbg/${name}.png`, fullPage: true });
  console.log(name, await page.title(), errors.length ? `ERRORS: ${errors.join(' | ')}` : 'ok');
  await page.close();
}

for (const item of pages) {
  const [path, name, mode = 'desktop'] = item.split('::');
  const viewport = mode === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 };
  await shoot(path, name, viewport);
}

await browser.close();
