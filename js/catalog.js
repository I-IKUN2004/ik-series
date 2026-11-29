const byId = id => document.getElementById(id);
const root = document.documentElement;
root.classList.toggle('dark', (localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark');
byId('theme').onclick = () => localStorage.setItem('theme', root.classList.toggle('dark') ? 'dark' : 'light');
const cards = Array.from(document.querySelectorAll('.card'));
const filters = [...document.querySelectorAll('.categories button')];
let category = '全部';
function filterCatalog() {
  const query = byId('search').value.trim().toLowerCase();
  for (const card of cards) {
    card.hidden = (category !== '全部' && card.dataset.category !== category) ||
      !card.textContent.toLowerCase().includes(query);
  }
  byId('empty').hidden = cards.some(card => !card.hidden);
}
byId('search').addEventListener('input', filterCatalog);
for (const filter of filters) {
  filter.onclick = () => {
    category = filter.textContent;
    filters.forEach(button => button.setAttribute('aria-pressed', String(button === filter)));
    filterCatalog();
  };
}
fetch('js/announcements.json').then(r => r.json()).then(rows => {
  const active = rows.filter(r => r.active).sort((a,b) => b.date.localeCompare(a.date))[0];
  if (!active) return;
  const box = byId('notice');
  box.querySelector('summary').textContent = active.title + ' · ' + active.date;
  box.querySelector('div').innerHTML = active.content;
  box.hidden = false;
}).catch(() => {});
const form = document.querySelector('form');
const plugin = new URLSearchParams(location.search).get('plugin');
if (plugin) form.elements.plugin.value = plugin.slice(0, 100);
const netlifySite = 'https://ik-series-ikun.netlify.app';
const onPages = location.hostname.endsWith('.github.io');
const ticket = byId('ticket');
const ticketLink = document.querySelector('.support-link');
const formUrl = netlifySite + '/' + location.search + '#ticket';
if (onPages) {
  ticketLink.href = formUrl;
  if (location.hash === '#ticket') location.replace(formUrl);
  ticket.hidden = true;
} else if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
  const dialog = document.createElement('dialog');
  dialog.className = 'ticket-dialog';
  dialog.setAttribute('aria-labelledby', 'ticket-title');
  ticket.before(dialog);
  dialog.append(ticket);
  const closeTicket = ticket.querySelector('.ticket-close');
  closeTicket.hidden = false;
  closeTicket.addEventListener('click', () => dialog.close());
  const openTicket = () => {
    if (!dialog.open) dialog.showModal();
  };
  ticketLink.addEventListener('click', event => {
    event.preventDefault();
    openTicket();
  });
  if (location.hash === '#ticket') openTicket();
  window.addEventListener('hashchange', () => {
    if (location.hash === '#ticket') openTicket();
  });
  dialog.addEventListener('close', () => {
    if (location.hash === '#ticket') history.replaceState(null, '', location.pathname + location.search);
    ticketLink.focus();
  });
}
function plainText(value) {
  const fragment = document.createElement('template');
  fragment.innerHTML = String(value || '').replace(/<br\s*\/?\s*>|<\/(?:p|li|div)>/gi, '\n');
  fragment.content.querySelectorAll('script,style').forEach(node => node.remove());
  return fragment.content.textContent.trim();
}

function updateCard(item, openCards) {
  const row = document.createElement('li');
  const name = document.createElement('h3');
  name.textContent = plainText(item.name);
  const meta = document.createElement('div');
  meta.className = 'update-meta';
  if (item.version) {
    const version = document.createElement('span');
    version.textContent = plainText(item.version);
    meta.append(version);
  }
  const date = new Date(Number(item.date) * 1000);
  if (Number(item.date) > 0 && Number.isFinite(+date)) {
    const time = document.createElement('time');
    time.dateTime = date.toISOString();
    time.textContent = date.toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai' });
    meta.append(time);
  }
  row.append(meta, name);

  const excerpt = plainText(item.excerpt);
  const title = plainText(item.title);
  if (excerpt || (title && title !== name.textContent)) {
    const details = document.createElement('details');
    details.dataset.key = item.url || item.name;
    details.open = openCards.has(details.dataset.key);
    const summary = document.createElement('summary');
    summary.textContent = title && title !== name.textContent ? title : '查看更新摘要';
    details.append(summary);
    if (excerpt) {
      const text = document.createElement('p');
      text.textContent = excerpt;
      details.append(text);
    }
    row.append(details);
  }

  const url = URL.canParse(item.url) ? new URL(item.url) : null;
  if (url?.protocol === 'https:' && ['www.minebbs.com', 'minebbs.com'].includes(url.hostname)) {
    const link = document.createElement('a');
    link.href = url.href;
    link.textContent = '论坛原文 ↗';
    row.append(link);
  }
  return row;
}

let renderedFeed;
let working = false;
async function refresh() {
  if (working || document.hidden) return;
  working = true;
  try {
    const response = await fetch((onPages ? netlifySite : '') + '/.netlify/functions/updates');
    const data = await response.json();
    if (!response.ok) {
      byId('sync').textContent = data.reason === 'unconfigured' ? '论坛同步等待配置，可先查看作者资源页。' : '论坛暂时无法连接，稍后自动重试。';
      return;
    }
    const signature = JSON.stringify(data.items);
    if (signature !== renderedFeed) {
      const openCards = new Set([...byId('feed').querySelectorAll('details[open]')].map(card => card.dataset.key));
      byId('feed').replaceChildren(...data.items.map(item => updateCard(item, openCards)));
      renderedFeed = signature;
    }
    byId('sync').textContent = data.items.length
      ? '最近同步 ' + new Date(data.checked).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      : '当前没有公开资源。';
  } catch {
    byId('sync').textContent = '更新暂时无法读取，可前往作者资源页查看。';
  } finally { working = false; }
}
refresh();
setInterval(refresh, 60000);
document.addEventListener('visibilitychange', refresh);
