import { h } from '../lib/ui.js';
import { t } from '../lib/i18n.js';
import { isDarkTheme, toggleTheme } from '../lib/theme.js';

/** Icono de sol usado cuando el tema oscuro está activo. */
function SunIcon() {
  return h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: '18',
      height: '18',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    h('circle', { cx: '12', cy: '12', r: '4' }),
    h('path', {
      d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41',
    })
  );
}

/** Icono de luna usado cuando el tema claro está activo. */
function MoonIcon() {
  return h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: '18',
      height: '18',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    h('path', {
      d: 'M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z',
    })
  );
}

/**
 * Botón que alterna entre tema claro y oscuro.
 * @param {object} [options]
 * @param {'icon'|'menu'} [options.variant='icon'] Variante compacta o con texto.
 * @returns {object} Nodo del botón.
 */
export default function ThemeToggle({ variant = 'icon' } = {}) {
  const dark = isDarkTheme();
  const label = dark ? t().nav.lightMode : t().nav.darkMode;
  const isMenu = variant === 'menu';

  return h(
    'button',
    {
      type: 'button',
      class: `theme-toggle ${isMenu ? 'theme-toggle--menu' : ''}`.trim(),
      title: label,
      'aria-label': label,
      'aria-pressed': dark ? 'true' : 'false',
      'data-hbg-ui': '',
      onClick: toggleTheme,
    },
    dark ? SunIcon() : MoonIcon(),
    isMenu ? h('span', null, label) : null
  );
}
