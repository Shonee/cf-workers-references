import { setupOffline } from './offline.js';
import { read, write, toggle, notice } from './storage.js';

const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;
function preference(key, value, storageKey = key) {
  root.dataset[key] = value;
  try {
    localStorage.setItem('ref:' + storageKey, value);
  } catch {}
}
function toggleFold(fold) {
  const tail = document.getElementById(fold.getAttribute('aria-controls'));
  if (!tail) return;
  const expanded = tail.hidden;
  tail.hidden = !expanded;
  fold.setAttribute('aria-expanded', String(expanded));
  const total = fold.dataset.lines || '';
  fold.textContent = expanded ? '收起至前 3 行' : '展开全部 ' + total + ' 行';
}
function decorateCode(page) {
  let sequence = page.querySelectorAll('.code-tail').length;
  for (const pre of page.querySelectorAll('.prose pre')) {
    if (pre.closest('[data-code-enhanced]') || pre.classList.contains('diagram')) continue;
    const code = pre.querySelector('code');
    if (!code) continue;
    const lang = code.className.replace(/^language-/, '');
    if (lang === 'diagram') {
      pre.classList.add('diagram');
      continue;
    }
    const language = { sh: 'Shell', bash: 'Bash', js: 'JavaScript', output: '标准输出' }[lang] || lang || '代码';
    const panel = document.createElement('div');
    panel.className = lang === 'output' ? 'example result' : 'example';
    panel.dataset.codeEnhanced = '1';
    const header = document.createElement('div');
    header.className = 'codehead';
    header.setAttribute('data-pagefind-ignore', '');
    const label = document.createElement('small');
    label.textContent = language;
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.dataset.code = 'copy';
    copy.textContent = lang === 'output' ? '复制输出' : '复制代码';
    copy.className = 'copy-button';
    header.append(label, copy);
    const text = code.textContent.replace(/\n$/, '');
    const lines = text.split('\n');
    if (lines.length > 10) {
      label.textContent = pre.closest('.card').querySelector('h3').textContent + ' · ' + language;
      const tail = document.createElement('span');
      tail.className = 'code-tail';
      tail.id = 'code:tail:' + ++sequence;
      tail.hidden = true;
      tail.textContent = '\n' + lines.slice(3).join('\n') + '\n';
      code.replaceChildren(lines.slice(0, 3).join('\n'), tail);
      const fold = document.createElement('button');
      fold.type = 'button';
      fold.className = 'fold-code';
      fold.setAttribute('data-pagefind-ignore', '');
      fold.setAttribute('aria-controls', tail.id);
      fold.setAttribute('aria-expanded', 'false');
      fold.dataset.lines = String(lines.length);
      fold.textContent = '展开全部 ' + lines.length + ' 行';
      panel.append(fold);
    }
    pre.before(panel);
    panel.prepend(header, pre);
  }
}
const page = $('[data-page]');
// Dynamically assign 12-column spans and tight 2D packing in quick view so mixed-height
// and mixed-width cards fill rows cleanly without large blank gaps.
function resetQuickLayout(sheet) {
  delete sheet.dataset.balanced;
  for (const grid of sheet.querySelectorAll('.grid')) {
    delete grid.dataset.packMode;
    for (const card of grid.children) {
      card.style.gridColumn = '';
      card.style.gridRowEnd = '';
    }
  }
}
function hasWideTable(card) {
  return [...card.querySelectorAll('table')].some(
    (table) => (table.rows[0]?.cells.length || 0) >= 3,
  );
}
function hasWideMedia(card) {
  return hasWideTable(card) || Boolean(card.querySelector('.mermaid-diagram'));
}
function applySpans(cards, spans) {
  cards.forEach((card, idx) => {
    card.style.gridColumn = 'span ' + spans[idx];
    card.style.gridRowEnd = '';
  });
}
function packMasonry(grid, cards, gap) {
  grid.dataset.packMode = 'masonry';
  const heights = cards.map((card) => Math.ceil(card.getBoundingClientRect().height));
  cards.forEach((card, idx) => {
    const rows = Math.max(1, Math.ceil((heights[idx] + gap) / 2));
    card.style.gridRowEnd = 'span ' + rows;
  });
}
function balanceChapters(sheet) {
  const grids = [...sheet.querySelectorAll('.grid')];
  if (!grids.length) return;
  const width = sheet.clientWidth;
  if (width < 680) {
    resetQuickLayout(sheet);
    return;
  }
  const baseCols = width >= 1020 ? 3 : 2;
  const sample = grids.find((g) => g.querySelector('.card:not([hidden])')) || grids[0];
  const gap = parseFloat(getComputedStyle(sample).columnGap) || 18;

  for (const grid of grids) {
    const cards = [...grid.children].filter((c) => !c.hidden);
    if (!cards.length) {
      delete grid.dataset.packMode;
      continue;
    }
    const isFull = (c) => c.classList.contains('full');
    const isWide = (c) => c.classList.contains('wide');
    const hasFull = cards.some(isFull);
    const wideCount = cards.filter(isWide).length;

    if (cards.length === 1) {
      applySpans(cards, [12]);
      grid.dataset.packMode = 'row';
      continue;
    }

    if (cards.length === 2) {
      if (hasFull || (wideCount === 2 && baseCols === 2)) {
        applySpans(cards, [12, 12]);
        grid.dataset.packMode = 'row';
        continue;
      }
      if (wideCount === 1) {
        const wIdx = cards.findIndex(isWide);
        if (baseCols === 3) {
          applySpans(cards, wIdx === 0 ? [8, 4] : [4, 8]);
        } else if (width >= 740) {
          applySpans(cards, wIdx === 0 ? [7, 5] : [5, 7]);
        } else {
          applySpans(cards, [12, 12]);
        }
        grid.dataset.packMode = 'row';
        continue;
      }
      grid.dataset.packMode = 'measure';
      applySpans(cards, [6, 6]);
      const heights = cards.map((c) => c.getBoundingClientRect().height);
      const maxH = Math.max(...heights);
      const minH = Math.min(...heights);
      if (minH > 0 && maxH / minH >= 1.5 && width >= 960) {
        const tallIdx = heights[0] >= heights[1] ? 0 : 1;
        const shortIdx = 1 - tallIdx;
        if (!(wideCount === 2 && hasWideTable(cards[shortIdx]))) {
          applySpans(cards, tallIdx === 0 ? [7, 5] : [5, 7]);
        }
      }
      grid.dataset.packMode = 'row';
      continue;
    }

    if (cards.length === 3 && baseCols === 3 && !hasFull) {
      if (wideCount === 0) {
        grid.dataset.packMode = 'measure';
        applySpans(cards, [4, 4, 4]);
        const heights = cards.map((c) => c.getBoundingClientRect().height);
        const maxH = Math.max(...heights);
        const minH = Math.min(...heights);
        if (minH > 0 && maxH / minH >= 1.35 && width >= 1120) {
          const ranked = [0, 1, 2].sort((a, b) => heights[b] - heights[a]);
          if (!hasWideMedia(cards[ranked[2]])) {
            const spans = [4, 4, 4];
            spans[ranked[0]] = 5;
            spans[ranked[1]] = 4;
            spans[ranked[2]] = 3;
            applySpans(cards, spans);
          }
        }
        grid.dataset.packMode = 'row';
        continue;
      }
      if (wideCount === 1) {
        const wIdx = cards.findIndex(isWide);
        if (wIdx === 2) {
          applySpans(cards, [6, 6, 12]);
          grid.dataset.packMode = 'row';
          continue;
        }
        if (wIdx === 0) {
          grid.dataset.packMode = 'measure';
          applySpans(cards, [8, 4, 4]);
          const heights = cards.map((c) => c.getBoundingClientRect().height);
          if (heights[0] >= (heights[1] + heights[2]) * 0.6) {
            packMasonry(grid, cards, gap);
          } else {
            applySpans(cards, [12, 6, 6]);
            grid.dataset.packMode = 'row';
          }
          continue;
        }
        grid.dataset.packMode = 'measure';
        applySpans(cards, [4, 8, 4]);
        const heights = cards.map((c) => c.getBoundingClientRect().height);
        if (heights[1] >= (heights[0] + heights[2]) * 0.6) {
          packMasonry(grid, cards, gap);
        } else {
          const canShrinkNormals = width >= 1120 && !hasWideMedia(cards[0]) && !hasWideMedia(cards[2]);
          applySpans(cards, canShrinkNormals ? [3, 6, 3] : [4, 4, 4]);
          grid.dataset.packMode = 'row';
        }
        continue;
      }
      if (wideCount === 2) {
        const nIdx = cards.findIndex((c) => !isWide(c));
        applySpans(cards, nIdx === 0 ? [4, 8, 12] : nIdx === 1 ? [8, 4, 12] : [12, 8, 4]);
        grid.dataset.packMode = 'row';
        continue;
      }
    }

    if (cards.length === 4 && baseCols === 3 && !hasFull) {
      if (wideCount === 0) {
        grid.dataset.packMode = 'measure';
        applySpans(cards, [4, 4, 4, 4]);
        const heights = cards.map((c) => c.getBoundingClientRect().height);
        const sorted = [...heights].sort((a, b) => a - b);
        if (sorted[0] + sorted[1] + gap <= sorted[3] * 1.25) {
          packMasonry(grid, cards, gap);
        } else {
          applySpans(cards, [6, 6, 6, 6]);
          grid.dataset.packMode = 'row';
        }
        continue;
      }
      if (wideCount === 1 && isWide(cards[3])) {
        applySpans(cards, [4, 4, 4, 12]);
        grid.dataset.packMode = 'row';
        continue;
      }
      if (
        wideCount === 2 &&
        isWide(cards[0]) !== isWide(cards[1]) &&
        isWide(cards[2]) !== isWide(cards[3])
      ) {
        const pairSpans = (i, j) => {
          const wideFirst = isWide(cards[i]);
          const big = hasWideTable(cards[wideFirst ? i : j]) ? 8 : 7;
          const small = 12 - big;
          return wideFirst ? [big, small] : [small, big];
        };
        applySpans(cards, [...pairSpans(0, 1), ...pairSpans(2, 3)]);
        grid.dataset.packMode = 'row';
        continue;
      }
    }

    grid.dataset.packMode = 'measure';
    const hasNormal = cards.some((c) => !isWide(c) && !isFull(c));
    const spans = cards.map((c) => {
      if (isFull(c)) return 12;
      if (isWide(c)) return baseCols === 3 ? (hasNormal ? 8 : 12) : 12;
      return baseCols === 3 ? 4 : 6;
    });
    applySpans(cards, spans);
    if (spans.every((s) => s === 12)) {
      grid.dataset.packMode = 'row';
    } else {
      packMasonry(grid, cards, gap);
    }
  }

  sheet.dataset.balanced = '';
}
if (page) {
  setupOffline(page);
  const id = page.dataset.page;
  write('recent', [id, ...read('recent', []).filter((key) => key !== id)].slice(0, 6));
  const toc = $('#toc'),
    links = [...toc.querySelectorAll('a')];
  const panel = page.querySelector('.margin');
  const panelTrigger = page.querySelector('.panel-trigger');
  const panelClose = panel.querySelector('.panel-close');
  const sheet = page.querySelector('.chapters');
  const spotlight = page.querySelector('[data-card-spotlight]');
  const selectedKinds = new Set();
  const allFilterButtons = [...page.querySelectorAll('[data-kind-filter]')];
  const specificKinds = allFilterButtons.map((btn) => btn.dataset.kindFilter).filter(Boolean);
  const metaCountEl = page.querySelector('[data-card-count]');
  const kindSummaryEl = page.querySelector('[data-kind-summary]');
  const totalCardCount = Number(metaCountEl?.dataset.cardCount || page.querySelectorAll('.card').length);
  let frame = 0;
  function queueBalance() {
    if (root.dataset.view !== 'quick') {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      resetQuickLayout(sheet);
      return;
    }
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (root.dataset.view === 'quick') balanceChapters(sheet);
    });
  }
  let previousWidth;
  new ResizeObserver(([entry]) => {
    if (previousWidth === entry.contentRect.width) return;
    previousWidth = entry.contentRect.width;
    queueBalance();
  }).observe(sheet);
  document.fonts.ready.then(queueBalance);
  const mobile = matchMedia('(max-width:700px)');
  function currentRailKey() {
    return root.dataset.view === 'read' ? 'railRead' : 'railQuick';
  }
  function isRailOpen() {
    if (panel.hasAttribute('popover')) return panel.matches(':popover-open');
    return root.dataset[currentRailKey()] !== 'collapsed';
  }
  function syncPanelControls() {
    const isPopover = panel.hasAttribute('popover');
    const open = isRailOpen();
    if (panelTrigger) panelTrigger.setAttribute('aria-expanded', String(open));
    if (panelClose) {
      panelClose.textContent = isPopover ? '关闭 ×' : '收起 ×';
      panelClose.setAttribute('aria-label', isPopover ? '关闭目录与工具' : '收起目录与工具');
    }
  }
  function sizeToc() {
    const useDrawer = mobile.matches;
    if (useDrawer && typeof panel.showPopover === 'function') {
      panel.setAttribute('popover', 'auto');
    } else {
      panel.removeAttribute('popover');
    }
    toc.open = useDrawer || !mobile.matches;
    syncPanelControls();
  }
  sizeToc();
  mobile.addEventListener('change', sizeToc);
  panel.addEventListener('toggle', syncPanelControls);
  if (panelTrigger) {
    panelTrigger.onclick = () => {
      if (panel.hasAttribute('popover')) {
        panel.togglePopover();
      } else if (root.dataset.view === 'quick') {
        preference('railQuick', 'open', 'rail:quick');
        syncPanelControls();
        queueBalance();
      } else {
        preference('railRead', 'open', 'rail:read');
        syncPanelControls();
      }
    };
  }
  if (panelClose) {
    panelClose.onclick = () => {
      if (panel.hasAttribute('popover')) {
        panel.hidePopover();
      } else if (root.dataset.view === 'quick') {
        preference('railQuick', 'collapsed', 'rail:quick');
        syncPanelControls();
        queueBalance();
      } else {
        preference('railRead', 'collapsed', 'rail:read');
        syncPanelControls();
      }
    };
  }
  toc.addEventListener('click', (event) => {
    if (!event.target.closest('a')) return;
    if (panel.hasAttribute('popover')) panel.hidePopover();
    else if (mobile.matches) toc.open = false;
  });

  let spotlightCardId = '';
  let highlightReturnTimer;
  function syncSpotlightPin() {
    if (!spotlight || !spotlightCardId) return;
    const pinBtn = spotlight.querySelector('[data-spotlight-pin]');
    if (!pinBtn) return;
    const pinned = read('pins', []).includes(id + '#' + spotlightCardId);
    pinBtn.setAttribute('aria-pressed', String(pinned));
    pinBtn.textContent = pinned ? '已固定到首页' : '固定到首页';
  }
  function getSpotlightCards() {
    return [...page.querySelectorAll('.card:not([hidden])')];
  }
  function openSpotlight(cardId, { updateHash = false } = {}) {
    if (!spotlight || !cardId) return false;
    const heading = document.getElementById(cardId);
    const card = heading?.closest('.card');
    if (!card) return false;
    spotlightCardId = cardId;
    const groupTitle = card.closest('.group')?.dataset.groupTitle || '';
    spotlight.querySelector('[data-spotlight-path]').textContent =
      page.dataset.pageTitle + (groupTitle ? ' / ' + groupTitle : '');
    const kindEl = spotlight.querySelector('[data-spotlight-kind]');
    kindEl.textContent = card.dataset.kindLabel || '';
    kindEl.dataset.kind = card.dataset.kind || '';
    spotlight.querySelector('[data-spotlight-title]').textContent = heading.textContent;

    const clonedProse = card.querySelector('.prose').cloneNode(true);
    for (const fold of clonedProse.querySelectorAll('.fold-code')) {
      const origId = fold.getAttribute('aria-controls');
      const tail = origId && clonedProse.querySelector(`[id="${origId}"]`);
      if (tail) {
        const nextId = 'spotlight:' + origId;
        tail.id = nextId;
        fold.setAttribute('aria-controls', nextId);
      }
    }
    for (const copyBtn of clonedProse.querySelectorAll('[data-code="copy"]')) {
      delete copyBtn.dataset.copied;
      if (copyBtn.dataset.originalLabel) {
        copyBtn.textContent = copyBtn.dataset.originalLabel;
        delete copyBtn.dataset.originalLabel;
      }
    }
    spotlight.querySelector('[data-spotlight-prose]').replaceChildren(...clonedProse.childNodes);

    const linksBox = spotlight.querySelector('[data-spotlight-links]');
    linksBox.replaceChildren(
      ...[...card.querySelectorAll('.section-menu a')].map((a) => a.cloneNode(true)),
    );

    const cards = getSpotlightCards();
    const idx = cards.indexOf(card);
    const prevBtn = spotlight.querySelector('[data-spotlight-prev]');
    const nextBtn = spotlight.querySelector('[data-spotlight-next]');
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx < 0 || idx >= cards.length - 1;
    syncSpotlightPin();

    if (updateHash) {
      const url = new URL(location.href);
      url.hash = cardId;
      if (url.href !== location.href) history.replaceState(history.state, '', url);
    }
    if (!spotlight.open) spotlight.showModal();
    return true;
  }

  if (spotlight) {
    for (const closeBtn of spotlight.querySelectorAll('[data-spotlight-close]')) {
      closeBtn.onclick = () => spotlight.close();
    }
    spotlight.addEventListener('click', (event) => {
      if (event.target === spotlight) {
        const box = spotlight.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        ) {
          spotlight.close();
        }
      }
    });
    spotlight.addEventListener('close', () => {
      const heading = spotlightCardId && document.getElementById(spotlightCardId);
      const card = heading?.closest('.card');
      if (card) {
        card.scrollIntoView({ block: 'center', behavior: 'smooth' });
        card.classList.add('is-spotlight-return');
        clearTimeout(highlightReturnTimer);
        highlightReturnTimer = setTimeout(() => card.classList.remove('is-spotlight-return'), 1800);
      }
    });
    spotlight.querySelector('[data-spotlight-share]')?.addEventListener('click', async (event) => {
      const btn = event.currentTarget;
      try {
        const url = new URL(location.href);
        url.searchParams.delete('q');
        url.hash = spotlightCardId;
        await navigator.clipboard.writeText(url.href);
        markCopied(btn, true);
        notice('已复制卡片链接');
      } catch {
        notice('浏览器未允许复制，可手动选择文本。');
      }
    });
    spotlight.querySelector('[data-spotlight-pin]')?.addEventListener('click', () => {
      if (!spotlightCardId) return;
      toggle('pins', id + '#' + spotlightCardId);
      refresh();
      syncSpotlightPin();
      const pinned = read('pins', []).includes(id + '#' + spotlightCardId);
      notice(pinned ? '已固定到首页' : '已取消固定');
    });
    spotlight.querySelector('[data-spotlight-prev]')?.addEventListener('click', () => {
      const cards = getSpotlightCards();
      const current = document.getElementById(spotlightCardId)?.closest('.card');
      const idx = cards.indexOf(current);
      if (idx > 0) {
        const prevId = cards[idx - 1].querySelector('h3')?.id;
        if (prevId) openSpotlight(prevId, { updateHash: true });
      }
    });
    spotlight.querySelector('[data-spotlight-next]')?.addEventListener('click', () => {
      const cards = getSpotlightCards();
      const current = document.getElementById(spotlightCardId)?.closest('.card');
      const idx = cards.indexOf(current);
      if (idx >= 0 && idx < cards.length - 1) {
        const nextId = cards[idx + 1].querySelector('h3')?.id;
        if (nextId) openSpotlight(nextId, { updateHash: true });
      }
    });
  }

  function refresh() {
    for (const button of page.querySelectorAll('[data-view-choice]'))
      button.setAttribute('aria-pressed', String(root.dataset.view === button.dataset.viewChoice));
    $('#density').textContent = root.dataset.density === 'compact' ? '舒适排版' : '紧凑排版';
    const isFav = read('favorites', []).includes(id);
    $('#favorite').textContent = isFav ? '取消收藏' : '收藏主题';
    const heroFav = page.querySelector('[data-favorite-toggle]');
    if (heroFav) {
      heroFav.setAttribute('aria-pressed', String(isFav));
      heroFav.querySelector('span').textContent = isFav ? '已收藏' : '收藏主题';
    }
    const pins = read('pins', []);
    for (const btn of page.querySelectorAll('[data-pin]')) {
      const pinned = pins.includes(id + '#' + btn.dataset.pin);
      btn.setAttribute('aria-pressed', String(pinned));
      btn.title = pinned ? '取消固定' : '固定到首页';
      btn.closest('.card')?.classList.toggle('is-pinned', pinned);
    }
    syncSpotlightPin();
  }
  function applyKindFilter() {
    const outlines = toc.querySelectorAll('.toc-group');
    let groupIdx = 0;
    let totalVisible = 0;
    for (const group of page.querySelectorAll('.group')) {
      const outline = outlines[groupIdx++];
      let visibleCards = 0;
      for (const card of group.querySelectorAll('.card')) {
        const match = selectedKinds.size === 0 || selectedKinds.has(card.dataset.kind);
        card.hidden = !match;
        if (match) {
          visibleCards++;
          totalVisible++;
        }
        const cardId = card.querySelector('h3')?.id;
        const tocLink = outline?.querySelector(`a[href="#${cardId}"]`);
        if (tocLink) tocLink.hidden = !match;
      }
      group.hidden = visibleCards === 0;
      if (outline) outline.hidden = visibleCards === 0;
    }
    for (const btn of allFilterButtons) {
      const k = btn.dataset.kindFilter;
      const pressed = k ? selectedKinds.has(k) : selectedKinds.size === 0;
      btn.setAttribute('aria-pressed', String(pressed));
    }
    if (kindSummaryEl) {
      kindSummaryEl.textContent =
        selectedKinds.size === 0
          ? `全部 · ${totalCardCount}`
          : `已选 ${selectedKinds.size} 类 · ${totalVisible}/${totalCardCount}`;
    }
    if (metaCountEl) {
      metaCountEl.textContent =
        selectedKinds.size === 0
          ? `${totalCardCount} 张卡片`
          : `已筛选 ${totalVisible} / ${totalCardCount} 张卡片`;
    }
    if (panelTrigger) {
      if (selectedKinds.size > 0) panelTrigger.dataset.filterCount = String(selectedKinds.size);
      else delete panelTrigger.dataset.filterCount;
    }
  }
  function arrangeCards() {
    const quick = root.dataset.view === 'quick';
    const outlines = toc.querySelectorAll('.toc-group');
    let group = 0;
    for (const grid of page.querySelectorAll('.grid')) {
      const sorted = [...grid.children].sort((a, b) =>
        quick ? b.dataset.priority - a.dataset.priority : a.dataset.order - b.dataset.order,
      );
      grid.append(...sorted);
      const outline = outlines[group++];
      const entries = new Map([...outline.querySelectorAll('a')].map((a) => [a.hash, a]));
      outline.append(...sorted.map((card) => entries.get('#' + card.querySelector('h3').id)));
    }
  }
  const densities = { quick: 'compact', read: 'normal' };
  for (const view of Object.keys(densities)) {
    try {
      densities[view] = localStorage.getItem('ref:density:' + view) || densities[view];
    } catch {}
  }
  for (const button of page.querySelectorAll('[data-view-choice]')) {
    button.onclick = () => {
      const view = button.dataset.viewChoice;
      preference('view', view);
      root.dataset.density = densities[view];
      sizeToc();
      arrangeCards();
      refresh();
      queueBalance();
      schedule();
    };
  }
  $('#density').onclick = () => {
    const view = root.dataset.view;
    densities[view] = root.dataset.density === 'compact' ? 'normal' : 'compact';
    preference('density', densities[view], 'density:' + view);
    refresh();
    queueBalance();
  };
  function toggleFavorite() {
    toggle('favorites', id);
    refresh();
  }
  $('#favorite').onclick = toggleFavorite;
  const heroFav = page.querySelector('[data-favorite-toggle]');
  if (heroFav) heroFav.onclick = toggleFavorite;
  for (const btn of allFilterButtons) {
    btn.onclick = () => {
      const kind = btn.dataset.kindFilter;
      if (!kind) {
        selectedKinds.clear();
      } else {
        if (selectedKinds.has(kind)) selectedKinds.delete(kind);
        else selectedKinds.add(kind);
        if (specificKinds.length > 0 && selectedKinds.size >= specificKinds.length) {
          selectedKinds.clear();
        }
      }
      applyKindFilter();
      queueBalance();
      schedule();
    };
  }
  $('#print').onclick = () => window.print();
  arrangeCards();
  decorateCode(page);
  refresh();
  if (root.dataset.view === 'quick') balanceChapters(sheet);
  if (location.hash) {
    try {
      const targetId = decodeURIComponent(location.hash.slice(1));
      const targetEl = targetId && document.getElementById(targetId);
      if (targetEl?.closest('.card')) {
        openSpotlight(targetId);
      } else if (targetEl) {
        targetEl.scrollIntoView({ block: 'start' });
      }
    } catch {}
  }
  let scheduled = false;
  function activeHeading() {
    scheduled = false;
    const headings = [...page.querySelectorAll('.card:not([hidden]) h3[id]')];
    // Two quick cards can share a row. Keep the chosen anchor active on short pages too.
    const target = headings.find((heading) => '#' + heading.id === location.hash);
    const passed = headings.filter((heading) => heading.getBoundingClientRect().top <= 120);
    const lastTop = passed.at(-1)?.getBoundingClientRect().top;
    const active = target && target.getBoundingClientRect().top >= 0 &&
      target.getBoundingClientRect().bottom < window.innerHeight
      ? target
      : passed.find((heading) => heading.getBoundingClientRect().top === lastTop) || headings[0];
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
  window.addEventListener('hashchange', schedule);
  document.addEventListener('click', (event) => {
    const menu = page.querySelector('.section-more[open]');
    if (menu && !menu.contains(event.target)) menu.open = false;
  });
  page.addEventListener('keydown', (event) => {
    const menu = event.target.closest('.section-more[open]');
    if (event.key === 'Escape' && menu) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
    const canvas = event.target.closest('.mermaid-canvas[data-mermaid-zoom]');
    if (canvas && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      canvas.click();
    }
  });
  schedule();
  const mermaidLightbox = page.querySelector('[data-mermaid-lightbox]');
  let activeMermaidSource = '';
  if (mermaidLightbox) {
    mermaidLightbox
      .querySelector('[data-mermaid-lightbox-close]')
      ?.addEventListener('click', () => mermaidLightbox.close());
    mermaidLightbox.addEventListener('click', (event) => {
      if (event.target === mermaidLightbox) {
        const box = mermaidLightbox.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        ) {
          mermaidLightbox.close();
        }
      }
    });
  }
  const copyTimers = new WeakMap();
  function markCopied(btn, restoreText) {
    const prevTimer = copyTimers.get(btn);
    if (prevTimer) clearTimeout(prevTimer);
    if (restoreText && !btn.dataset.originalLabel) {
      btn.dataset.originalLabel = btn.textContent;
    }
    btn.dataset.copied = 'true';
    if (restoreText) btn.textContent = '已复制';
    const t = setTimeout(() => {
      delete btn.dataset.copied;
      if (restoreText && btn.dataset.originalLabel) {
        btn.textContent = btn.dataset.originalLabel;
      }
      copyTimers.delete(btn);
    }, 1500);
    copyTimers.set(btn, t);
  }
  page.addEventListener('click', async (event) => {
    const zoomTrigger = event.target.closest('[data-mermaid-zoom]');
    if (zoomTrigger && !event.target.closest('[data-mermaid-copy]')) {
      const figure = zoomTrigger.closest('.mermaid-diagram');
      const svg = figure?.querySelector('.mermaid-canvas svg');
      if (figure && svg && mermaidLightbox) {
        activeMermaidSource = figure.dataset.mermaidSource || '';
        const title =
          figure.closest('.card')?.querySelector('h3')?.textContent ||
          figure.closest('[data-card-spotlight]')?.querySelector('[data-spotlight-title]')?.textContent ||
          '图表大图';
        mermaidLightbox.querySelector('[data-mermaid-lightbox-title]').textContent = title;
        mermaidLightbox
          .querySelector('[data-mermaid-lightbox-stage]')
          .replaceChildren(svg.cloneNode(true));
        if (!mermaidLightbox.open) mermaidLightbox.showModal();
      }
      return;
    }
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.classList.contains('fold-code')) {
      toggleFold(btn);
      queueBalance();
      return;
    }
    if (btn.dataset.focusCard) {
      openSpotlight(btn.dataset.focusCard, { updateHash: true });
      return;
    }
    try {
      if (btn.dataset.mermaidCopy !== undefined || btn.dataset.mermaidLightboxCopy !== undefined) {
        const source =
          btn.dataset.mermaidLightboxCopy !== undefined
            ? activeMermaidSource
            : btn.closest('.mermaid-diagram')?.dataset.mermaidSource || '';
        await navigator.clipboard.writeText(source);
        markCopied(btn, false);
        notice('已复制 Mermaid 源码');
        return;
      }
      if (btn.dataset.pin) {
        toggle('pins', id + '#' + btn.dataset.pin);
        refresh();
        notice(btn.getAttribute('aria-pressed') === 'true' ? '已固定到首页' : '已取消固定');
      }
      if (btn.dataset.share) {
        const url = new URL(location.href);
        url.searchParams.delete('q');
        url.hash = btn.dataset.share;
        await navigator.clipboard.writeText(url.href);
        markCopied(btn, false);
        notice('已复制卡片链接');
      }
      if (btn.dataset.code === 'copy') {
        const pre = btn.closest('.example').querySelector('pre');
        await navigator.clipboard.writeText(pre.textContent.replace(/\n$/, ''));
        markCopied(btn, true);
        notice('已复制完整内容');
      }
    } catch {
      notice('浏览器未允许复制，可手动选择文本。');
    }
  });
}
