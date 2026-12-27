import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Хуудас бүр өөрийн хаягтай тул GitHub Pages-ийн бүтэн замыг өгнө. Өөр газар байршуулбал BASE_PATH-ыг солино.
export default defineConfig(({ isPreview }) => ({
  plugins: [react()],
  base: process.env.BASE_PATH ?? '/smartger-demo/',
  appType: isPreview ? 'mpa' : 'spa'
}));
