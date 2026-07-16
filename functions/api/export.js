function csvEscape(value) {
  const s = String(value ?? '');
  if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const key = url.searchParams.get('key');

  if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) {
    return new Response('unauthorized', { status: 401 });
  }

  const { results } = await env.DB.prepare(
    'SELECT id, name, count, transport, created_at FROM registrations ORDER BY id ASC'
  ).all();

  const header = ['編號', '姓名', '報名人數', '交通方式', '報名時間'];
  const rows = results.map(r => [r.id, r.name, r.count, r.transport, r.created_at]);
  const csv = [header, ...rows].map(row => row.map(csvEscape).join(',')).join('\r\n');

  // BOM so Excel opens UTF-8 Chinese text correctly
  const bom = '﻿';

  return new Response(bom + csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="金鳳寺會靈報名名單.csv"'
    }
  });
}
