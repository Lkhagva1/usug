// Vercel serverless: зураг байршуулах (браузер дээр жижигрүүлсэн JPEG, base64)
import { put } from '@vercel/blob';

export const config = { api: { bodyParser: { sizeLimit: '4mb' } } };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const pw = process.env.ADMIN_PASSWORD;
  if (pw && req.headers['x-admin-password'] !== pw) return res.status(401).json({ error: 'Нууц үг буруу' });
  const { data } = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  if (typeof data !== 'string') return res.status(400).json({ error: 'Зураг алга' });
  const buf = Buffer.from(data.replace(/^data:image\/\w+;base64,/, ''), 'base64');
  if (buf.length > 3.5 * 1024 * 1024) return res.status(413).json({ error: 'Зураг хэт том' });
  const blob = await put('usug/img/' + Date.now() + '-' + Math.random().toString(36).slice(2, 7) + '.jpg', buf, { access: 'public', contentType: 'image/jpeg', addRandomSuffix: false });
  return res.status(200).json({ url: blob.url });
}
