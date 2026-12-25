import { createMount, h } from '../lib/ui.js';
import { getLang, setLang, t } from '../lib/i18n.js';
import { LANGUAGES, languageFor } from '../i18n/languages.js';
import { getEditorState, toggleEditor } from '../editor/state.js';
import { getRoute, href } from '../lib/router.js';
import { propertyLinks } from '../data/site.js';
import { asset } from '../lib/asset.js';
import ThemeToggle from './ThemeToggle.js';

const PROPERTY_PATHS = ['/propiedades', '/rentas', '/todas-las-casas'];
const PROPERTY_SECTION_KEY = 'hbg-property-section';
const PROPERTY_KEY_BY_PATH = {
  '/propiedades': 'featured',
  '/rentas': 'rentals',
  '/todas-las-casas': 'allHomes',
};
const PROPERTY_KEYS = ['featured', 'rentals', 'allHomes'];

/** Lee la última sección de propiedades visitada desde localStorage. */
function readPropertySection() {
  try {
    const value = window.localStorage.getItem(PROPERTY_SECTION_KEY);
    return PROPERTY_KEYS.includes(value) ? value : '';
  } catch {
    return '';
  }
}

/** Guarda en localStorage la sección de propiedades activa. */
function writePropertySection(key) {
  try {
    window.localStorage.setItem(PROPERTY_SECTION_KEY, key);
  } catch {
    /* almacenamiento no disponible */
  }
}

/** Normaliza la ruta eliminando barras finales sobrantes. */
function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

/** Indica si un enlace corresponde a la ruta actual (exacta o por prefijo). */
function isActive(pathname, to, end = false) {
  if (end) return pathname === to;
  return pathname === to || pathname.startsWith(`${to}/`);
}

/**
 * Crea el encabezado del sitio con navegación, selector de idioma, cambio de
 * tema, botón del editor y menú móvil; gestiona el indicador animado de la
 * ruta activa.
 * @param {Element} container Contenedor donde se renderiza el header.
 * @returns {object} API con render, closeMenu y destroy.
 */
export function createHeader(container) {
  const mount = createMount(container);
  let open = false;
  let localeOpen = false;
  let indicatorFrame = 0;
  let indicatorReady = false;
  let observedNav = null;
  const resizeObserver =
    typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => scheduleIndicator());

  /** Coloca el indicador deslizante debajo del enlace activo de la navegación. */
  function positionIndicator() {
    indicatorFrame = 0;
    const header = container.querySelector('.site-header');
    const nav = header?.querySelector('.site-nav');
    const indicator = header?.querySelector('.site-nav-indicator');
    if (!nav || !indicator) return;

    const activeLink = nav.querySelector(
      ':scope > a.is-current, :scope > .site-nav-dropdown > a.is-current'
    );
    const navStyle = window.getComputedStyle(nav);
    if (
      !activeLink ||
      navStyle.display === 'none' ||
      navStyle.visibility === 'hidden' ||
      nav.getBoundingClientRect().width === 0
    ) {
      indicator.classList.remove('is-visible');
      return;
    }

    const navRect = nav.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    if (!linkRect.width) {
      indicator.classList.remove('is-visible');
      return;
    }

    if (!indicatorReady) indicator.style.transition = 'none';
    indicator.style.width = `${linkRect.width}px`;
    indicator.style.transform = `translate3d(${linkRect.left - navRect.left}px, 0, 0)`;
    indicator.style.bottom = `${Math.max(0, navRect.bottom - linkRect.bottom)}px`;
    indicator.classList.add('is-visible');

    if (!indicatorReady) {
      indicatorReady = true;
      window.requestAnimationFrame(() => {
        indicator.style.transition = '';
      });
    }
  }

  /** Programa en el siguiente frame el reposicionamiento del indicador. */
  function scheduleIndicator() {
    if (indicatorFrame) return;
    indicatorFrame = window.requestAnimationFrame(positionIndicator);
  }

  /** Observa cambios de tamaño de la navegación para recalcular el indicador. */
  function observeNav() {
    if (!resizeObserver) return;
    const nav = container.querySelector('.site-nav');
    if (nav === observedNav) return;
    if (observedNav) resizeObserver.unobserve(observedNav);
    observedNav = nav;
    if (nav) resizeObserver.observe(nav);
  }

  /** Cierra el menú móvil y restaura el desplazamiento de la página. */
  const closeMenu = () => {
    if (!open) return;
    open = false;
    localeOpen = false;
    document.body.style.overflow = '';
    render();
  };

  /** Abre o cierra el menú móvil bloqueando o liberando el scroll del body. */
  const setMenuOpen = (value) => {
    open = value;
    document.body.style.overflow = open ? 'hidden' : '';
    render();
  };

  /**
   * Genera el selector de idioma: muestra el código del idioma activo con una
   * flecha hacia abajo y despliega el resto de idiomas disponibles.
   * @param {string} [className] Clase adicional para la variante móvil.
   * @returns {object} Nodo virtual del selector.
   */
  const localeSwitch = (className = '') => {
    const current = languageFor(getLang());
    return h(
      'div',
      {
        class: `locale-switch ${className}`.trim(),
        'data-hbg-ui': '',
      },
      h(
        'button',
        {
          type: 'button',
          class: 'locale-trigger',
          'aria-haspopup': 'listbox',
          'aria-expanded': localeOpen ? 'true' : 'false',
          'aria-label': `${t().nav.language}: ${current.name}`,
          lang: current.htmlLang,
          onClick: (event) => {
            event.stopPropagation();
            localeOpen = !localeOpen;
            render();
          },
        },
        h('span', { class: 'locale-trigger-code' }, current.label),
        h('span', { class: 'locale-trigger-chevron', 'aria-hidden': 'true' },
          h('svg', {
            viewBox: '0 0 12 8',
            width: 10,
            height: 7,
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': 1.6,
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            'aria-hidden': 'true',
            focusable: 'false',
            html: '<path d="M1 1.5 6 6.5 11 1.5" />',
          })
        )
      ),
      localeOpen
        ? h(
            'div',
            {
              class: 'locale-menu',
              role: 'listbox',
              'aria-label': t().nav.language,
              onClick: (event) => event.stopPropagation(),
            },
            LANGUAGES.map((language) =>
              h(
                'button',
                {
                  key: language.code,
                  type: 'button',
                  role: 'option',
                  class: `locale-option ${language.code === current.code ? 'is-active' : ''}`.trim(),
                  lang: language.htmlLang,
                  'data-lang': language.code,
                  'aria-selected': language.code === current.code ? 'true' : 'false',
                  onClick: () => {
                    localeOpen = false;
                    if (language.code === current.code) {
                      render();
                      return;
                    }
                    setLang(language.code);
                  },
                },
                h('span', { class: 'locale-option-code' }, language.label),
                h('span', { class: 'locale-option-name' }, language.name)
              )
            )
          )
        : null
    );
  };

  /** Crea un enlace de navegación marcado como activo según la ruta actual. */
  const navLink = (to, label, { end = false, className = '', onClick } = {}) => {
    const route = getRoute();
    const active = isActive(normalizePath(route.pathname), to, end);
    return h(
      'a',
      {
        href: href(to),
        class: `${active ? 'is-current' : ''} ${className}`.trim(),
        'aria-current': active ? 'page' : null,
        onClick,
      },
      label
    );
  };

  /** Construye el nodo completo del encabezado según ruta, idioma y estado del menú. */
  function build() {
    const route = getRoute();
    const pathname = normalizePath(route.pathname);
    const editor = getEditorState();
    const isHome = pathname === '/';
    const propertiesActive = PROPERTY_PATHS.some((path) => isActive(pathname, path));
    const isPreview = new URLSearchParams(route.search).has('hbg_preview');
    const routePropertyKey = PROPERTY_KEY_BY_PATH[pathname];
    if (routePropertyKey) writePropertySection(routePropertyKey);
    const propertySectionKey = routePropertyKey || readPropertySection() || 'properties';
    const propertyLabel = t().nav[propertySectionKey] || t().nav.properties;

    return h(
      'header',
      {
        class: `site-header ${isHome && !open ? 'is-overlay' : ''} ${open ? 'is-menu-open' : ''}`.trim(),
        'data-editor-template': 'header',
      },
      h(
        'a',
        {
          class: 'site-logo',
          href: href('/'),
          'aria-label': `Guiomar Olea — ${t().nav.home}`,
        },
        h('img', {
          src: asset('/branding/guiomar-olea.svg'),
          alt: 'Guiomar Olea',
          width: '92',
          height: '64',
        })
      ),
      h(
        'nav',
        { class: 'site-nav', 'aria-label': t().nav.mainNav },
        navLink('/', t().nav.home, { end: true }),
        h(
          'div',
          { class: `site-nav-dropdown ${propertiesActive ? 'is-active' : ''}`.trim() },
          h(
            'a',
            {
              href: href('/propiedades'),
              class: propertiesActive ? 'is-current' : '',
              'aria-haspopup': 'true',
              'data-hbg-dynamic': '',
            },
            propertyLabel,
            ' ',
            h('span', { 'aria-hidden': 'true' }, '⌄')
          ),
          h(
            'div',
            { class: 'site-nav-submenu' },
            propertyLinks.map((item) =>
              h('a', { key: item.key, href: href(item.to) }, t().nav[item.key])
            )
          )
        ),
        navLink('/journal', t().nav.journal),
        navLink('/conoceme', t().nav.about),
        navLink('/contacto', t().nav.contact),
        h('span', { class: 'site-nav-indicator', 'aria-hidden': 'true' })
      ),
      h(
        'div',
        { class: 'site-header-actions' },
        localeSwitch(),
        h(
          'a',
          { class: 'header-inquire', href: href('/contacto'), 'data-hbg-no-edit': '' },
          h('span', { class: 'header-inquire-label' }, t().nav.inquire),
          h('span', { class: 'header-inquire-arrow', 'aria-hidden': 'true' }, '→')
        ),
        isPreview ? null : ThemeToggle(),
        isPreview
          ? null
          : h(
              'button',
              {
                type: 'button',
                class: `header-editor-button ${editor.enabled ? 'is-active' : ''}`.trim(),
                title: editor.enabled ? 'Cerrar editor de páginas' : 'Editar página',
                'aria-label': editor.enabled ? 'Cerrar editor de páginas' : 'Editar página',
                'aria-pressed': editor.enabled ? 'true' : 'false',
                'data-hbg-ui': '',
                onClick: toggleEditor,
              },
              h('span', { 'aria-hidden': 'true' }, '</>')
            )
      ),
      h(
        'button',
        {
          type: 'button',
          class: `mobile-toggle ${open ? 'is-open' : ''}`.trim(),
          'aria-expanded': open ? 'true' : 'false',
          'aria-controls': 'mobile-navigation',
          'aria-label': open ? t().nav.closeMenu : t().nav.openMenu,
          'data-hbg-no-edit': '',
          onClick: () => setMenuOpen(!open),
        },
        h('span'),
        h('span'),
        h('span')
      ),
      open
        ? h(
            'div',
            { class: 'mobile-panel', id: 'mobile-navigation' },
            h(
              'button',
              {
                type: 'button',
                class: 'mobile-panel-close',
                'aria-label': t().nav.closeMenu,
                'data-hbg-ui': '',
                onClick: closeMenu,
              },
              h('span'),
              h('span'),
              h('span')
            ),
            h(
              'nav',
              { 'aria-label': t().nav.mainNav },
              navLink('/', t().nav.home, { end: true, onClick: closeMenu }),
              h('p', { class: 'mobile-label', 'data-hbg-dynamic': '' }, propertyLabel),
              h(
                'div',
                { class: 'mobile-sublinks' },
                propertyLinks.map((item) =>
                  h(
                    'a',
                    {
                      key: item.key,
                      class: 'mobile-sublink',
                      href: href(item.to),
                      onClick: closeMenu,
                    },
                    t().nav[item.key]
                  )
                )
              ),
              navLink('/journal', t().nav.journal, { onClick: closeMenu }),
              navLink('/conoceme', t().nav.about, { onClick: closeMenu }),
              navLink('/contacto', t().nav.contact, { onClick: closeMenu })
            ),
            h(
              'div',
              { class: 'mobile-panel-footer' },
              localeSwitch('locale-switch--mobile'),
              isPreview ? null : ThemeToggle({ variant: 'menu' }),
              h(
                'a',
                { class: 'solid-link', href: href('/contacto'), onClick: closeMenu },
                t().nav.inquire
              ),
              isPreview
                ? null
                : h(
                    'button',
                    {
                      type: 'button',
                      class: `solid-link mobile-editor-button ${editor.enabled ? 'is-active' : ''}`.trim(),
                      'data-hbg-ui': '',
                      onClick: () => {
                        closeMenu();
                        toggleEditor();
                      },
                    },
                    h('span', { 'aria-hidden': 'true' }, '</>'),
                    ' ',
                    editor.enabled ? 'Cerrar editor' : 'Editar página'
                  )
            )
          )
        : null
    );
  }

  /** Repinta el encabezado y actualiza observadores e indicador. */
  function render() {
    mount.update(build());
    const header = container.querySelector('.site-header');
    if (header) header.classList.toggle('is-menu-open', open);
    observeNav();
    scheduleIndicator();
  }

  /** Cierra el menú móvil o el selector de idioma al pulsar Escape. */
  const onKeyDown = (event) => {
    if (event.key !== 'Escape') return;
    if (localeOpen) {
      localeOpen = false;
      render();
      return;
    }
    if (open) closeMenu();
  };
  /** Cierra el selector de idioma al pulsar fuera de él. */
  const onDocumentClick = (event) => {
    if (!localeOpen) return;
    if (event.target instanceof Element && event.target.closest('.locale-switch')) return;
    localeOpen = false;
    render();
  };
  /** Recalcula el indicador cuando cambia el tamaño de la ventana. */
  const onResize = () => scheduleIndicator();
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('click', onDocumentClick);
  window.addEventListener('resize', onResize);
  document.fonts?.ready?.then(scheduleIndicator);

  render();

  return {
    render,
    closeMenu,
    /** Quita listeners, cancela frames y limpia el montaje del header. */
    destroy() {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onDocumentClick);
      window.removeEventListener('resize', onResize);
      if (indicatorFrame) window.cancelAnimationFrame(indicatorFrame);
      resizeObserver?.disconnect();
      document.body.style.overflow = '';
      mount.clear();
    },
  };
}
