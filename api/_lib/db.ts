import { neon } from '@neondatabase/serverless';

const connectionString =
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  '';

export function getSql() {
  if (!connectionString) {
    throw new Error('Missing POSTGRES_URL or DATABASE_URL environment variable.');
  }
  return neon(connectionString);
}

let schemaReadyPromise: Promise<void> | null = null;

export async function ensureSchema(): Promise<void> {
  if (schemaReadyPromise) return schemaReadyPromise;
  schemaReadyPromise = (async () => {
    const sql = getSql();
    await sql`
      create table if not exists wedding_settings (
        id text primary key default 'default',
        bride_name text not null,
        groom_name text not null,
        wedding_date timestamptz not null,
        wedding_city text not null,
        venue_name text not null,
        venue_address text not null,
        venue_maps_url text not null,
        venue_image_url text,
        parking_info text,
        nearby_hotels jsonb not null default '[]'::jsonb,
        travel_info text,
        welcome_blessing text,
        invitation_message text not null,
        family_message text,
        show_story boolean not null default true,
        story_title text not null default 'A Little Story of Us',
        story_items jsonb not null default '[]'::jsonb,
        music_enabled boolean not null default true,
        music_url text not null default '/audio/wedding-ambience.wav',
        music_default_volume integer not null default 25,
        theme_accent text not null default 'burgundy',
        updated_at timestamptz not null default now()
      )
    `;
    await sql`
      create table if not exists wedding_events (
        id text primary key,
        title text not null,
        event_date text not null,
        start_time text not null,
        end_time text,
        description text not null,
        venue_name text not null,
        venue_address text not null,
        maps_url text,
        dress_code text,
        cover_image_url text,
        notes text,
        icon_name text not null default 'sparkles',
        show_countdown boolean not null default false,
        sort_order integer not null default 0,
        created_at timestamptz not null default now()
      )
    `;
    await sql`
      create table if not exists gallery_photos (
        id text primary key,
        title text,
        caption text,
        category text not null default 'Celebrations',
        image_url text not null,
        sort_order integer not null default 0,
        created_at timestamptz not null default now()
      )
    `;
    await sql`
      create table if not exists guests (
        id text primary key,
        full_name text not null,
        email text,
        phone text,
        group_name text,
        category text not null default 'Friends',
        invite_token text unique not null,
        invitation_status text not null default 'pending',
        rsvp_status text not null default 'pending',
        invited_count integer not null default 1,
        events_invited jsonb not null default '[]'::jsonb,
        personal_message text,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      )
    `;
    await sql`
      create table if not exists rsvp_submissions (
        id text primary key,
        guest_id text references guests(id) on delete set null,
        guest_name text not null,
        email text,
        phone text,
        response_status text not null,
        attendees_count integer not null default 1,
        attendee_names text,
        attending_event_ids jsonb not null default '[]'::jsonb,
        dietary_preferences text,
        message_to_couple text,
        submission_fingerprint text unique,
        created_at timestamptz not null default now()
      )
    `;
  })();

  try {
    await schemaReadyPromise;
  } catch (err) {
    schemaReadyPromise = null;
    throw err;
  }
}

