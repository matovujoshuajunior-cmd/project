import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // IMPORTANT: this must match your GitHub repo name exactly.
  // If your site is at https://<user>.github.io/bsrc-directory/
  // then base must be '/bsrc-directory/'.
  base: '/'bsrcmarketingagency.qzz.io'/',
});
