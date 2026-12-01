import { setupOffline } from './offline.js';
import { read, write, toggle, notice } from './storage.js';

const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;
function preference(key, value) {
  root.dataset[key] = value;
  try {
    localStorage.setItem('ref:' + key, value);
  } catch {}
}
const theme = $('#theme');
theme.value = root.dataset.theme || 'system';
theme.onchange = () => preference('theme', theme.value);

function decorateCode(page) {
  for (const pre of page.querySelectorAll('.prose pre')) {
    const lang = pre.querySelector('code')?.className.replace(/^language-/, '') || '';
    const previous = pre.previousElementSibling;
    if (lang === 'output' && previous?.classList.contains('example')) {
      const result = document.createElement('div'),
        label = document.createElement('small');
      result.className = 'result';
      label.textContent = '标准输出';
      previous.append(result);
      result.append(label, pre);
      continue;
    }
    const panel = document.createElement('div'),
      header = document.createElement('div');
    panel.className = 'example';
    header.className = 'codehead';
    header.setAttribute('data-pagefind-ignore', '');
    const label = document.createElement('small');
    label.textContent = { sh: 'Shell', bash: 'Bash', js: 'JavaScript' }[lang] || lang || '代码';
    const options = document.createElement('details'),
      summary = document.createElement('summary');
    options.className = 'code-options';
    summary.textContent = '显示';
    options.append(summary);
    const tools = document.createElement('div');
    options.append(tools);
    const copy = document.createElement('button');
    copy.dataset.code = 'copy';
    copy.textContent = '复制代码';
    copy.className = 'copy-button';
    for (const [action, name] of [
      ['wrap', '换行'],
      ['zoom', '放大'],
    ]) {
      const button = document.createElement('button');
      button.dataset.code = action;
      button.textContent = name;
      button.setAttribute('aria-pressed', String(action === 'wrap'));
      tools.append(button);
    }
    pre.classList.add('wrap');
    pre.before(panel);
    header.append(label, options, copy);
    panel.append(header, pre);
  }
}
const page = $('[data-page]');
if (page) {
  setupOffline(page);
  const id = page.dataset.page;
  write('recent', [id, ...read('recent', []).filter((key) => key !== id)].slice(0, 6));
  const toc = $('#toc'),
    links = [...toc.querySelectorAll('a')];
  const mobile = matchMedia('(max-width:700px)');
  function sizeToc() {
    toc.open = !mobile.matches;
  }
  sizeToc();
  mobile.addEventListener('change', sizeToc);
  toc.addEventListener('click', (event) => {
    if (mobile.matches && event.target.closest('a')) toc.open = false;
  });
  function refresh() {
    const quick = root.dataset.view === 'quick';
    $('#view').textContent = quick ? '阅读视图' : '速查视图';
    $('#density').textContent = root.dataset.density === 'compact' ? '舒适排版' : '紧凑排版';
    $('#favorite').textContent = read('favorites', []).includes(id) ? '取消收藏' : '收藏主题';
    for (const btn of page.querySelectorAll('[data-pin]'))
      btn.textContent = read('pins', []).includes(id + '#' + btn.dataset.pin)
        ? '取消固定'
        : '固定卡片';
    for (const grid of page.querySelectorAll('.grid')) {
      const sorted = [...grid.children].sort((a, b) =>
        quick ? b.dataset.priority - a.dataset.priority : a.dataset.order - b.dataset.order,
      );
      grid.append(...sorted);
    }
  }
  $('#view').onclick = () => {
    preference('view', root.dataset.view === 'quick' ? 'read' : 'quick');
    refresh();
  };
  $('#density').onclick = () => {
    preference('density', root.dataset.density === 'compact' ? 'normal' : 'compact');
    refresh();
  };
  $('#favorite').onclick = () => {
    toggle('favorites', id);
    refresh();
  };
  $('#print').onclick = () => window.print();
  decorateCode(page);
  refresh();
  let scheduled = false;
  function activeHeading() {
    scheduled = false;
    const headings = [...page.querySelectorAll('.card h3[id]')];
    const atBottom =
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    const active = atBottom
      ? headings.at(-1)
      : headings.filter((h) => h.getBoundingClientRect().top <= 120).at(-1) || headings[0];
    for (const link of links) {
      if (link.hash === '#' + active?.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(activeHeading);
    }
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  schedule();
  page.addEventListener('click', async (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;
    try {
      if (btn.dataset.pin) {
        toggle('pins', id + '#' + btn.dataset.pin);
        refresh();
      }
      if (btn.dataset.share) {
        const url = new URL(location.href);
        url.searchParams.delete('q');
        url.hash = btn.dataset.share;
        await navigator.clipboard.writeText(url.href);
        notice('已复制卡片链接');
      }
      if (btn.dataset.code) {
        const pre = btn.closest('.example').querySelector('pre');
        if (btn.dataset.code === 'copy') {
          await navigator.clipboard.writeText(pre.textContent.replace(/\n$/, ''));
          notice('已复制代码');
        } else {
          btn.setAttribute('aria-pressed', String(pre.classList.toggle(btn.dataset.code)));
        }
      }
    } catch {
      notice('浏览器未允许复制，可手动选择文本。');
    }
  });
}
