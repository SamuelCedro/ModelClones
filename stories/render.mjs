/**
 * Gera as prévias PNG dos 4 modelos.
 *
 * Usa a mesma função de exportação do botão da página (window.__render),
 * então o que sai daqui é exatamente o que o usuário baixa.
 *
 *   node render.mjs [url] [pasta-de-saida]
 *   node render.mjs file:///caminho/stories/index.html ./preview
 */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui  = dirname(fileURLToPath(import.meta.url));
const url   = process.argv[2] || pathToFileURL(join(aqui, 'index.html')).href;
const saida = process.argv[3] || join(aqui, 'preview');
mkdirSync(saida, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1 });
page.on('console', m => m.type() === 'error' && console.error('  [página]', m.text()));

await page.goto(url, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);

for (const [id, nome] of [['s1', '1-pra-fazer'], ['s2', '2-aqui-no-arapoanga'],
                          ['s3', '3-eu-to-com'],  ['s4', '4-passei-no-arapoanga']]) {
  for (const moldura of [false, true]) {
    const b64 = await page.evaluate(async ([id, moldura]) => {
      const canvas = await window.__render(document.getElementById(id), moldura);
      return canvas.toDataURL('image/png').split(',')[1];
    }, [id, moldura]);
    const arq = join(saida, `story-${nome}${moldura ? '-moldura' : ''}.png`);
    writeFileSync(arq, Buffer.from(b64, 'base64'));
    console.log('✓', arq);
  }
}

await browser.close();
