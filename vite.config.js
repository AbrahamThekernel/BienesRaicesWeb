import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const repository = process.env.GITHUB_REPOSITORY?.split('/')[1];
const isUserPage = repository?.endsWith('.github.io');

// En GitHub Actions usa automáticamente /<repo>/ para project pages.
// VITE_BASE_PATH permite sobrescribirlo (por ejemplo, con un dominio propio).
const base =
  process.env.VITE_BASE_PATH ??
  (process.env.GITHUB_ACTIONS === 'true' && repository && !isUserPage
    ? `/${repository}/`
    : '/');

export default defineConfig({
  plugins: [react()],
  base,
  server: {
    port: 5173,
    open: false,
  },
});
