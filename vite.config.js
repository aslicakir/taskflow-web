import { defineConfig } from 'vite';

const base = process.env.GITHUB_ACTIONS ? '/taskflow-web/' : '/';

export default defineConfig({
  base,
  esbuild: { jsx: 'automatic' },
});
