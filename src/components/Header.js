import { createMount, h } from '../lib/ui.js';
import { getLang, setLang, t } from '../lib/i18n.js';
import { getEditorState, toggleEditor } from '../editor/state.js';
import { getRoute, href } from '../lib/router.js';
import { propertyLinks } from '../data/site.js';
import { asset } from '../lib/asset.js';
import ThemeToggle from './ThemeToggle.js';

const PROPERTY_PATHS = ['/propiedades', '/rentas', '/todas-las-casas'];

function isActive(pathname, to, end = false) {
  if (end) return pathname === to;
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function createHeader(container) {
  const mount = createMount(container);
  let open = false;

  const closeMenu = () => {
    if (!open) return;
    open = false;
    document.body.style.overflow = '';
    render();
  };

  const setMenuOpen = (value) => {
    open = value;
    document.body.style.overflow = open ? 'hidden' : '';
    render();
  };

  const localeSwitch = (className = '') =>
    h(
      'div',
      {
        class: `locale-switch ${className}`.trim(),
        role: 'group',
        'aria-label': t().nav.language,
        'data-hbg-ui': '',
      },
      h(
        'button',
        {
          type: 'button',
          lang: 'en',
          class: getLang() === 'en' ? 'is-active' : '',
          'aria-pressed': getLang() === 'en' ? 'true' : 'false',
          onClick: () => setLang('en'),
        },
        'EN'
      ),
      h('span', { 'aria-hidden': 'true' }, '/'),
      h(
        'button',
        {
          type: 'button',
          lang: 'es-MX',
          class: getLang() === 'es' ? 'is-active' : '',
          'aria-pressed': getLang() === 'es' ? 'true' : 'false',
          onClick: () => setLang('es'),
        },
        'ES'
      )
    );

  const navLink = (to, label, { end = false, className = '', onClick } = {}) => {
    const route = getRoute();
    const active = isActive(route.pathname, to, end);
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

  function build() {
    const route = getRoute();
    const editor = getEditorState();
    const isHome = route.pathname === '/';
    const propertiesActive = PROPERTY_PATHS.some((path) => route.pathname.startsWith(path));
    const isPreview = new URLSearchParams(route.search).has('hbg_preview');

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
            },
            t().nav.properties,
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
        navLink('/contacto', t().nav.contact)
      ),
      h(
        'div',
        { class: 'site-header-actions' },
        localeSwitch(),
        h('a', { class: 'header-inquire', href: href('/contacto') }, t().nav.inquire),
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
              'nav',
              { 'aria-label': t().nav.mainNav },
              navLink('/', t().nav.home, { end: true, onClick: closeMenu }),
              h('p', { class: 'mobile-label' }, t().nav.properties),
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

  function render() {
    mount.update(build());
    const header = container.querySelector('.site-header');
    if (header) header.classList.toggle('is-menu-open', open);
  }

  const onKeyDown = (event) => {
    if (event.key === 'Escape' && open) closeMenu();
  };
  document.addEventListener('keydown', onKeyDown);

  render();

  return {
    render,
    closeMenu,
    destroy() {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      mount.clear();
    },
  };
}
