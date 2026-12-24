import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const allocate = createServer();
allocate.listen(0, '127.0.0.1');
await once(allocate, 'listening');
const port = allocate.address().port;
await new Promise((r) => allocate.close(r));
const origin = 'http://127.0.0.1:' + port;
const server = spawn(
  process.execPath,
  [
    'node_modules/wrangler/bin/wrangler.js',
    'dev',
    '--local',
    '--ip',
    '127.0.0.1',
    '--port',
    String(port),
    '--inspector-port',
    '0',
  ],
  {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
    detached: process.platform !== 'win32',
  },
);
let logs = '',
  browser;
server.stdout.on('data', (s) => (logs = (logs + s).slice(-4000)));
server.stderr.on('data', (s) => (logs = (logs + s).slice(-4000)));
try {
  let ready = false;
  for (let i = 0; i < 120; i++) {
    if (server.exitCode !== null) break;
    try {
      ready = (await fetch(origin + '/build.json')).ok;
    } catch {}
    if (ready) break;
    await new Promise((r) => setTimeout(r, 250));
  }
  assert.ok(ready, 'Wrangler 启动失败 ' + logs);
  assert.equal((await fetch(origin + '/missing-route/')).status, 404);
  assert.equal((await fetch(origin + '/favicon.svg')).status, 200);
  assert.equal((await fetch(origin + '/manifest.webmanifest')).status, 200);
  const cards = await (await fetch(origin + '/cards.json')).json();
  assert.ok(cards.length >= 40);
  assert.equal(
    await (await fetch(origin + '/markdown/git.md')).text(),
    readFileSync('content/references/git.md', 'utf8'),
  );
  const macChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || (existsSync(macChrome) ? macChrome : undefined),
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage(),
    errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(origin);
  assert.equal(await page.locator('.mast .index-btn').count(), 0);
  assert.equal(await page.locator('.mast .panel-trigger').count(), 0);
  assert.match(await page.locator('.mast .repo-link').getAttribute('href'), /github\.com/);
  assert.equal(await page.locator('.catalog-head').count(), 0);
  assert.equal(await page.locator('#category').count(), 0);
  assert.equal(await page.locator('#tag').count(), 0);
  assert.equal(await page.locator('#saved').count(), 0);
  assert.equal(await page.locator('#personal').count(), 0);
  assert.ok((await page.locator('.category-section').count()) >= 5);
  assert.equal(await page.locator('[data-category="cli"] .topic').count(), 10);
  assert.equal(await page.locator('[data-category="commands"] .topic').count(), 10);
  assert.equal(await page.locator('[data-category="languages"] .topic').count(), 3);
  assert.equal(await page.locator('[data-category="workflow"] .topic').count(), 4);
  assert.equal(await page.locator('[data-category="database"] .topic').count(), 3);
  assert.equal(await page.locator('[data-category="data"] .topic').count(), 2);
  assert.equal(await page.locator('[data-category="web"] .topic').count(), 4);
  assert.equal(await page.locator('[data-category="ai"] .topic').count(), 23);
  assert.equal(await page.locator('[data-category="backend"] .topic').count(), 10);
  assert.equal(await page.locator('[data-category="platform"] .topic').count(), 14);
  assert.equal(await page.locator('.footer a[href*="github.com/Shonee"]').count(), 0);
  assert.equal(await page.locator('.footer-uptime').count(), 0);
  assert.doesNotMatch(await page.locator('.footer').textContent(), /构建|已稳定运行/);
  assert.ok((await page.locator('.friend-links .friend-pill[href*="jaywcjlove.github.io/reference"]').count()) === 1);
  assert.ok((await page.locator('.friend-links .friend-pill[href*="cheatsheets.zip"]').count()) === 1);
  assert.doesNotMatch(
    await page.locator('.friend-links .friend-pill').first().textContent(),
    /↗/,
  );
  for (const [docId, expectedName] of [
    ['awk', 'AWK'],
    ['curl', 'Curl'],
    ['grep', 'Grep'],
    ['jq', 'JQ'],
    ['mv', 'mv'],
    ['ln', 'ln'],
    ['linux-cli', 'Linux 常用命令'],
    ['java-bean', 'Java 命名规范'],
    ['java-logging', 'Java 日志与 SLF4J'],
    ['apollo', 'Apollo 配置中心'],
    ['fde', 'FDE'],
    ['agy-cli', 'Antigravity CLI'],
    ['homebrew', 'Homebrew'],
    ['vercel', 'Vercel'],
    ['cloudflare', 'Cloudflare'],
    ['cloudflare-workers', 'Cloudflare Workers'],
    ['cloudflare-pages', 'Cloudflare Pages'],
    ['clash-verge', 'Clash Verge'],
    ['v2ray', 'V2Ray & Xray'],
    ['cc-switch', 'CC Switch'],
    ['magpie', 'magpie'],
    ['agents-md', 'AGENTS.md'],
    ['agent-extensions', 'AI Agent 扩展体系'],
    ['agent-plugins', 'Agent Plugins'],
    ['agent-skills', 'Agent Skills'],
    ['mcp', 'MCP 与 Connector'],
    ['python-json-tool', 'JSON'],
    ['python', 'Python'],
    ['java', 'Java'],
    ['nodejs', 'Node.js'],
    ['mysql', 'MySQL'],
    ['postgresql', 'PostgreSQL'],
    ['nextjs', 'Next.js'],
    ['playwright', 'Playwright'],
    ['spring', 'Spring Framework'],
    ['spring-boot', 'Spring Boot'],
    ['spring-cloud', 'Spring Cloud'],
    ['spring-ai', 'Spring AI'],
    ['github', 'GitHub'],
    ['github-actions', 'GitHub Actions'],
    ['github-apps', 'GitHub Apps'],
    ['github-pages', 'GitHub Pages'],
    ['firebase', 'Firebase'],
    ['google-ai-studio', 'Google AI Studio'],
    ['google-cloud', 'Google Cloud'],
    ['google-colab', 'Google Colab'],
    ['google-flow', 'Google Flow'],
    ['google-flow-music', 'Google Flow Music'],
    ['notebooklm', 'NotebookLM'],
    ['nas-google-drive', 'Google Drive'],
    ['intellij-idea', 'IntelliJ IDEA'],
    ['langchain', 'LangChain'],
    ['langfuse', 'Langfuse'],
    ['langgraph', 'LangGraph'],
    ['tailscale', 'Tailscale'],
    ['process-engine', '流程引擎'],
    ['rule-engine', '规则引擎'],
  ]) {
    assert.equal(await page.locator(`.topic[data-doc="${docId}"] .topic-name`).textContent(), expectedName);
  }
  const columns = () => page.locator('.topics-grid').first().evaluate(
    (grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length,
  );
  await page.evaluate(() => localStorage.setItem('ref:theme', 'dark'));
  await page.reload();
  assert.equal(await page.locator('#theme').count(), 0);
  for (const scheme of ['light', 'dark', 'light']) {
    await page.emulateMedia({ colorScheme: scheme });
    assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).colorScheme), scheme);
  }
  assert.equal(await columns(), 4);
  const homeClips = await page.evaluate(() => {
    const clipped = [];
    for (const topic of document.querySelectorAll('.topic')) {
      const id = topic.dataset.doc;
      for (const cls of ['.topic-name', '.topic-note']) {
        const el = topic.querySelector(cls);
        if (el && el.scrollWidth > el.clientWidth + 1) {
          clipped.push({ id, cls, text: el.textContent, sw: el.scrollWidth, cw: el.clientWidth });
        }
      }
    }
    return clipped;
  });
  assert.deepEqual(homeClips, [], 'homepage cards should not clip at 1440px');
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await columns(), 2);
  await page.locator('.topic[data-doc="compose"]').click();
  await page.locator('[data-page="compose"]').waitFor();
  await page.goBack();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('.search-btn').click();
  for (const [query, anchor] of [
    ['docker compose logs', '/r/compose/#logs'],
    ['容器', '/r/compose/#status'],
    ['Array.prototype.map', '/r/javascript/#map'],
    ['--force', '/r/git/#force-with-lease'],
    ['git 工作区', '/r/git/#status'],
    ['regexp', '/r/regex/#test'],
    ['日志', '/r/compose/#logs'],
    ['软路由', '/r/istoreos/#intro-login'],
  ]) {
    await page.fill('[data-query]', query);
    await page
      .locator('[data-matches] a[href="' + anchor + '"]')
      .first()
      .waitFor({ timeout: 12000 });
  }
  assert.ok((await page.locator('[data-matches] mark').count()) > 0);
  // Exercise the WASM index separately so the literal fallback cannot hide a broken Pagefind build.
  const sections = await page.evaluate(async () => {
    const pf = await import('/pagefind/pagefind.js');
    const hits = await pf.search('暂存区');
    const data = await Promise.all(hits.results.map((r) => r.data()));
    return data.flatMap((d) => d.sub_results.map((s) => s.url));
  });
  assert.ok(
    sections.some((url) => url.includes('/r/git/#status')),
    JSON.stringify(sections),
  );
  // Follow a real hit, then restore the query and results through browser history.
  await page.fill('[data-query]', 'json.tool');
  await page
    .locator('[data-matches] a[href="/r/python-json-tool/#json-tool-format"]')
    .first()
    .click();
  await page.locator('h3#json-tool-format').waitFor();
  await page.goBack();
  await page.locator('dialog[open] [data-query]').waitFor();
  assert.equal(await page.locator('[data-query]').inputValue(), 'json.tool');
  await page.keyboard.press('Escape');
  await page.goto(origin + '/r/git/#status');
  await page.locator('[data-card-spotlight][open]').waitFor();
  assert.equal(await page.locator('[data-spotlight-title]').textContent(), '查看修改状态');
  await page.locator('[data-card-spotlight] [data-code="copy"]').click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    'git status --short --branch',
  );
  await page.locator('[data-spotlight-next]').click();
  assert.notEqual(await page.locator('[data-spotlight-title]').textContent(), '查看修改状态');
  await page.locator('[data-spotlight-prev]').click();
  assert.equal(await page.locator('[data-spotlight-title]').textContent(), '查看修改状态');
  await page.locator('[data-card-spotlight] .spotlight-all').click();
  assert.equal(await page.locator('[data-card-spotlight][open]').count(), 0);
  await page.keyboard.press('Control+k');
  await page.locator('[data-search-scope]').waitFor();
  await page.locator('[data-search-scope] [data-scope="page"]').click();
  await page.fill('[data-query]', 'status');
  await page.locator('[data-matches] a[href="/r/git/#status"]').first().waitFor();
  assert.equal(await page.locator('[data-matches] a:not([href^="/r/git/"])').count(), 0);
  await page.locator('[data-search-scope] [data-scope="all"]').click();
  await page.fill('[data-query]', 'git status');
  await page.locator('[data-matches] a[href="/r/git/#status"]').first().waitFor();
  await page.keyboard.press('ArrowDown');
  assert.ok(await page.locator('[data-matches] a:focus').count());
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.chapter-jumps').count(), 0);
  assert.equal(await page.locator('.doc-bar').count(), 0);
  assert.equal(await page.locator('.meta-status').count(), 0);
  assert.ok((await page.locator('.card .shiki-tok').count()) > 0);
  await page.locator('.panel-trigger').click();
  const sidebarOrder = await page.evaluate(() => {
    const filter = document.querySelector('.toc-filter').getBoundingClientRect();
    const toc = document.querySelector('#toc').getBoundingClientRect();
    return { filterBottom: filter.bottom, tocTop: toc.top };
  });
  assert.ok(sidebarOrder.filterBottom <= sidebarOrder.tocTop + 4, JSON.stringify(sidebarOrder));
  await page.locator('.kind-filters [data-kind-filter="troubleshooting"]').click();
  assert.ok((await page.locator('.card:visible').count()) > 0);
  assert.equal(await page.locator('.card[data-kind="command"]:visible').count(), 0);
  await page.locator('.kind-filters [data-kind-filter="command"]').click();
  assert.ok((await page.locator('.card[data-kind="troubleshooting"]:visible').count()) > 0);
  assert.ok((await page.locator('.card[data-kind="command"]:visible').count()) > 0);
  assert.equal(await page.locator('.card[data-kind="steps"]:visible').count(), 0);
  await page.locator('.kind-filters [data-kind-filter="troubleshooting"]').click();
  assert.equal(await page.locator('.card[data-kind="troubleshooting"]:visible').count(), 0);
  assert.ok((await page.locator('.card[data-kind="command"]:visible').count()) > 0);
  await page.locator('.kind-filters [data-kind-filter=""]').click();
  assert.ok((await page.locator('.card[data-kind="steps"]:visible').count()) > 0);
  await page.locator('.margin .panel-close').click();
  const status = page.locator('.card').filter({ has: page.locator('h3#status') });
  assert.equal(await status.locator('.codehead small').textContent(), 'Bash');
  assert.equal(await status.locator('.codehead small').isVisible(), true);
  await status.getByText('复制代码', { exact: true }).click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    'git status --short --branch',
  );
  await status.getByRole('button', { name: /复制本节链接/ }).click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    origin + '/r/git/#status',
  );
  await status.getByRole('button', { name: /固定到首页/ }).click();
  assert.equal(await status.locator('[data-pin]').getAttribute('aria-pressed'), 'true');
  await status.locator('.section-more summary').click();
  assert.match(await status.getByText('报告本节错误').getAttribute('href'), /card=status/);
  assert.ok(await status.getByText(/来源 · /).first().isVisible());
  await status.locator('.section-more summary').click();
  const layout = () => page.locator('html').evaluate((el) => [el.dataset.view, el.dataset.density]);
  assert.deepEqual(await layout(), ['quick', 'compact']);
  await page.getByRole('button', {name: '阅读', exact: true}).click();
  assert.deepEqual(await layout(), ['read', 'normal']);
  const readGeometry = await page.evaluate(() => {
    const spread = document.querySelector('.spread').getBoundingClientRect();
    const chapters = document.querySelector('.chapters').getBoundingClientRect();
    const margin = document.querySelector('.margin').getBoundingClientRect();
    return {
      spreadW: spread.width,
      chaptersW: chapters.width,
      chaptersRight: chapters.right,
      marginLeft: margin.left,
      marginW: margin.width,
    };
  });
  assert.ok(readGeometry.chaptersW > readGeometry.spreadW * 0.6, JSON.stringify(readGeometry));
  assert.ok(readGeometry.chaptersRight <= readGeometry.marginLeft + 1, JSON.stringify(readGeometry));
  await page.locator('.margin .panel-close').click();
  assert.equal(await page.locator('.margin').isVisible(), false);
  assert.equal(await page.locator('.rail-expand-tab').isVisible(), true);
  const collapsedRead = await page.evaluate(() => ({
    chaptersW: document.querySelector('.chapters').getBoundingClientRect().width,
    tabLeft: document.querySelector('.rail-expand-tab').getBoundingClientRect().left,
  }));
  assert.equal(Math.round(collapsedRead.chaptersW), Math.round(readGeometry.chaptersW));
  assert.ok(Math.abs(collapsedRead.tabLeft - readGeometry.marginLeft) < 40, JSON.stringify({ collapsedRead, readGeometry }));
  await page.locator('.rail-expand-tab').click();
  assert.equal(await page.locator('.margin').isVisible(), true);
  await page.locator('[data-favorite-toggle]').click();
  await page.locator('#density').click();
  assert.deepEqual(await layout(), ['read', 'compact']);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.reload();
  if (await page.locator('[data-card-spotlight][open]').count()) await page.keyboard.press('Escape');
  assert.deepEqual(await layout(), ['read', 'compact']);
  await page.getByRole('button', {name: '速查', exact: true}).click();
  assert.deepEqual(await layout(), ['quick', 'compact']);
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.toolbar').isVisible(), false);
  assert.ok(await page.locator('.bibliography').isVisible());
  await page.emulateMedia({ media: 'screen' });
  const panel = page.locator('.margin');
  assert.equal(await panel.isVisible(), false);
  const fullWidth = await page.locator('.page').evaluate(el => el.clientWidth);
  const cardColumns = await page.locator('.card').evaluateAll(cards =>
    new Set(cards.map(card => Math.round(card.getBoundingClientRect().left))).size
  );
  assert.ok(cardColumns >= 3, 'wide quick view should use at least three columns');
  await page.evaluate(() => localStorage.setItem('ref:width', 'standard'));
  await page.reload();
  if (await page.locator('[data-card-spotlight][open]').count()) await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('button', {name: '全宽'}).count(), 0);
  assert.ok(fullWidth > 0.94 * page.viewportSize().width);
  assert.equal(await page.locator('.page').evaluate(el => el.clientWidth), fullWidth);
  await page.getByRole('button', {name: '阅读', exact: true}).click();
  assert.ok(await page.locator('.page').evaluate(el => el.clientWidth) < fullWidth);
  await page.getByRole('button', {name: '速查', exact: true}).click();
  await page.waitForSelector('.chapters[data-balanced]');
  assert.ok(await page.locator('.group').evaluateAll(groups =>
    groups.every(group => group.getClientRects().length === 1)
  ), 'quick sections should stay with their cards');
  await page.locator('.panel-trigger').click();
  assert.ok(await panel.isVisible());
  assert.equal(await panel.evaluate(el => el.hasAttribute('popover')), false);
  await status.getByText('复制代码', { exact: true }).click();
  await page.locator('.margin .panel-close').click();
  assert.equal(await panel.isVisible(), false);
  await page.locator('.panel-trigger').click();
  await page.locator('#offline').click();
  await page.getByRole('status').filter({ hasText: '已保存本主题' }).waitFor({ timeout: 20000 });
  assert.equal(await page.locator('#offline').textContent(), '更新离线副本');
  assert.equal(await page.locator('#offline-remove').isVisible(), true);
  await context.setOffline(true);
  await page.reload();
  if (await page.locator('[data-card-spotlight][open]').count()) await page.keyboard.press('Escape');
  assert.ok(await page.locator('#status').isVisible());
  await page.goto(origin);
  assert.equal(await page.locator('#offline-banner').isVisible(), true);
  assert.equal(await page.locator('.topic:visible').count(), 1);
  assert.equal(await page.locator('.category-section:visible').count(), 1);
  await page.locator('.search-btn').click();
  await page.fill('[data-query]', 'git status');
  await page.locator('[data-matches] a[href="/r/git/#status"]').first().waitFor();
  await context.setOffline(false);
  await page.keyboard.press('Escape');
  await page.locator('dialog[data-picker][open]').waitFor({ state: 'hidden' });
  await page.reload();
  assert.equal(await page.locator('#offline-banner').isVisible(), false);
  await page.locator('.topic[data-doc="git"]').click();
  await page.locator('[data-page="git"]').waitFor();
  await page.locator('#offline-remove').click();
  await page.getByRole('status').filter({ hasText: '已移除本主题的离线副本' }).waitFor({ timeout: 10000 });
  assert.equal(await page.locator('#offline').textContent(), '离线保存');
  assert.equal(await page.locator('#offline-remove').isVisible(), false);
  await page.locator('.margin .panel-close').click();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      '/',
      '/r/awk/',
      '/r/curl/',
      '/r/compose/',
      '/r/docker-cli/',
      '/r/obsidian-cli/',
      '/r/lark-cli/',
      '/r/claude-code/',
      '/r/kubectl-cli/',
      '/r/grep/',
      '/r/jq/',
      '/r/mv/',
      '/r/ln/',
      '/r/wrangler/',
      '/r/javascript/',
      '/r/sqlite/',
      '/r/java-bean/',
      '/r/java-logging/',
      '/r/apollo/',
      '/r/codex/',
      '/r/linux-cli/',
      '/r/fde/',
      '/r/antigravity/',
      '/r/agy-cli/',
      '/r/homebrew/',
      '/r/vercel/',
      '/r/cloudflare/',
      '/r/cloudflare-workers/',
      '/r/cloudflare-pages/',
      '/r/clash-verge/',
      '/r/v2ray/',
      '/r/cc-switch/',
      '/r/magpie/',
      '/r/agents-md/',
      '/r/agent-extensions/',
      '/r/agent-plugins/',
      '/r/agent-skills/',
      '/r/mcp/',
      '/r/python-json-tool/',
      '/r/python/',
      '/r/java/',
      '/r/nodejs/',
      '/r/mysql/',
      '/r/postgresql/',
      '/r/nextjs/',
      '/r/playwright/',
      '/r/spring/',
      '/r/spring-boot/',
      '/r/spring-cloud/',
      '/r/spring-ai/',
      '/r/github/',
      '/r/github-actions/',
      '/r/github-apps/',
      '/r/github-pages/',
      '/r/firebase/',
      '/r/google-ai-studio/',
      '/r/google-cloud/',
      '/r/google-colab/',
      '/r/google-flow/',
      '/r/google-flow-music/',
      '/r/notebooklm/',
      '/r/nas-google-drive/',
      '/r/intellij-idea/',
      '/r/langchain/',
      '/r/langfuse/',
      '/r/langgraph/',
      '/r/tailscale/',
      '/r/process-engine/',
      '/r/rule-engine/',
      '/r/istoreos/',
    ]) {
      await page.goto(origin + path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      assert.equal(overflow, false, 'overflow ' + width + ' ' + path);
    }
  }
  await page.goto(origin + '/r/istoreos/');
  await page.waitForSelector('.chapters[data-balanced]');
  const istorePacking = await page.evaluate(() => {
    const rect = (id) => document.getElementById(id).closest('.card').getBoundingClientRect();
    const row1 = ['intro-login', 'quickstart', 'install-x86'].map(rect);
    const ch3 = {
      opkg: rect('opkg'),
      resize: rect('disk-resize'),
      docker: rect('docker-migrate'),
    };
    const row4 = [rect('ops'), rect('troubleshoot')];
    return { row1, ch3, row4 };
  });
  assert.ok(
    Math.abs(istorePacking.row1[0].top - istorePacking.row1[2].top) <= 2 &&
      Math.max(...istorePacking.row1.map((r) => r.bottom)) -
        Math.min(...istorePacking.row1.map((r) => r.bottom)) <=
        2,
    'chapter 1 cards should align bottom in one row: ' + JSON.stringify(istorePacking.row1),
  );
  assert.ok(
    Math.abs(istorePacking.ch3.opkg.top - istorePacking.ch3.resize.top) <= 2 &&
      Math.abs(istorePacking.ch3.docker.left - istorePacking.ch3.opkg.left) <= 2 &&
      istorePacking.ch3.docker.top > istorePacking.ch3.opkg.bottom,
    'chapter 3 should densely pack normal cards beside wide card: ' + JSON.stringify(istorePacking.ch3),
  );
  assert.ok(
    Math.abs(istorePacking.row4[0].top - istorePacking.row4[1].top) <= 2 &&
      Math.abs(istorePacking.row4[0].bottom - istorePacking.row4[1].bottom) <= 2,
    'chapter 4 normal + wide should sit side-by-side equal height: ' + JSON.stringify(istorePacking.row4),
  );
  await page.goto(origin + '/r/grep/');
  assert.match(
    await page.locator('#options').locator('..').locator('..').textContent(),
    /grep -E 'WARN\|ERROR' app\.log/,
  );
  await page.goto(origin + '/r/homebrew/');
  await page.waitForSelector('.chapters[data-balanced]');
  const homebrewCh1 = await page.evaluate(() => {
    const cards = [...document.querySelector('.group .grid').querySelectorAll('.card')].map((c) =>
      c.getBoundingClientRect(),
    );
    return cards;
  });
  assert.equal(homebrewCh1.length, 2);
  assert.ok(
    Math.abs(homebrewCh1[0].width - homebrewCh1[1].width) <= 4 &&
      Math.abs(homebrewCh1[0].top - homebrewCh1[1].top) <= 2 &&
      Math.abs(homebrewCh1[0].bottom - homebrewCh1[1].bottom) <= 2,
    'homebrew chapter 1 wide+wide should balance evenly: ' + JSON.stringify(homebrewCh1),
  );
  await page.goto(origin + '/r/git/');
  await page.waitForSelector('.chapters[data-balanced]');
  const gitCh3 = await page.evaluate(() => {
    const grid = document.getElementById('commands').closest('.grid');
    const gr = grid.getBoundingClientRect();
    const cards = [...grid.querySelectorAll('.card')].map((c) => {
      const r = c.getBoundingClientRect();
      return { id: c.querySelector('h3')?.id, left: r.left, right: r.right, width: r.width };
    });
    return { gridRight: gr.right, gridWidth: gr.width, cards };
  });
  assert.ok(
    gitCh3.gridRight - Math.max(...gitCh3.cards.map((c) => c.right)) <= 4 &&
      Math.abs(gitCh3.cards.find((c) => c.id === 'commands').width - gitCh3.gridWidth) <= 4,
    'git chapter 3 [N, N, W] should fill full width without orphan gap: ' + JSON.stringify(gitCh3),
  );
  for (const diagramPath of [
    '/r/git/',
    '/r/mv/',
    '/r/ln/',
    '/r/java-bean/',
    '/r/java-logging/',
    '/r/apollo/',
    '/r/istoreos/',
    '/r/docker-cli/',
    '/r/fde/',
    '/r/antigravity/',
    '/r/kubectl-cli/',
    '/r/vercel/',
    '/r/cloudflare/',
    '/r/cloudflare-workers/',
    '/r/cloudflare-pages/',
    '/r/clash-verge/',
    '/r/v2ray/',
    '/r/cc-switch/',
    '/r/magpie/',
    '/r/agents-md/',
    '/r/agent-extensions/',
    '/r/agent-plugins/',
    '/r/agent-skills/',
    '/r/mcp/',
    '/r/nextjs/',
    '/r/spring/',
    '/r/spring-boot/',
    '/r/spring-cloud/',
    '/r/spring-ai/',
    '/r/github/',
    '/r/github-actions/',
    '/r/github-apps/',
    '/r/github-pages/',
    '/r/firebase/',
    '/r/google-ai-studio/',
    '/r/google-cloud/',
    '/r/google-colab/',
    '/r/google-flow/',
    '/r/google-flow-music/',
    '/r/notebooklm/',
    '/r/nas-google-drive/',
    '/r/langchain/',
    '/r/langfuse/',
    '/r/langgraph/',
    '/r/tailscale/',
    '/r/process-engine/',
    '/r/rule-engine/',
  ]) {
    await page.goto(origin + diagramPath);
    const box = await page.locator('.mermaid-canvas svg').first().evaluate((svg) => {
      const s = svg.getBoundingClientRect();
      const c = svg.closest('.card').getBoundingClientRect();
      return { w: s.width, h: s.height, cardW: c.width };
    });
    assert.ok(
      box.w > 40 && box.w <= box.cardW && box.h >= 30 && box.h <= 260,
      diagramPath + ' mermaid box: ' + JSON.stringify(box),
    );
    if (diagramPath === '/r/git/') {
      const fig = page.locator('.mermaid-diagram').first();
      await fig.locator('[data-mermaid-copy]').click();
      assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^flowchart LR/);
      await fig.locator('button[data-mermaid-zoom]').click();
      await page.locator('[data-mermaid-lightbox][open]').waitFor();
      const lightboxInfo = await page.locator('[data-mermaid-lightbox-stage] svg').evaluate((svg) => ({
        viewBox: svg.getAttribute('viewBox') || '',
        width: svg.getBoundingClientRect().width,
        text: svg.textContent || '',
      }));
      assert.notEqual(lightboxInfo.viewBox, '0 0 24 24');
      assert.match(lightboxInfo.text, /工作区/);
      assert.ok(lightboxInfo.width > box.w, JSON.stringify({ lightboxInfo, box }));
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('[data-mermaid-lightbox][open]').count(), 0);
    }
  }
  // Exercise the boundary with the production page and scripts without publishing test content.
  const lines = Array.from({length: 11}, (_, i) => 'line ' + (i + 1));
  lines[1] = 'x'.repeat(360);
  const fixture = await browser.newPage({
    serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'],
  });
  fixture.on('pageerror', (error) => errors.push(error.message));
  await fixture.route('**/r/jq/', async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /(<h3 id="field"[^>]*>[\s\S]*?<div class="prose">[\s\S]*?)<div class="example[\s\S]*?<\/pre>(?:<button[^>]*class="fold-code"[^>]*>[\s\S]*?<\/button>)?<\/div>/,
      (_, heading) => heading + [lines.slice(0, 10), lines].map((block, i) =>
        '<pre><code class="language-' + (i ? 'output' : 'sh') + '">' +
        block.join('\n') + '\n</code></pre>'
      ).join(''),
    );
    await route.fulfill({response, body});
  });
  await fixture.goto(origin + '/r/jq/');
  const card = fixture.locator('.card').filter({has: fixture.locator('#field')});
  const short = card.locator('.example').first(), long = card.locator('.result');
  assert.equal(await short.locator('.fold-code').count(), 0);
  assert.equal(await long.locator('.codehead small').textContent(), '选取对象字段 · 标准输出');
  assert.equal(await long.locator('code').innerText(), lines.slice(0, 3).join('\n'));
  await long.getByRole('button', {name:'复制输出'}).click();
  assert.equal(await fixture.evaluate(() => navigator.clipboard.readText()), lines.join('\n'));
  await long.getByRole('button', {name:'展开全部 11 行'}).click();
  assert.equal((await long.locator('code').innerText()).trimEnd(), lines.join('\n'));
  await long.getByRole('button', {name:'收起至前 3 行'}).click();
  await fixture.setViewportSize({width: 320, height: 800});
  assert.equal(await long.locator('pre').evaluate(el =>
    getComputedStyle(el).whiteSpace === 'pre-wrap' && el.scrollWidth <= el.clientWidth), true);
  await fixture.emulateMedia({media: 'print'});
  assert.equal(await long.locator('.code-tail').isVisible(), true);
  await fixture.close();
  assert.deepEqual(errors, []);
  console.log(
    'Workers 本地服务、404、Markdown、Pagefind 小节、复制、偏好、打印、收藏、离线与 4 种视口通过',
  );
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    try {
      process.kill(process.platform === 'win32' ? server.pid : -server.pid, 'SIGTERM');
    } catch {}
  }
}
