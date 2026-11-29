const form = document.querySelector('#question');
const input = document.querySelector('#ask');
const historyBox = document.querySelector('#history');
const statusBox = document.querySelector('#answer-status');
const history = [];
document.documentElement.classList.toggle('dark',(localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark':'light')) === 'dark');
if (location.hostname.endsWith('.github.io')) location.replace('https://ik-series-ikun.netlify.app/assistant.html');
function addMessage(role, content) {
  const article = document.createElement('article');
  const title = document.createElement('strong');
  article.className = role;
  title.textContent = role === 'user' ? '你' : '开服助手';
  article.append(title,document.createTextNode(content));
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
