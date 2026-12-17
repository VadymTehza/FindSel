import process from 'node:process';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import istanbul from 'vite-plugin-istanbul';

// Інструментування коду для звіту про покриття вмикається лише під час тестів
const coverage = process.env.VITE_COVERAGE === 'true';

export default defineConfig({
  plugins: [
    react(),
    coverage &&
      istanbul({
        include: ['src/**'],
        exclude: ['node_modules', 'cypress', 'src/**/*.cy.*'],
        extension: ['.js', '.jsx'],
        requireEnv: false,
      }),
  ].filter(Boolean),
});
