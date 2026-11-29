const byId = id => document.getElementById(id);
const root = document.documentElement;
root.classList.toggle('dark', (localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark');
byId('theme').onclick = () => localStorage.setItem('theme', root.classList.toggle('dark') ? 'dark' : 'light');
const cards = Array.from(document.querySelectorAll('.card'));
byId('search').oninput = event => {
  const query = event.target.value.trim().toLowerCase();
  for (const card of cards) card.hidden = !card.textContent.toLowerCase().includes(query);
  byId('empty').hidden = cards.some(card => !card.hidden);
};
fetch('js/announcements.json').then(r => r.json()).then(rows => {
  const active = rows.filter(r => r.active).sort((a,b) => b.date.localeCompare(a.date))[0];
  if (!active) return;
  const box = byId('notice');
  box.querySelector('summary').textContent = active.title + ' · ' + active.date;
  box.querySelector('div').innerHTML = active.content;
  box.hidden = false;
}).catch(() => {});
const onPages = location.hostname.endsWith('.github.io');
if (onPages) {
  const link = document.createElement('a');
  link.className = 'action';
  link.href = 'https://ik-series-4djy.netlify.app/#ticket';
  link.textContent = '打开工单表单 ↗';
  document.querySelector('form').replaceWith(link);
}
let working = false;
async function refresh() {
  if (working || document.hidden) return;
  working = true;
  try {
    const response = await fetch((onPages ? 'https://ik-series-4djy.netlify.app' : '') + '/.netlify/functions/updates');
    const data = await response.json();
    if (!response.ok) {
      byId('sync').textContent = data.reason === 'unconfigured' ? '论坛同步等待配置，可先查看作者资源页。' : '论坛暂时无法连接，稍后自动重试。';
      return;
    }
    const rows = data.items.map(item => {
      const row = document.createElement('li');
      const url = new URL(item.url);
      const link = document.createElement('a');
      if (url.protocol === 'https:' && ['www.minebbs.com','minebbs.com'].includes(url.hostname)) link.href = url.href;
      link.textContent = [item.name,item.version].filter(Boolean).join(' · ');
      const desc = document.createElement('p');
      desc.textContent = [new Date(item.date * 1000).toLocaleDateString('zh-CN'),item.title,item.excerpt].filter(Boolean).join(' · ');
      row.append(link,desc);
      return row;
    });
    byId('feed').replaceChildren(...rows);
    byId('sync').textContent = rows.length ? '最近检查 ' + new Date(data.checked).toLocaleTimeString('zh-CN') : '当前没有公开资源。';
  } catch {
    byId('sync').textContent = '更新暂时无法读取，可前往作者资源页查看。';
  } finally { working = false; }
}
refresh();
setInterval(refresh, 60000);
document.addEventListener('visibilitychange', refresh);
