import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const html = await readFile(process.argv[2] || new URL('../../Casa Santos.html', import.meta.url), 'utf8');
const start = html.lastIndexOf('<script>');
const end = html.lastIndexOf('</script>');
if (start < 0 || end <= start || !html.includes('const ASSETS=') || !html.includes('<footer>')) {
  throw Error('A visita não contém o modelo ou o rodapé esperado.');
}
if (/file:\/\/\/|\/Users\/|127\.0\.0\.1:/.test(html)) throw Error('A visita contém referências locais.');

// O mesmo modelo e a mesma música do ficheiro local. Mostrar o ecrã de abertura durante a transferência.
const model = html.slice(start + '<script>'.length, end);
const version = createHash('sha256').update(model).digest('hex').slice(0, 12);
const page = html.slice(0, start) + '<script defer src="assets/casa-3d.js?v=' + version + '"></script>' + html.slice(end+9);
const css = `
#studies{display:inline-block;pointer-events:auto;font:500 12px/1.35 var(--sans);color:inherit;text-underline-offset:3px;text-decoration-color:#fff7;opacity:.85;padding:5px 0;margin:0 0 7px 2px}
.walk #studies{text-shadow:0 1px 5px #1c170f,0 1px 10px #1c170f9c}
#studies:hover,#studies:focus-visible{opacity:1;text-decoration-color:currentColor}
@media(min-width:831px) and (min-height:531px){
 #studies{position:fixed;left:calc(var(--pad) + 55px);top:calc(max(env(safe-area-inset-top),27px) + 52px);margin:0}
}
@media(min-width:1001px) and (max-width:1150px){#studies{left:calc(var(--pad) + 46px)}}
@media(max-width:1000px){#studies{left:var(--pad)}}
@media(max-width:830px),(max-height:530px){#studies{font-size:11px}}
`;
const index = page.replace('</style>',css + '</style>\n<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">')
 .replace('<footer>\n <div>', '<footer>\n <div>\n <a id="studies" href="estudos.html">Estudos anteriores</a>');
if (!index.includes('id="studies"')) throw Error('Verificar a ligação aos estudos.');
await writeFile(new URL('assets/casa-3d.js', root), model);
await writeFile(new URL('index.html', root), index);
