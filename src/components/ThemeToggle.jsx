import { useLang } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />
    </svg>
  );
}

export default function ThemeToggle({ variant = 'icon' }) {
  const { t } = useLang();
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? t.nav.lightMode : t.nav.darkMode;
  const isMenu = variant === 'menu';

  return (
    <button
      type="button"
      className={`theme-toggle ${isMenu ? 'theme-toggle--menu' : ''}`.trim()}
      title={label}
      aria-label={label}
      aria-pressed={isDark}
      data-hbg-ui
      onClick={toggleTheme}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
      {isMenu && <span>{label}</span>}
    </button>
  );
}
