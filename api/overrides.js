// Vercel serverless: GET -> засварын JSON, POST -> хадгалах
import { put, list } from '@vercel/blob';

const KEY = 'usug/overrides.json';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    try {
      const { blobs } = await list({ prefix: KEY, limit: 1 });
      if (!blobs.length) return res.status(200).json({});
      const r = await fetch(blobs[0].url + '?t=' + Date.now());
      return res.status(200).json(await r.json());
    } catch (e) {
      return res.status(200).json({});
    }
  }
  if (req.method === 'POST') {
    const pw = process.env.ADMIN_PASSWORD; // тохируулаагүй бол нууц үг асуухгүй
    if (pw && req.headers['x-admin-password'] !== pw) return res.status(401).json({ error: 'Нууц үг буруу' });
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!body || typeof body !== 'object') return res.status(400).json({ error: 'Буруу өгөгдөл' });
    const text = JSON.stringify(body);
    if (text.length > 900000) return res.status(413).json({ error: 'Хэт том' });
    await put(KEY, text, { access: 'public', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true });
    return res.status(200).json({ ok: true });
  }
  return res.status(405).end();
}
