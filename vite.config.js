import { defineConfig } from 'vite';

export default defineConfig({
  preview: {
    host: '0.0.0.0',
    allowedHosts: ['nova-living-companion.onrender.com'],
  },
});
