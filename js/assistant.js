const form = document.querySelector('#question');
const input = document.querySelector('#ask');
const historyBox = document.querySelector('#history');
const statusBox = document.querySelector('#answer-status');
const history = [];
document.documentElement.classList.toggle('dark',(localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark':'light')) === 'dark');
if (location.hostname.endsWith('.github.io')) location.replace('https://ik-series-ikun.netlify.app/assistant.html');
function appendInline(parent, text) {
  // Keep code literal, including wildcards and backslashes in commands.
  for (const part of text.split(/(`[^`\n]+`)/g)) {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 1) {
      const code = document.createElement('code');
      code.textContent = part.slice(1,-1);
      parent.append(code);
      continue;
    }
    const plain = part.replace(/\\\*\\\*/g, '**');
    for (const segment of plain.split(/(\*\*[^\n]+?\*\*)/g)) {
      if (segment.startsWith('**') && segment.endsWith('**') && segment.length > 4) {
        const strong = document.createElement('strong');
        strong.textContent = segment.slice(2,-2);
        parent.append(strong);
      } else {
        parent.append(document.createTextNode(segment));
      }
    }
  }
}

function answerBody(content) {
  const body = document.createElement('div');
  body.className = 'answer-body';
  let code = null;
  let list = null;
  for (const line of content.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) {
      if (code) { code = null; continue; }
      const pre = document.createElement('pre');
      code = document.createElement('code');
      pre.append(code);
      body.append(pre);
      list = null;
    } else if (code) {
      code.append(document.createTextNode(line + '\n'));
    } else if (line.trim()) {
      const item = line.match(/^\s*(?:(\d+)\.|[-*])\s+(.+)$/);
      if (item) {
        const tag = item[1] ? 'ol' : 'ul';
        if (!list || list.localName !== tag) {
          list = document.createElement(tag);
          body.append(list);
        }
        const li = document.createElement('li');
        if (item[1]) li.value = Number(item[1]);
        appendInline(li,item[2]);
        list.append(li);
      } else {
        list = null;
        const p = document.createElement('p');
        appendInline(p,line.replace(/^#{1,6}\s+/, ''));
        body.append(p);
      }
    }
  }
  return body;
}

function addMessage(role, content) {
  const article = document.createElement('article');
  const title = document.createElement('strong');
  article.className = role;
  title.textContent = role === 'user' ? '你' : '开服助手';
  article.append(title, role === 'assistant' ? answerBody(content) : document.createTextNode(content));
  historyBox.append(article);
  historyBox.scrollTop = historyBox.scrollHeight;
}
document.querySelectorAll('.prompts button').forEach(button => button.onclick = () => {
  input.value = button.textContent;
  input.focus();
});
form.onsubmit = async event => {
  event.preventDefault();
  const question = input.value.trim();
  if (!question || form.querySelector('button').disabled) return;
  const current = {role:'user',content:question};
  form.querySelector('button').disabled = true;
  statusBox.textContent = '正在回答…';
  try {
    const response = await fetch('/.netlify/functions/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[...history.slice(-8),current]})});
    const data = await response.json();
    if (!response.ok || !data.answer) throw Error(data.error || '暂时无法回复。');
    addMessage('user',question);
    addMessage('assistant',data.answer);
    history.push(current,{role:'assistant',content:data.answer.slice(0,2400)});
    if (input.value.trim() === question) input.value = '';
    statusBox.textContent = '';
  } catch (error) {
    statusBox.textContent = error instanceof SyntaxError ? '服务暂时不可用，请稍后再试。' : error.message;
  } finally { form.querySelector('button').disabled = false; }
};
