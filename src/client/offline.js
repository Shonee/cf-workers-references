import { read, write, notice } from './storage.js';

export function setupOffline(page) {
  const button = document.querySelector('#offline');
  const removeBtn = document.querySelector('#offline-remove');
  const docId = page.dataset.page;
  if (import.meta.env.DEV || !('serviceWorker' in navigator)) {
    button.hidden = true;
    if (removeBtn) removeBtn.hidden = true;
    return;
  }

  function syncState() {
    const saved = read('offline', []).includes(docId);
    button.textContent = saved ? '更新离线副本' : '离线保存';
    button.dataset.saved = String(saved);
    if (removeBtn) removeBtn.hidden = !saved;
  }

  async function sendWorker(payload) {
    const base = document.documentElement.dataset.base || '';
    await navigator.serviceWorker.register(base + '/offline-worker.js', { scope: base + '/' });
    const registration = await navigator.serviceWorker.ready;
    const channel = new MessageChannel();
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        channel.port1.close();
        reject(Error('超时'));
      }, 60000);
      channel.port1.onmessage = (e) => {
        clearTimeout(timer);
        channel.port1.close();
        e.data ? resolve() : reject(Error('操作失败'));
      };
      registration.active.postMessage(payload, [channel.port2]);
    });
  }

  syncState();

  button.onclick = async () => {
    button.disabled = true;
    if (removeBtn) removeBtn.disabled = true;
    try {
      await sendWorker({ type: 'save', id: docId });
      write('offline', [...new Set([...read('offline', []), docId])]);
      syncState();
      notice('已保存本主题、Markdown 和离线搜索资源');
    } catch {
      notice('离线保存失败，可联网后重试');
    } finally {
      button.disabled = false;
      if (removeBtn) removeBtn.disabled = false;
    }
  };

  if (removeBtn) {
    removeBtn.onclick = async () => {
      button.disabled = true;
      removeBtn.disabled = true;
      try {
        await sendWorker({ type: 'delete', id: docId });
        write(
          'offline',
          read('offline', []).filter((id) => id !== docId),
        );
        syncState();
        notice('已移除本主题的离线副本');
      } catch {
        notice('移除离线副本失败，请重试');
      } finally {
        button.disabled = false;
        removeBtn.disabled = false;
      }
    };
  }
}
