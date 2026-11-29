import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  clearSessionCookie,
  getAdminFromRequest,
  setSessionCookie,
} from './_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const admin = getAdminFromRequest(req);
    return res.status(200).json({ session: admin });
  }

  if (req.method === 'POST') {
    const { email, password } = (req.body || {}) as { email?: string; password?: string };
    const expectedEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const expectedPassword = process.env.ADMIN_PASSWORD || '';

    if (!expectedPassword) {
      return res.status(500).json({
        error: 'ADMIN_PASSWORD is not configured in Vercel Environment Variables.',
      });
    }

    const emailMatches = !expectedEmail || (email || '').trim().toLowerCase() === expectedEmail;
    if (!emailMatches || password !== expectedPassword) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }

    const resolvedEmail = (email || expectedEmail || 'admin@wedding.app').trim();
    setSessionCookie(res, resolvedEmail);
    return res.status(200).json({ session: { email: resolvedEmail } });
  }

  if (req.method === 'DELETE') {
    clearSessionCookie(res);
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

