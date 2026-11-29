    -- ============================================================================
    -- Personalized Indian Wedding Invitation App — Supabase Schema & RLS Policies
    -- ============================================================================
    -- Run this script in your Supabase SQL Editor.
    -- Note: Create an Admin user in Supabase Auth (Authentication -> Users)
    -- to sign into /admin. Public visitors cannot read private guest lists or RSVPs.

    create extension if not exists pgcrypto;

    -- 1. Wedding Settings (singleton row id = 'default')
    create table if not exists public.wedding_settings (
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
      music_default_volume integer not null default 25 check (music_default_volume between 0 and 100),
      theme_accent text not null default 'burgundy',
      updated_at timestamptz not null default now()
    );

    -- 2. Wedding Events
    create table if not exists public.wedding_events (
      id uuid primary key default gen_random_uuid(),
      title text not null,
      event_date date not null,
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
    );

    -- 3. Gallery Photos
    create table if not exists public.gallery_photos (
      id uuid primary key default gen_random_uuid(),
      title text,
      caption text,
      category text not null default 'Celebrations',
      image_url text not null,
      sort_order integer not null default 0,
      created_at timestamptz not null default now()
    );

    -- 4. Guests (Private: Admin only; public personalized invite via RPC only)
    create table if not exists public.guests (
      id uuid primary key default gen_random_uuid(),
      full_name text not null,
      email text,
      phone text,
      group_name text,
      category text not null default 'Friends',
      invite_token text unique not null,
      invitation_status text not null default 'pending' check (invitation_status in ('pending', 'sent', 'opened')),
      rsvp_status text not null default 'pending' check (rsvp_status in ('pending', 'attending', 'declined', 'unsure')),
      invited_count integer not null default 1 check (invited_count >= 1),
      events_invited jsonb not null default '[]'::jsonb,
      personal_message text,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );

    -- 5. RSVP Submissions (Private: Admin reads; public submits via RPC)
    create table if not exists public.rsvp_submissions (
      id uuid primary key default gen_random_uuid(),
      guest_id uuid references public.guests(id) on delete set null,
      guest_name text not null,
      email text,
      phone text,
      response_status text not null check (response_status in ('attending', 'declined', 'unsure')),
      attendees_count integer not null default 1 check (attendees_count >= 0),
      attendee_names text,
      attending_event_ids jsonb not null default '[]'::jsonb,
      dietary_preferences text,
      message_to_couple text,
      submission_fingerprint text unique,
      created_at timestamptz not null default now()
    );

    -- Enable RLS on all tables
    alter table public.wedding_settings enable row level security;
    alter table public.wedding_events enable row level security;
    alter table public.gallery_photos enable row level security;
    alter table public.guests enable row level security;
    alter table public.rsvp_submissions enable row level security;

    -- Public read policies (safe public wedding data only)
    drop policy if exists "Public can read wedding_settings" on public.wedding_settings;
    create policy "Public can read wedding_settings"
      on public.wedding_settings for select
      to anon, authenticated
      using (true);

    drop policy if exists "Public can read wedding_events" on public.wedding_events;
    create policy "Public can read wedding_events"
      on public.wedding_events for select
      to anon, authenticated
      using (true);

    drop policy if exists "Public can read gallery_photos" on public.gallery_photos;
    create policy "Public can read gallery_photos"
      on public.gallery_photos for select
      to anon, authenticated
      using (true);

    -- Authenticated Admin full access policies
    drop policy if exists "Admin full access wedding_settings" on public.wedding_settings;
    create policy "Admin full access wedding_settings"
      on public.wedding_settings for all
      to authenticated
      using (true)
      with check (true);

    drop policy if exists "Admin full access wedding_events" on public.wedding_events;
    create policy "Admin full access wedding_events"
      on public.wedding_events for all
      to authenticated
      using (true)
      with check (true);

    drop policy if exists "Admin full access gallery_photos" on public.gallery_photos;
    create policy "Admin full access gallery_photos"
      on public.gallery_photos for all
      to authenticated
      using (true)
      with check (true);

    drop policy if exists "Admin full access guests" on public.guests;
    create policy "Admin full access guests"
      on public.guests for all
      to authenticated
      using (true)
      with check (true);

    drop policy if exists "Admin full access rsvp_submissions" on public.rsvp_submissions;
    create policy "Admin full access rsvp_submissions"
      on public.rsvp_submissions for all
      to authenticated
      using (true)
      with check (true);

    -- Secure RPC for personalized guest invitation lookup (/invite/:token)
    create or replace function public.get_guest_by_token(p_token text)
    returns table (
      id uuid,
      full_name text,
      email text,
      phone text,
      invited_count integer,
      events_invited jsonb,
      personal_message text,
      rsvp_status text
    )
    language plpgsql
    security definer
    set search_path = public
    as $$
    begin
      update public.guests
      set invitation_status = case when invitation_status in ('pending', 'sent') then 'opened' else invitation_status end,
          updated_at = now()
      where invite_token = p_token;

      return query
      select g.id, g.full_name, g.email, g.phone, g.invited_count, g.events_invited, g.personal_message, g.rsvp_status
      from public.guests g
      where g.invite_token = p_token
      limit 1;
    end;
    $$;

    grant execute on function public.get_guest_by_token(text) to anon, authenticated;

    -- Secure RPC for RSVP submission with duplicate-submission protection
    create or replace function public.submit_rsvp(
      p_guest_id uuid default null,
      p_guest_name text default '',
      p_email text default null,
      p_phone text default null,
      p_response_status text default 'attending',
      p_attendees_count integer default 1,
      p_attendee_names text default null,
      p_attending_event_ids jsonb default '[]'::jsonb,
      p_dietary_preferences text default null,
      p_message_to_couple text default null,
      p_fingerprint text default null
    )
    returns jsonb
    language plpgsql
    security definer
    set search_path = public
    as $$
    declare
      v_existing_id uuid;
      v_new_id uuid;
    begin
      if p_fingerprint is not null then
        select id into v_existing_id
        from public.rsvp_submissions
        where submission_fingerprint = p_fingerprint
        limit 1;

        if v_existing_id is not null then
          return jsonb_build_object('status', 'duplicate', 'id', v_existing_id);
        end if;
      end if;

      insert into public.rsvp_submissions (
        guest_id, guest_name, email, phone, response_status,
        attendees_count, attendee_names, attending_event_ids,
        dietary_preferences, message_to_couple, submission_fingerprint
      )
      values (
        p_guest_id, p_guest_name, p_email, p_phone, p_response_status,
        p_attendees_count, p_attendee_names, p_attending_event_ids,
        p_dietary_preferences, p_message_to_couple, p_fingerprint
      )
      returning id into v_new_id;

      if p_guest_id is not null then
        update public.guests
        set rsvp_status = p_response_status,
            updated_at = now()
        where id = p_guest_id;
      end if;

      return jsonb_build_object('status', 'created', 'id', v_new_id);
    end;
    $$;

    grant execute on function public.submit_rsvp(uuid, text, text, text, text, integer, text, jsonb, text, text, text) to anon, authenticated;

    -- Storage buckets for wedding media and background audio
    insert into storage.buckets (id, name, public)
    values ('wedding-media', 'wedding-media', true)
    on conflict (id) do nothing;

    insert into storage.buckets (id, name, public)
    values ('wedding-audio', 'wedding-audio', true)
    on conflict (id) do nothing;

    drop policy if exists "Public read wedding-media" on storage.objects;
    create policy "Public read wedding-media"
      on storage.objects for select
      to anon, authenticated
      using (bucket_id = 'wedding-media');

    drop policy if exists "Admin upload wedding-media" on storage.objects;
    create policy "Admin upload wedding-media"
      on storage.objects for all
      to authenticated
      using (bucket_id = 'wedding-media')
      with check (bucket_id = 'wedding-media');

    drop policy if exists "Public read wedding-audio" on storage.objects;
    create policy "Public read wedding-audio"
      on storage.objects for select
      to anon, authenticated
      using (bucket_id = 'wedding-audio');

    drop policy if exists "Admin upload wedding-audio" on storage.objects;
    create policy "Admin upload wedding-audio"
      on storage.objects for all
      to authenticated
      using (bucket_id = 'wedding-audio')
      with check (bucket_id = 'wedding-audio');

