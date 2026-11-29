import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getAdminFromRequest } from './_lib/auth.js';
import { ensureSchema, getSql } from './_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = getAdminFromRequest(req);
  if (!admin) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const resource = typeof req.query.resource === 'string' ? req.query.resource : '';

    if (req.method === 'GET') {
      if (resource === 'guests') {
        const guests = await sql`select * from guests order by created_at desc`;
        return res.status(200).json({ guests });
      }
      if (resource === 'rsvps') {
        const rsvps = await sql`select * from rsvp_submissions order by created_at desc`;
        return res.status(200).json({ rsvps });
      }
      return res.status(400).json({ error: 'Unknown resource' });
    }

    if (req.method === 'POST') {
      if (resource === 'settings') {
        const s = req.body;
        await sql`
          insert into wedding_settings (
            id, bride_name, groom_name, wedding_date, wedding_city,
            venue_name, venue_address, venue_maps_url, venue_image_url,
            parking_info, nearby_hotels, travel_info, welcome_blessing,
            invitation_message, family_message, show_story, story_title,
            story_items, music_enabled, music_url, music_default_volume, theme_accent, updated_at
          ) values (
            'default', ${s.bride_name}, ${s.groom_name}, ${s.wedding_date}, ${s.wedding_city},
            ${s.venue_name}, ${s.venue_address}, ${s.venue_maps_url}, ${s.venue_image_url || null},
            ${s.parking_info || null}, ${JSON.stringify(s.nearby_hotels || [])}::jsonb,
            ${s.travel_info || null}, ${s.welcome_blessing || null}, ${s.invitation_message},
            ${s.family_message || null}, ${Boolean(s.show_story)}, ${s.story_title || 'A Little Story of Us'},
            ${JSON.stringify(s.story_items || [])}::jsonb, ${Boolean(s.music_enabled)},
            ${s.music_url || '/audio/wedding-ambience.wav'}, ${Number(s.music_default_volume ?? 25)},
            ${s.theme_accent || 'burgundy'}, now()
          )
          on conflict (id) do update set
            bride_name = excluded.bride_name,
            groom_name = excluded.groom_name,
            wedding_date = excluded.wedding_date,
            wedding_city = excluded.wedding_city,
            venue_name = excluded.venue_name,
            venue_address = excluded.venue_address,
            venue_maps_url = excluded.venue_maps_url,
            venue_image_url = excluded.venue_image_url,
            parking_info = excluded.parking_info,
            nearby_hotels = excluded.nearby_hotels,
            travel_info = excluded.travel_info,
            welcome_blessing = excluded.welcome_blessing,
            invitation_message = excluded.invitation_message,
            family_message = excluded.family_message,
            show_story = excluded.show_story,
            story_title = excluded.story_title,
            story_items = excluded.story_items,
            music_enabled = excluded.music_enabled,
            music_url = excluded.music_url,
            music_default_volume = excluded.music_default_volume,
            theme_accent = excluded.theme_accent,
            updated_at = now()
        `;
        return res.status(200).json({ settings: s });
      }

      if (resource === 'event') {
        const ev = req.body;
        const id = ev.id || crypto.randomUUID();
        await sql`
          insert into wedding_events (
            id, title, event_date, start_time, end_time, description,
            venue_name, venue_address, maps_url, dress_code, cover_image_url,
            notes, icon_name, show_countdown, sort_order
          ) values (
            ${id}, ${ev.title}, ${ev.event_date}, ${ev.start_time}, ${ev.end_time || null},
            ${ev.description}, ${ev.venue_name}, ${ev.venue_address}, ${ev.maps_url || null},
            ${ev.dress_code || null}, ${ev.cover_image_url || null}, ${ev.notes || null},
            ${ev.icon_name || 'sparkles'}, ${Boolean(ev.show_countdown)}, ${Number(ev.sort_order ?? 0)}
          )
          on conflict (id) do update set
            title = excluded.title,
            event_date = excluded.event_date,
            start_time = excluded.start_time,
            end_time = excluded.end_time,
            description = excluded.description,
            venue_name = excluded.venue_name,
            venue_address = excluded.venue_address,
            maps_url = excluded.maps_url,
            dress_code = excluded.dress_code,
            cover_image_url = excluded.cover_image_url,
            notes = excluded.notes,
            icon_name = excluded.icon_name,
            show_countdown = excluded.show_countdown,
            sort_order = excluded.sort_order
        `;
        return res.status(200).json({ event: { ...ev, id } });
      }

      if (resource === 'events-reorder') {
        const ordered = (req.body?.events || []) as Array<{ id: string; sort_order: number }>;
        for (const item of ordered) {
          await sql`update wedding_events set sort_order = ${item.sort_order} where id = ${item.id}`;
        }
        return res.status(200).json({ ok: true });
      }

      if (resource === 'gallery') {
        const p = req.body;
        const id = crypto.randomUUID();
        await sql`
          insert into gallery_photos (id, title, caption, category, image_url, sort_order)
          values (${id}, ${p.title || null}, ${p.caption || null}, ${p.category || 'Celebrations'}, ${p.image_url}, ${Number(p.sort_order ?? 0)})
        `;
        return res.status(200).json({ photo: { ...p, id } });
      }

      if (resource === 'guest') {
        const g = req.body;
        const id = g.id || crypto.randomUUID();
        await sql`
          insert into guests (
            id, full_name, email, phone, group_name, category,
            invite_token, invitation_status, rsvp_status, invited_count,
            events_invited, personal_message, updated_at
          ) values (
            ${id}, ${g.full_name}, ${g.email || null}, ${g.phone || null}, ${g.group_name || null},
            ${g.category || 'Friends'}, ${g.invite_token}, ${g.invitation_status || 'pending'},
            ${g.rsvp_status || 'pending'}, ${Number(g.invited_count ?? 1)},
            ${JSON.stringify(g.events_invited || [])}::jsonb, ${g.personal_message || null}, now()
          )
          on conflict (id) do update set
            full_name = excluded.full_name,
            email = excluded.email,
            phone = excluded.phone,
            group_name = excluded.group_name,
            category = excluded.category,
            invite_token = excluded.invite_token,
            invitation_status = excluded.invitation_status,
            rsvp_status = excluded.rsvp_status,
            invited_count = excluded.invited_count,
            events_invited = excluded.events_invited,
            personal_message = excluded.personal_message,
            updated_at = now()
        `;
        return res.status(200).json({ guest: { ...g, id } });
      }

      if (resource === 'guests-import') {
        const list = (req.body?.guests || []) as Array<Record<string, unknown>>;
        const inserted = [];
        for (const g of list) {
          const id = crypto.randomUUID();
          await sql`
            insert into guests (
              id, full_name, email, phone, group_name, category,
              invite_token, invitation_status, rsvp_status, invited_count,
              events_invited, personal_message
            ) values (
              ${id}, ${String(g.full_name)}, ${(g.email as string) || null}, ${(g.phone as string) || null},
              ${(g.group_name as string) || null}, ${(g.category as string) || 'Friends'},
              ${String(g.invite_token)}, 'pending', 'pending', ${Number(g.invited_count ?? 1)},
              ${JSON.stringify(g.events_invited || [])}::jsonb, ${(g.personal_message as string) || null}
            )
          `;
          inserted.push({ ...g, id });
        }
        return res.status(200).json({ guests: inserted });
      }
    }

    if (req.method === 'DELETE') {
      const id = typeof req.query.id === 'string' ? req.query.id : '';
      if (!id) return res.status(400).json({ error: 'Missing id' });

      if (resource === 'event') {
        await sql`delete from wedding_events where id = ${id}`;
        return res.status(200).json({ ok: true });
      }
      if (resource === 'gallery') {
        await sql`delete from gallery_photos where id = ${id}`;
        return res.status(200).json({ ok: true });
      }
      if (resource === 'guest') {
        await sql`delete from guests where id = ${id}`;
        return res.status(200).json({ ok: true });
      }
    }

    return res.status(400).json({ error: 'Unsupported operation' });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Admin API error',
    });
  }
}

