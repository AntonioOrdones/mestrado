// Acessibilidade automática (axe-core, regras WCAG 2.0/2.1/2.2 A e AA e boas práticas),
// como os testes "a11y" do gov.br DS v4. A avaliação manual continua necessária (eMAG):
// ver docs/acessibilidade.md.
//
// Requer o Chrome do Puppeteer (npm ci baixa) ou PUPPETEER_EXECUTABLE_PATH apontando para
// um Chromium instalado.
import assert from 'node:assert/strict';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { AxePuppeteer } from '@axe-core/puppeteer';
import puppeteer from 'puppeteer';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.csv': 'text/csv; charset=utf-8',
};
const REGRAS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

let servidor;
let navegador;
let base;

before(async () => {
  servidor = createServer((req, res) => {
    const caminho = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    const arquivo = path.join(RAIZ, caminho === '/' ? 'index.html' : caminho);
    if (!arquivo.startsWith(RAIZ) || !existsSync(arquivo) || statSync(arquivo).isDirectory()) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arquivo)] || 'application/octet-stream' });
    createReadStream(arquivo).pipe(res);
  });
  await new Promise((resolver) => {
    servidor.listen(0, '127.0.0.1', resolver);
  });
  base = `http://127.0.0.1:${servidor.address().port}/`;
  navegador = await puppeteer.launch({ args: ['--no-sandbox'] });
});

after(async () => {
  if (navegador) await navegador.close();
  if (servidor) servidor.close();
});

async function avaliar(consulta, largura, abrirDetalhes, arquivo = 'index.html') {
  const pagina = await navegador.newPage();
  await pagina.setBypassCSP(true); // só para injetar o axe; a política da página fica valendo no uso real
  await pagina.setViewport({ width: largura, height: 900 });
  await pagina.goto(base + arquivo + consulta, { waitUntil: 'networkidle0' });
  await pagina.waitForFunction(() => !document.querySelector('.painel-status.carregando'));
  if (abrirDetalhes) {
    await pagina.evaluate(() => {
      for (const d of document.querySelectorAll('details')) d.open = true;
    });
  }
  const resultado = await new AxePuppeteer(pagina).withTags(REGRAS).analyze();
  await pagina.close();
  return resultado.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`);
}

test('demonstração em tela larga, com as tabelas abertas: nenhuma violação', async () => {
  assert.deepEqual(await avaliar('?demo=1', 1440, true), []);
});

test('demonstração no celular (390 px): nenhuma violação', async () => {
  assert.deepEqual(await avaliar('?demo=1', 390, true), []);
});

test('planilha não configurada: nenhuma violação', async () => {
  assert.deepEqual(await avaliar('', 1440, false), []);
});

// Barra de acessibilidade (eMAG 3.1, seções 4.2 e 4.3): alto contraste e sem animações, que
// trocam as cores e o movimento de todas as páginas
test('alto contraste e sem animações, com as tabelas abertas: nenhuma violação', async () => {
  assert.deepEqual(await avaliar('?demo=1&contraste=alto&movimento=reduzido', 1440, true), []);
  assert.deepEqual(await avaliar('?demo=1&contraste=alto', 390, true), []);
});

test('página de recursos de acessibilidade e página de erro, nos dois temas: nenhuma violação', async () => {
  for (const arquivo of ['acessibilidade.html', '404.html']) {
    assert.deepEqual(await avaliar('', 1440, false, arquivo), [], arquivo);
    assert.deepEqual(await avaliar('?contraste=alto', 390, false, arquivo), [], `${arquivo} em alto contraste`);
  }
});

test('botões da barra de acessibilidade: alternância anunciada, endereço e links atualizados', async () => {
  const pagina = await navegador.newPage();
  await pagina.goto(`${base}index.html?demo=1`, { waitUntil: 'networkidle0' });
  const contraste = await pagina.$('[data-preferencia="contraste"]');
  assert.equal(await contraste.evaluate((b) => b.getAttribute('aria-pressed')), 'false');
  await contraste.click();
  const depois = await pagina.evaluate(() => ({
    pressionado: document.querySelector('[data-preferencia="contraste"]').getAttribute('aria-pressed'),
    raiz: document.documentElement.hasAttribute('data-alto-contraste'),
    endereco: location.search,
    link: document.querySelector('.painel-barra-acessibilidade-item.simbolo').href,
    fundo: getComputedStyle(document.body).backgroundColor,
  }));
  assert.equal(depois.pressionado, 'true');
  assert.ok(depois.raiz);
  assert.match(depois.endereco, /contraste=alto/);
  assert.match(depois.link, /acessibilidade\.html\?contraste=alto$/);
  assert.equal(depois.fundo, 'rgb(0, 0, 0)');
  await pagina.close();
});

// Leitura ao vivo simulada pelo modo intranet: config.js passa a apontar para o CSV
// sintético do próprio servidor (dados/demonstracao.csv), sem rede externa.
test('leitura ao vivo (CSV do próprio servidor): nenhuma violação, e a atualização automática pode ser pausada', async () => {
  const pagina = await navegador.newPage();
  await pagina.setBypassCSP(true);
  await pagina.setViewport({ width: 1440, height: 900 });
  await pagina.setRequestInterception(true);
  pagina.on('request', (pedido) => {
    if (new URL(pedido.url()).pathname === '/assets/js/config.js') {
      const config = readFileSync(path.join(RAIZ, 'assets/js/config.js'), 'utf8')
        .replace("urlPublicadaCsv: ''", "urlPublicadaCsv: 'dados/demonstracao.csv'")
        .replace(/\bid: '[^']*'/, "id: ''");
      pedido.respond({ status: 200, contentType: TIPOS['.js'], body: config });
    } else pedido.continue();
  });
  await pagina.goto(`${base}index.html`, { waitUntil: 'networkidle0' });
  await pagina.waitForFunction(() => document.querySelector('.painel-status.ao-vivo'));
  const botao = '[data-acao="pausar-atualizacao"]';
  assert.equal(await pagina.$eval(botao, (b) => b.hidden), false, 'o botão de pausa aparece na leitura ao vivo');
  await pagina.click(botao);
  assert.match(await pagina.$eval('#status', (s) => s.textContent), /Atualização pausada/);
  assert.match(await pagina.$eval(botao, (b) => b.textContent), /Retomar atualização automática/);
  const resultado = await new AxePuppeteer(pagina).withTags(REGRAS).analyze();
  await pagina.close();
  assert.deepEqual(
    resultado.violations.map((v) => `${v.id}: ${v.help}`),
    [],
  );
});
