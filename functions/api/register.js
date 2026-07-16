function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' }
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: '資料格式錯誤' }, 400);
  }

  const name = (body.name ?? '').toString().trim().slice(0, 100);
  const count = Number.parseInt(body.count, 10);
  const transport = (body.transport ?? '').toString().trim();

  if (!name) return json({ error: '請填寫姓名' }, 400);
  if (!Number.isInteger(count) || count < 1 || count > 99) return json({ error: '人數需為 1-99 之間的整數' }, 400);
  if (transport !== '自行開車' && transport !== '搭車') return json({ error: '請選擇交通方式' }, 400);

  await env.DB.prepare(
    'INSERT INTO registrations (name, count, transport) VALUES (?, ?, ?)'
  ).bind(name, count, transport).run();

  return json({ success: true });
}
