import { read, write, notice } from './storage.js';
export function setupOffline(page) {
  const button = document.querySelector('#offline');
  if (import.meta.env.DEV || !('serviceWorker' in navigator)) {
    button.hidden = true;
    return;
  }
  button.onclick = async () => {
    button.disabled = true;
    try {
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
          e.data ? resolve() : reject(Error('保存失败'));
        };
        registration.active.postMessage({ type: 'save', id: page.dataset.page }, [channel.port2]);
      });
      write('offline', [...new Set([...read('offline', []), page.dataset.page])]);
      notice('已保存本主题、Markdown 和离线搜索资源');
    } catch {
      notice('离线保存失败，可联网后重试');
    } finally {
      button.disabled = false;
    }
  };
}
