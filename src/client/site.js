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
const page = $('[data-page]');
if (page) {
  setupOffline(page);
  const id = page.dataset.page;
  write('recent', [id, ...read('recent', []).filter((key) => key !== id)].slice(0, 6));
  const toc = $('#toc');
  if (matchMedia('(max-width: 720px)').matches) toc.open = false;
  toc.addEventListener('click', (e) => {
    if (e.target.closest('a') && matchMedia('(max-width: 720px)').matches) toc.open = false;
  });
  function refresh() {
    $('#view').textContent = root.dataset.view === 'read' ? '速查视图' : '阅读视图';
    $('#density').textContent = root.dataset.density === 'compact' ? '舒适排版' : '紧凑排版';
    $('#favorite').textContent = read('favorites', []).includes(id) ? '取消收藏' : '收藏主题';
    for (const btn of page.querySelectorAll('[data-pin]'))
      btn.textContent = read('pins', []).includes(id + '#' + btn.dataset.pin)
        ? '取消固定'
        : '固定卡片';
    for (const grid of page.querySelectorAll('.grid')) {
      const sorted = [...grid.children].sort((a, b) =>
        root.dataset.view === 'read'
          ? Number(a.style.getPropertyValue('--order')) -
            Number(b.style.getPropertyValue('--order'))
          : Number(b.dataset.priority) - Number(a.dataset.priority),
      );
      grid.append(...sorted);
    }
  }
  $('#view').onclick = () => {
    preference('view', root.dataset.view === 'read' ? 'quick' : 'read');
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
  for (const pre of page.querySelectorAll('pre')) {
    const tools = document.createElement('div');
    tools.className = 'code-tools';
    tools.setAttribute('data-pagefind-ignore', '');
    for (const [action, label] of [
      ['copy', '复制代码'],
      ['wrap', '换行'],
      ['zoom', '放大'],
    ]) {
      const button = document.createElement('button');
      button.textContent = label;
      button.dataset.code = action;
      tools.append(button);
    }
    pre.after(tools);
  }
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
        url.hash = btn.dataset.share;
        await navigator.clipboard.writeText(url.href);
        notice('已复制卡片链接');
      }
      if (btn.dataset.code) {
        const pre = btn.parentNode.previousElementSibling;
        if (btn.dataset.code === 'copy') {
          await navigator.clipboard.writeText(pre.textContent.replace(/\n$/, ''));
          notice('已复制代码');
        } else {
          const enabled = pre.classList.toggle(btn.dataset.code);
          btn.setAttribute('aria-pressed', String(enabled));
        }
      }
    } catch {
      notice('浏览器未允许复制，可手动选择文本。');
    }
  });
  refresh();
}
