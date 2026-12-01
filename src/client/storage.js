export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('ref:list:' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function write(key, value) {
  try {
    localStorage.setItem('ref:list:' + key, JSON.stringify(value));
  } catch {}
}
export function toggle(key, value) {
  const list = read(key, []);
  write(key, list.includes(value) ? list.filter((v) => v !== value) : [value, ...list]);
}
let noticeTimer;
export function notice(message) {
  const status = document.querySelector('#notice');
  status.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    status.textContent = '';
  }, 4500);
}
