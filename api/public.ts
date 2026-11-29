import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ensureSchema, getSql } from './_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';

    if (token) {
      await sql`
        update guests
        set invitation_status = case when invitation_status in ('pending', 'sent') then 'opened' else invitation_status end,
            updated_at = now()
        where invite_token = ${token}
      `;
      const rows = await sql`
        select id, full_name, email, phone, invited_count, events_invited, personal_message, rsvp_status
        from guests
        where invite_token = ${token}
        limit 1
      `;
      return res.status(200).json({ guest: rows[0] || null });
    }

    const [settingsRows, eventsRows, galleryRows] = await Promise.all([
      sql`select * from wedding_settings where id = 'default' limit 1`,
      sql`select * from wedding_events order by sort_order asc, event_date asc`,
      sql`select * from gallery_photos order by sort_order asc`,
    ]);

    return res.status(200).json({
      settings: settingsRows[0] || null,
      events: eventsRows,
      gallery: galleryRows,
    });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Database error',
    });
  }
}

