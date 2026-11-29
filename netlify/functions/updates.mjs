const api = 'https://open.minebbs.com/api/openapi/v1/';
export default async function updates(request) {
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } });
  const token = process.env.MINEBBS_TOKEN;
  const failure = (reason, status) => Response.json({ reason }, { status, headers: { 'Cache-Control': 'no-store' } });
  if (!token) return failure('unconfigured', 503);
  const signal = AbortSignal.timeout(12000);
  async function read(path) {
    const response = await fetch(api + path, { headers: { Authorization: 'Bearer ' + token }, signal, redirect: 'error' });
    if (!response.ok) throw Error('upstream');
    const result = await response.json();
    if (result.status === 4009) return [];
    if (result.status !== 2000 || !Array.isArray(result.data)) throw Error('upstream');
    return result.data;
  }
  try {
    const resources = new Map();
    for (let page = 1; page <= 500; page++) {
      const before = resources.size;
      for (const item of await read('resources?page=' + page)) resources.set(item.resource_id, item);
      if (resources.size === before) break;
    }
    const latest = [...resources.values()].filter(r => r.resource_state === 'visible' && Number(r.user_id) === 97513)
      .sort((a,b) => b.last_update - a.last_update).slice(0,6);
    const items = await Promise.all(latest.map(async r => {
      const logs = await read('resources/' + Number(r.resource_id) + '/updates');
      const log = logs.sort((a,b) => b.post_date - a.post_date)[0];
      return { name: r.title, version: r.version, date: r.last_update, title: log?.title,
        excerpt: String(log?.message || r.tag_line || '').slice(0,400),
        url: log?.view_url || r.view_url };
    }));
    return Response.json({ items, checked: Date.now() }, { headers: {
      'Access-Control-Allow-Origin': 'https://i-ikun2004.github.io',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=60'
    } });
  } catch {
    return failure('upstream', 502);
  }
}
