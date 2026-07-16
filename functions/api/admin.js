function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' }
  });
}

function isAuthorized(request, env) {
  const url = new URL(request.url);
  const key = url.searchParams.get('key') || request.headers.get('x-admin-key');
  return Boolean(env.ADMIN_KEY) && key === env.ADMIN_KEY;
}

export async function onRequestGet(context) {
  const { request, env } = context;

  if (!isAuthorized(request, env)) {
    return json({ error: '密碼錯誤或未設定' }, 401);
  }

  const { results } = await env.DB.prepare(
    'SELECT id, name, count, transport, created_at FROM registrations ORDER BY id DESC'
  ).all();

  const totalPeople = results.reduce((sum, r) => sum + r.count, 0);

  return json({ results, totalRegistrations: results.length, totalPeople });
}
