import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useEditor } from '../context/EditorContext';
import { useLang } from '../context/LanguageContext';
import { propertyLinks } from '../data/site';
import { asset } from '../lib/asset';
import ThemeToggle from './ThemeToggle';

const propertyPaths = ['/propiedades', '/rentas', '/todas-las-casas'];

export default function Header() {
  const { lang, setLang, t } = useLang();
  const { enabled, toggleEditor } = useEditor();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const isHome = location.pathname === '/';
  const propertiesActive = propertyPaths.some((path) =>
    location.pathname.startsWith(path)
  );
  const isPreview = new URLSearchParams(location.search).has('hbg_preview');

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const localeSwitch = (className = '') => (
    <div
      className={`locale-switch ${className}`}
      role="group"
      aria-label={t.nav.language}
    >
      <button
        type="button"
        lang="en"
        className={lang === 'en' ? 'is-active' : ''}
        aria-pressed={lang === 'en'}
        onClick={() => setLang('en')}
      >
        EN
      </button>
      <span aria-hidden="true">/</span>
      <button
        type="button"
        lang="es-MX"
        className={lang === 'es' ? 'is-active' : ''}
        aria-pressed={lang === 'es'}
        onClick={() => setLang('es')}
      >
        ES
      </button>
    </div>
  );

  return (
    <header
      className={`site-header ${isHome && !open ? 'is-overlay' : ''} ${
        open ? 'is-menu-open' : ''
      }`}
      data-editor-template="header"
    >
      <Link className="site-logo" to="/" aria-label={`Guiomar Olea — ${t.nav.home}`}>
        <img
          src={asset('/branding/guiomar-olea.svg')}
          alt="Guiomar Olea"
          width="92"
          height="64"
        />
      </Link>

      <nav className="site-nav" aria-label={t.nav.mainNav}>
        <NavLink
          to="/"
          end
          className={({ isActive }) => (isActive ? 'is-current' : '')}
        >
          {t.nav.home}
        </NavLink>

        <div className={`site-nav-dropdown ${propertiesActive ? 'is-active' : ''}`}>
          <Link
            to="/propiedades"
            className={propertiesActive ? 'is-current' : ''}
            aria-haspopup="true"
          >
            {t.nav.properties} <span aria-hidden="true">⌄</span>
          </Link>
          <div className="site-nav-submenu">
            {propertyLinks.map((item) => (
              <Link key={item.key} to={item.to}>
                {t.nav[item.key]}
              </Link>
            ))}
          </div>
        </div>

        <NavLink
          to="/journal"
          className={({ isActive }) => (isActive ? 'is-current' : '')}
        >
          {t.nav.journal}
        </NavLink>
        <NavLink
          to="/conoceme"
          className={({ isActive }) => (isActive ? 'is-current' : '')}
        >
          {t.nav.about}
        </NavLink>
        <NavLink
          to="/contacto"
          className={({ isActive }) => (isActive ? 'is-current' : '')}
        >
          {t.nav.contact}
        </NavLink>
      </nav>

      <div className="site-header-actions">
        {localeSwitch()}
        <Link className="header-inquire" to="/contacto">
          {t.nav.inquire}
        </Link>
        {!isPreview && <ThemeToggle />}
        {!isPreview && (
          <button
            type="button"
            className={`header-editor-button ${enabled ? 'is-active' : ''}`}
            title={enabled ? 'Cerrar editor de páginas' : 'Editar página'}
            aria-label={enabled ? 'Cerrar editor de páginas' : 'Editar página'}
            aria-pressed={enabled}
            data-hbg-ui
            onClick={toggleEditor}
          >
            <span aria-hidden="true">&lt;/&gt;</span>
          </button>
        )}
      </div>

      <button
        type="button"
        className={`mobile-toggle ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
        onClick={() => setOpen((value) => !value)}
      >
        <span />
        <span />
        <span />
      </button>

      {open && (
        <div className="mobile-panel" id="mobile-navigation">
          <nav aria-label={t.nav.mainNav}>
            <NavLink to="/" end onClick={() => setOpen(false)}>
              {t.nav.home}
            </NavLink>
            <p className="mobile-label">{t.nav.properties}</p>
            {propertyLinks.map((item) => (
              <NavLink
                key={item.key}
                to={item.to}
                className="mobile-sublink"
                onClick={() => setOpen(false)}
              >
                {t.nav[item.key]}
              </NavLink>
            ))}
            <NavLink to="/journal" onClick={() => setOpen(false)}>
              {t.nav.journal}
            </NavLink>
            <NavLink to="/conoceme" onClick={() => setOpen(false)}>
              {t.nav.about}
            </NavLink>
            <NavLink to="/contacto" onClick={() => setOpen(false)}>
              {t.nav.contact}
            </NavLink>
          </nav>
          <div className="mobile-panel-footer">
            {localeSwitch('locale-switch--mobile')}
            {!isPreview && <ThemeToggle variant="menu" />}
            <Link
              className="solid-link"
              to="/contacto"
              onClick={() => setOpen(false)}
            >
              {t.nav.inquire}
            </Link>
            {!isPreview && (
              <button
                type="button"
                className={`solid-link mobile-editor-button ${enabled ? 'is-active' : ''}`}
                data-hbg-ui
                onClick={() => {
                  setOpen(false);
                  toggleEditor();
                }}
              >
                <span aria-hidden="true">&lt;/&gt;</span>{' '}
                {enabled ? 'Cerrar editor' : 'Editar página'}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
