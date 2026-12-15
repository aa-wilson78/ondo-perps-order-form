import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // CodeSandbox serves the dev server from *.csb.app; Vite blocks unknown hosts by default.
  server: { allowedHosts: ['.csb.app'] },
});
