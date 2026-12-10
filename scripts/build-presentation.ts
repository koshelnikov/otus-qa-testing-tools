import { readFile, writeFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';

const template = await readFile(new URL('../presentation/template.html', import.meta.url), 'utf8');
const navigation = await readFile(new URL('../presentation/navigation.ts', import.meta.url), 'utf8');
const marker = '<!-- INLINE_NAVIGATION -->';
if (template.split(marker).length !== 2) throw new Error('Expected exactly one navigation marker.');
const outputText = stripTypeScriptTypes(navigation);
let slideNumber = 0;
const html = template
  .replaceAll('<footer class="footer">', () => `<footer class="footer" data-page="${String(++slideNumber).padStart(2, '0')}">`)
  .replace(marker, () => `<script>\n${outputText.replace(/<\/script/gi, '<\\/script')}</script>`);
await writeFile(new URL('../presentation.html', import.meta.url), html, 'utf8');
console.log(`presentation.html: ${(html.match(/class="slide[ "]/g) ?? []).length} slides, standalone HTML`);
