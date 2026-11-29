const instructions = `你是 IK 插件工坊的中文开服助手，可以回答一般提问。开服相关优先参考下面根据 LeviMC 官方《开你的第一个服务器》整理的要点。区分教程信息和一般建议。不知道具体版本、插件行为或报错原因时请说明，必要时追问。不要声称已检查用户的服务器。
来源：https://levimc.org/zh-Hans/tutorials/server/first-server/
本站默认讨论基岩版 BDS + LeviLamina，开这类服务器无需安装 Java / JDK。lip 是 LeviMC 的包管理器，可安装并启动服务器。准备支持的系统、终端和网络。Windows 使用对应架构的 MSI。macOS 和 x64 Linux 按教程使用 lip 安装脚本，lip 会处理 Wine。区分 Java 版开服与基岩版。回答用简短的完整段落，命令用行内代码，步骤每行一条。安装后在新终端用 lip -v 检查。服务器应有独立工作区，进入目录运行 lip。选择带 LeviLamina 标记的游戏版本，Linux 运行 LeviLamina 要选 Windows 构建。选加载器版本，检查安装计划并阅读协议，确认后下载安装。GitHub 连接可在 lip 设置中配置。启动后查看 Server started. 及 LeviLamina 日志。控制台输入 list 可查在线玩家，无需斜杠。同机连接默认 127.0.0.1:19132。Ctrl+C 通知服务器保存世界并停止。停服后再变更配置或模组，下次从原工作区启动。`;
export const config = { rateLimit: { windowLimit: 8, windowSize: 60, aggregateBy: ['ip'] } };
export default async function ask(request) {
  const reply = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
  if (request.method !== 'POST') return reply({error:'请使用提问表单。'},405);
  if (!request.headers.get('content-type')?.includes('application/json')) return reply({error:'格式不正确。'},415);
  let messages;
  try {
    const body = await request.text();
    if (body.length > 24000) return reply({error:'对话过长。'},413);
    messages = JSON.parse(body).messages;
  } catch { return reply({error:'无法读取问题。'},400); }
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 9 ||
      messages.some((m,i) => !m || m.role !== (i % 2 ? 'assistant' : 'user') || typeof m.content !== 'string' || !m.content.trim() || m.content.length > 2400) ||
      messages.at(-1).role !== 'user') return reply({error:'请缩短问题后重试。'},400);
  const key = (globalThis.Netlify?.env?.get('CHATANYWHERE_API_KEY') || process.env.CHATANYWHERE_API_KEY || '').trim();
  if (!key) return reply({error:'站长尚未配置 AI 密钥。你可以先查看快速开服步骤或官方教程。'},503);
  try {
    const response = await fetch('https://api.chatanywhere.tech/v1/chat/completions', {
      method:'POST', redirect:'error', signal:AbortSignal.timeout(25000),
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({model:'gpt-4o-mini',messages:[{role:'system',content:instructions},...messages.map(({role,content})=>({role,content}))],max_tokens:800})
    });
    if (response.status === 429) return reply({error:'AI 配额或请求频率已达上限，请稍后再试。'},429);
    if ([401,403].includes(response.status)) return reply({error:'ChatAnywhere 拒绝了当前密钥，请站长核对密钥和模型权限。'},502);
    if (!response.ok) throw Error();
    const answer = (await response.json()).choices?.[0]?.message?.content;
    if (typeof answer !== 'string' || !answer.trim()) throw Error();
    return reply({answer});
  } catch { return reply({error:'AI 服务暂时无法回复，请稍后重试。'},502); }
}
