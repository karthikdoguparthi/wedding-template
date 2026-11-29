import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ensureSchema, getSql } from './_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const body = req.body as {
      guest_id?: string | null;
      guest_name: string;
      email?: string;
      phone?: string;
      response_status: 'attending' | 'declined' | 'unsure';
      attendees_count: number;
      attendee_names?: string;
      attending_event_ids: string[];
      dietary_preferences?: string;
      message_to_couple?: string;
      fingerprint?: string;
    };

    if (!body?.guest_name?.trim()) {
      return res.status(400).json({ error: 'Guest name is required.' });
    }

    if (body.fingerprint) {
      const existing = await sql`
        select id from rsvp_submissions where submission_fingerprint = ${body.fingerprint} limit 1
      `;
      if (existing.length > 0) {
        return res.status(200).json({ status: 'duplicate', id: existing[0].id });
      }
    }

    const newId = crypto.randomUUID();
    const attendeesCount = body.response_status === 'declined' ? 0 : Math.max(1, body.attendees_count || 1);

    await sql`
      insert into rsvp_submissions (
        id, guest_id, guest_name, email, phone, response_status,
        attendees_count, attendee_names, attending_event_ids,
        dietary_preferences, message_to_couple, submission_fingerprint
      )
      values (
        ${newId},
        ${body.guest_id || null},
        ${body.guest_name.trim()},
        ${body.email?.trim() || null},
        ${body.phone?.trim() || null},
        ${body.response_status},
        ${attendeesCount},
        ${body.attendee_names?.trim() || null},
        ${JSON.stringify(body.attending_event_ids || [])}::jsonb,
        ${body.dietary_preferences?.trim() || null},
        ${body.message_to_couple?.trim() || null},
        ${body.fingerprint || null}
      )
    `;

    if (body.guest_id) {
      await sql`
        update guests
        set rsvp_status = ${body.response_status},
            updated_at = now()
        where id = ${body.guest_id}
      `;
    }

    return res.status(200).json({ status: 'created', id: newId });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to save RSVP.',
    });
  }
}

