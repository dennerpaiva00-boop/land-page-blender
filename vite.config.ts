import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STANDALONE_FILENAME = 'pulse-portable-blender.html';

function makeStandaloneUniversalPlugin(): Plugin {
  const distDir = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const rootStandalone = path.resolve(__dirname, STANDALONE_FILENAME);

  return {
    name: 'make-standalone-universal-html',
    closeBundle() {
      if (!fs.existsSync(distIndex)) return;

      let html = fs.readFileSync(distIndex, 'utf8');

      // Move inline module script before </body> as a classic script when it contains
      // no ES module syntax, ensuring reliable execution over file:// in all browsers.
      const moduleScriptRe = /<script\b[^>]*type="module"[^>]*>([\s\S]*?)<\/script>/i;
      const match = html.match(moduleScriptRe);
      if (match) {
        const js = match[1];
        const hasEsmSyntax =
          /\bimport\.meta\b/.test(js) ||
          /(^|[;}\s])import\s*[{"'*a-zA-Z]/.test(js) ||
          /\bimport\s*\(/.test(js);

        if (!hasEsmSyntax) {
          html = html.replace(moduleScriptRe, '');
          const classicScript = `<script>(function(){"use strict";\n${js}\n})();</script>`;
          html = html.replace('</body>', () => `${classicScript}\n  </body>`);
        }
      }

      fs.writeFileSync(distIndex, html, 'utf8');
      fs.writeFileSync(rootStandalone, html, 'utf8');

      // Remove unreferenced copied assets since images, fonts, and favicon are inlined.
      for (const entry of fs.readdirSync(distDir)) {
        if (entry !== 'index.html') {
          fs.rmSync(path.join(distDir, entry), { recursive: true, force: true });
        }
      }
    },
    configureServer(server) {
      server.middlewares.use(`/${STANDALONE_FILENAME}`, (_req, res) => {
        const filePath = fs.existsSync(rootStandalone) ? rootStandalone : distIndex;
        if (!fs.existsSync(filePath)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end('Standalone HTML build not found. Run npm run build first.');
          return;
        }
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${STANDALONE_FILENAME}"`
        );
        res.setHeader('Cache-Control', 'no-store');
        fs.createReadStream(filePath).pipe(res);
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile(), makeStandaloneUniversalPlugin()],
  build: {
    target: 'es2018',
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
});
