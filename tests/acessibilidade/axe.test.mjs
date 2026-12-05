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

/**
 * Página nova sem o widget do VLibras (serviço externo, vlibras.gov.br): a auditoria fica igual
 * com e sem internet e não avalia a marcação de terceiros.
 */
async function novaPagina() {
  const pagina = await navegador.newPage();
  const cdp = await pagina.createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.setBlockedURLs', { urls: ['*vlibras.gov.br*', '*cdn.jsdelivr.net/gh/spbgovbr-vlibras/*'] });
  return pagina;
}

/**
 * Serve config.js com ajustes (sem a planilha pública, ou com o CSV sintético do próprio
 * servidor), sem tocar no arquivo do repositório.
 * @param {object} pagina - Página do Puppeteer
 * @param {(config: string) => string} ajustar - Troca aplicada ao texto de config.js
 */
async function ajustarConfig(pagina, ajustar) {
  await pagina.setRequestInterception(true);
  pagina.on('request', (pedido) => {
    if (new URL(pedido.url()).pathname === '/assets/js/config.js') {
      const config = ajustar(readFileSync(path.join(RAIZ, 'assets/js/config.js'), 'utf8'));
      pedido.respond({ status: 200, contentType: TIPOS['.js'], body: config });
    } else pedido.continue();
  });
}

/** config.js sem a planilha pública: o painel mostra o aviso de configuração. */
const semPlanilha = (config) => config.replace(/\bid: '[^']*'/, "id: ''");

async function avaliar(consulta, largura, abrirDetalhes, arquivo = 'index.html', ajustar = null) {
  const pagina = await novaPagina();
  await pagina.setBypassCSP(true); // só para injetar o axe; a política da página fica valendo no uso real
  await pagina.setViewport({ width: largura, height: 900 });
  if (ajustar) await ajustarConfig(pagina, ajustar);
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
  assert.deepEqual(await avaliar('', 1440, false, 'index.html', semPlanilha), []);
});

// Barra de acessibilidade (eMAG 3.1, seções 4.2 e 4.3): alto contraste e sem animações, que
// trocam as cores e o movimento de todas as páginas
test('alto contraste e sem animações, com as tabelas abertas: nenhuma violação', async () => {
  assert.deepEqual(await avaliar('?demo=1&contraste=alto&movimento=reduzido', 1440, true), []);
  assert.deepEqual(await avaliar('?demo=1&contraste=alto', 390, true), []);
});

// Páginas auxiliares: recursos de acessibilidade, erro e as quatro páginas da documentação
// (geradas do Markdown, com tabelas e fórmulas em MathML)
const AUXILIARES = [
  'acessibilidade.html',
  '404.html',
  'metodologia.html',
  'privacidade-e-etica.html',
  'uso-de-ia.html',
  'licenca.html',
];

test('páginas auxiliares e de documentação, nos dois temas: nenhuma violação', async () => {
  for (const arquivo of AUXILIARES) {
    assert.deepEqual(await avaliar('', 1440, false, arquivo), [], arquivo);
    assert.deepEqual(await avaliar('?contraste=alto', 390, false, arquivo), [], `${arquivo} em alto contraste`);
  }
});

test('atalhos (gov.br DS v4, Skip Link): o primeiro Tab mostra o grupo inteiro no topo, com o véu', async () => {
  const pagina = await novaPagina();
  await pagina.setViewport({ width: 1280, height: 800 });
  await pagina.goto(`${base}metodologia.html`, { waitUntil: 'networkidle0' });
  const antes = await pagina.$eval('.painel-atalhos-lista', (l) => l.getBoundingClientRect().bottom);
  assert.ok(antes <= 0, 'grupo escondido acima da tela antes do foco');
  await pagina.keyboard.press('Tab');
  await new Promise((resolver) => setTimeout(resolver, 400));
  const depois = await pagina.evaluate(() => {
    const lista = document.querySelector('.painel-atalhos-lista').getBoundingClientRect();
    return {
      foco: document.activeElement.getAttribute('href'),
      topo: lista.top,
      centro: Math.round(lista.left + lista.width / 2),
      veu: getComputedStyle(document.querySelector('.painel-atalhos'), '::before').visibility,
    };
  });
  await pagina.close();
  assert.equal(depois.foco, '#conteudo', 'o primeiro item recebe o foco');
  assert.ok(depois.topo >= 0 && depois.topo <= 16, `grupo no topo (${depois.topo})`);
  assert.ok(Math.abs(depois.centro - 640) <= 2, `grupo centralizado (${depois.centro})`);
  assert.equal(depois.veu, 'visible', 'véu visível enquanto o foco está nos atalhos');
});

test('botões da barra de acessibilidade: alternância anunciada, endereço e links atualizados', async () => {
  const pagina = await novaPagina();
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
  const pagina = await novaPagina();
  await pagina.setBypassCSP(true);
  await pagina.setViewport({ width: 1440, height: 900 });
  await ajustarConfig(pagina, (config) =>
    semPlanilha(config).replace("urlPublicadaCsv: ''", "urlPublicadaCsv: 'dados/demonstracao.csv'"),
  );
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

test('VLibras: sem acesso ao serviço, a área do widget some e a página continua funcionando', async () => {
  const pagina = await novaPagina();
  const erros = [];
  pagina.on('pageerror', (e) => erros.push(e.message));
  await pagina.goto(`${base}licenca.html`, { waitUntil: 'networkidle0' });
  const estado = await pagina.evaluate(() => ({
    carregador: typeof window.PainelLibras === 'object',
    area: document.querySelectorAll('[vw]').length,
    script: document.querySelectorAll('script[src*="vlibras.gov.br"]').length,
  }));
  await pagina.close();
  assert.equal(estado.carregador, true, 'assets/js/libras.js carregado');
  assert.equal(estado.area, 0, 'sem o serviço, a área do widget é retirada');
  assert.equal(estado.script, 0, 'e o script que falhou também');
  assert.deepEqual(erros, [], 'nenhum erro de script na página');
});

// Simula o redirecionamento oficial e a inicialização automática do VLibras 7.
// A política de segurança fica ativa: bloquear o CDN faz este teste falhar.
test('VLibras: botão inicializado após o redirecionamento oficial', async () => {
  for (const arquivo of ['index.html?demo=1', 'acessibilidade.html', 'metodologia.html']) {
    const pagina = await navegador.newPage();
    try {
      await pagina.setViewport({ width: arquivo === 'metodologia.html' ? 390 : 1440, height: 900 });
      await pagina.setRequestInterception(true);
      const destino = 'https://cdn.jsdelivr.net/gh/spbgovbr-vlibras/vlibras-portal@v7.12.3/app/vlibras-plugin.js';
      pagina.on('request', (pedido) => {
        if (pedido.url() === 'https://vlibras.gov.br/app/vlibras-plugin.js') {
          pedido.respond({ status: 302, headers: { location: destino } });
        } else if (pedido.url() === destino) {
          pedido.respond({
            status: 200,
            contentType: TIPOS['.js'],
            body: `
              const raiz = document.createElement('div');
              raiz.id = 'vlibras-access-wrapper';
              const sombra = raiz.attachShadow({ mode: 'open' });
              const botao = document.createElement('button');
              botao.textContent = 'Libras';
              botao.addEventListener('click', () => raiz.dataset.active = 'true');
              sombra.appendChild(botao);
              document.body.appendChild(raiz);
              window.VLibrasWidget = { initBtn: botao };
            `,
          });
        } else pedido.continue();
      });
      await pagina.goto(base + arquivo, { waitUntil: 'domcontentloaded' });
      await pagina.waitForFunction(() => !!window.VLibrasWidget?.initBtn, { timeout: 10000 });
      const estado = await pagina.evaluate(() => {
        const botao = window.VLibrasWidget.initBtn;
        const caixa = botao.getBoundingClientRect();
        window.PainelLibras.carregar();
        botao.click();
        return {
          visivel: caixa.width > 0 && caixa.height > 0,
          ativo: document.getElementById('vlibras-access-wrapper').dataset.active,
          quantidade: document.querySelectorAll('#vlibras-access-wrapper').length,
          antigo: document.querySelectorAll('[vw]').length,
        };
      });
      assert.deepEqual(estado, { visivel: true, ativo: 'true', quantidade: 1, antigo: 0 }, arquivo);
    } finally {
      await pagina.close();
    }
  }
});
