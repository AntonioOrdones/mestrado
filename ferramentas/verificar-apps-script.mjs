// Verifica o script do Google Apps Script (.gs) com o Biome, com as mesmas regras do
// restante do JavaScript. O Biome não reconhece a extensão .gs, então o arquivo é copiado
// para uma pasta temporária com extensão .cjs (script, não módulo) e verificado ali.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origem = path.join(raiz, 'ferramentas/apps-script/publicar-planilha-publica.gs');
const pasta = mkdtempSync(path.join(tmpdir(), 'apps-script-'));
const copia = path.join(pasta, 'publicar-planilha-publica.cjs');
copyFileSync(origem, copia);
try {
  execFileSync(path.join(raiz, 'node_modules/.bin/biome'), ['check', `--config-path=${raiz}`, copia], {
    stdio: 'inherit',
  });
} catch {
  process.exitCode = 1;
} finally {
  rmSync(pasta, { recursive: true, force: true });
}
