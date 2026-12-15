import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

function copyStaticPlugin() {
  return {
    name: 'copy-static-assets',
    closeBundle() {
      const outDir = path.resolve('dist');
      fs.mkdirSync(outDir, { recursive: true });
      for (const file of ['sw.js', 'manifest.webmanifest']) {
        if (fs.existsSync(file)) {
          fs.copyFileSync(file, path.join(outDir, file));
        }
      }
      const assetsSrc = path.resolve('assets');
      const assetsDest = path.join(outDir, 'assets');
      if (fs.existsSync(assetsSrc)) {
        fs.cpSync(assetsSrc, assetsDest, { recursive: true });
      }
    }
  };
}

export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    minify: true,
    cssMinify: true
  },
  plugins: [copyStaticPlugin()]
});
