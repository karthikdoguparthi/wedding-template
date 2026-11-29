import {
  SAMPLE_EVENTS,
  SAMPLE_GALLERY,
  SAMPLE_GUESTS,
  SAMPLE_RSVPS,
  SAMPLE_SETTINGS,
} from '../data/sampleWeddingData';
import type {
  GalleryPhoto,
  Guest,
  PublicGuestInvite,
  RsvpAnalytics,
  RsvpResponseStatus,
  RsvpSubmission,
  WeddingEvent,
  WeddingSettings,
} from '../types/wedding';
import { isSupabaseConfigured, supabase } from './supabase';

const useVercelApi = import.meta.env.VITE_USE_VERCEL_API === 'true';

// LocalStorage keys for offline / preview mode when neither Supabase nor Vercel API is configured
const LS_KEYS = {
  settings: 'wedding_app_settings_v1',
  events: 'wedding_app_events_v1',
  gallery: 'wedding_app_gallery_v1',
  guests: 'wedding_app_guests_v1',
  rsvps: 'wedding_app_rsvps_v1',
  adminSession: 'wedding_app_local_admin_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T, throwOnQuota = false): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    if (throwOnQuota) {
      throw new Error(
        'Browser storage limit (~5 MB) exceeded in Local Preview Mode. Connect Supabase or Vercel Blob for file uploads, or paste a hosted URL.'
      );
    }
    void err;
  }
}

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function generateInviteToken(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24);
  const rand = Math.random().toString(36).substring(2, 6);
  return `${slug || 'guest'}-${rand}`;
}

export async function createRsvpFingerprint(
  guestName: string,
  email: string | undefined,
  phone: string | undefined,
  guestId: string | null | undefined
): Promise<string> {
  const base = guestId
    ? `guest:${guestId}`
    : `anon:${guestName.trim().toLowerCase()}|${(email || '').trim().toLowerCase()}|${(phone || '').replace(/\D/g, '')}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(base);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return base;
}

export interface SubmitRsvpPayload {
  guest_id?: string | null;
  guest_name: string;
  email?: string;
  phone?: string;
  response_status: RsvpResponseStatus;
  attendees_count: number;
  attendee_names?: string;
  attending_event_ids: string[];
  dietary_preferences?: string;
  message_to_couple?: string;
}

export const dataService = {
  isLiveBackend(): boolean {
    return useVercelApi || (isSupabaseConfigured && supabase !== null);
  },

  getBackendLabel(): 'Supabase Live' | 'Vercel Postgres' | 'Local Preview Mode' {
    if (useVercelApi) return 'Vercel Postgres';
    if (isSupabaseConfigured && supabase !== null) return 'Supabase Live';
    return 'Local Preview Mode';
  },

  // -------------------- PUBLIC DATA --------------------
  async getSettings(): Promise<WeddingSettings> {
    if (useVercelApi) {
      const data = await apiFetch<{ settings: WeddingSettings | null }>('/api/public');
      return data.settings || SAMPLE_SETTINGS;
    }
    if (supabase) {
      const { data, error } = await supabase
        .from('wedding_settings')
        .select('*')
        .eq('id', 'default')
        .maybeSingle();
      if (!error && data) {
        return data as WeddingSettings;
      }
    }
    return readLocal<WeddingSettings>(LS_KEYS.settings, SAMPLE_SETTINGS);
  },

  async getEvents(): Promise<WeddingEvent[]> {
    if (useVercelApi) {
      const data = await apiFetch<{ events: WeddingEvent[] }>('/api/public');
      return data.events && data.events.length > 0 ? data.events : SAMPLE_EVENTS;
    }
    if (supabase) {
      const { data, error } = await supabase
        .from('wedding_events')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('event_date', { ascending: true });
      if (!error && data && data.length > 0) {
        return data as WeddingEvent[];
      }
    }
    const local = readLocal<WeddingEvent[]>(LS_KEYS.events, SAMPLE_EVENTS);
    return [...local].sort((a, b) => a.sort_order - b.sort_order);
  },

  async getGallery(): Promise<GalleryPhoto[]> {
    if (useVercelApi) {
      const data = await apiFetch<{ gallery: GalleryPhoto[] }>('/api/public');
      return data.gallery && data.gallery.length > 0 ? data.gallery : SAMPLE_GALLERY;
    }
    if (supabase) {
      const { data, error } = await supabase
        .from('gallery_photos')
        .select('*')
        .order('sort_order', { ascending: true });
      if (!error && data && data.length > 0) {
        return data as GalleryPhoto[];
      }
    }
    const local = readLocal<GalleryPhoto[]>(LS_KEYS.gallery, SAMPLE_GALLERY);
    return [...local].sort((a, b) => a.sort_order - b.sort_order);
  },

  async getGuestByToken(token: string): Promise<PublicGuestInvite | null> {
    if (!token) return null;
    if (useVercelApi) {
      const data = await apiFetch<{ guest: PublicGuestInvite | null }>(
        `/api/public?token=${encodeURIComponent(token)}`
      );
      return data.guest;
    }
    if (supabase) {
      const { data, error } = await supabase.rpc('get_guest_by_token', {
        p_token: token,
      });
      if (!error && Array.isArray(data) && data.length > 0) {
        return data[0] as PublicGuestInvite;
      }
      return null;
    }
    const guests = readLocal<Guest[]>(LS_KEYS.guests, SAMPLE_GUESTS);
    const idx = guests.findIndex((g) => g.invite_token === token);
    if (idx === -1) return null;
    const guest = guests[idx];
    if (guest.invitation_status === 'pending' || guest.invitation_status === 'sent') {
      guests[idx] = { ...guest, invitation_status: 'opened' };
      writeLocal(LS_KEYS.guests, guests);
    }
    return {
      id: guest.id,
      full_name: guest.full_name,
      email: guest.email,
      phone: guest.phone,
      invited_count: guest.invited_count,
      events_invited: guest.events_invited,
      personal_message: guest.personal_message,
      rsvp_status: guest.rsvp_status,
    };
  },

  async submitRsvp(
    payload: SubmitRsvpPayload
  ): Promise<{ status: 'created' | 'duplicate'; id: string }> {
    const fingerprint = await createRsvpFingerprint(
      payload.guest_name,
      payload.email,
      payload.phone,
      payload.guest_id
    );

    if (useVercelApi) {
      return apiFetch<{ status: 'created' | 'duplicate'; id: string }>('/api/rsvp', {
        method: 'POST',
        body: JSON.stringify({ ...payload, fingerprint }),
      });
    }

    if (supabase) {
      const { data, error } = await supabase.rpc('submit_rsvp', {
        p_guest_id: payload.guest_id ?? null,
        p_guest_name: payload.guest_name.trim(),
        p_email: payload.email?.trim() || null,
        p_phone: payload.phone?.trim() || null,
        p_response_status: payload.response_status,
        p_attendees_count: payload.response_status === 'declined' ? 0 : payload.attendees_count,
        p_attendee_names: payload.attendee_names?.trim() || null,
        p_attending_event_ids: payload.attending_event_ids,
        p_dietary_preferences: payload.dietary_preferences?.trim() || null,
        p_message_to_couple: payload.message_to_couple?.trim() || null,
        p_fingerprint: fingerprint,
      });
      if (error) throw new Error(error.message);
      return data as { status: 'created' | 'duplicate'; id: string };
    }

    const rsvps = readLocal<RsvpSubmission[]>(LS_KEYS.rsvps, SAMPLE_RSVPS);
    const existing = rsvps.find((r) => r.submission_fingerprint === fingerprint);
    if (existing) {
      return { status: 'duplicate', id: existing.id };
    }

    const newRsvp: RsvpSubmission = {
      id: `rsvp-${Date.now()}`,
      guest_id: payload.guest_id ?? null,
      guest_name: payload.guest_name.trim(),
      email: payload.email?.trim(),
      phone: payload.phone?.trim(),
      response_status: payload.response_status,
      attendees_count: payload.response_status === 'declined' ? 0 : payload.attendees_count,
      attendee_names: payload.attendee_names?.trim(),
      attending_event_ids: payload.attending_event_ids,
      dietary_preferences: payload.dietary_preferences?.trim(),
      message_to_couple: payload.message_to_couple?.trim(),
      submission_fingerprint: fingerprint,
      created_at: new Date().toISOString(),
    };
    writeLocal(LS_KEYS.rsvps, [newRsvp, ...rsvps]);

    if (payload.guest_id) {
      const guests = readLocal<Guest[]>(LS_KEYS.guests, SAMPLE_GUESTS);
      const updated = guests.map((g) =>
        g.id === payload.guest_id ? { ...g, rsvp_status: payload.response_status } : g
      );
      writeLocal(LS_KEYS.guests, updated);
    }

    return { status: 'created', id: newRsvp.id };
  },

  // -------------------- AUTHENTICATION --------------------
  async getAdminSession(): Promise<{ email: string } | null> {
    if (useVercelApi) {
      const data = await apiFetch<{ session: { email: string } | null }>('/api/admin-auth');
      return data.session;
    }
    if (supabase) {
      const { data } = await supabase.auth.getSession();
      if (data.session?.user?.email) {
        return { email: data.session.user.email };
      }
      return null;
    }
    return readLocal<{ email: string } | null>(LS_KEYS.adminSession, null);
  },

  async signInAdmin(email: string, password: string): Promise<{ email: string }> {
    if (useVercelApi) {
      const data = await apiFetch<{ session: { email: string } }>('/api/admin-auth', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      return data.session;
    }
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        throw new Error(error?.message || 'Invalid administrator credentials.');
      }
      return { email: data.user.email || email };
    }
    if (!email.trim() || password.length < 4) {
      throw new Error('Please enter an email and password (min 4 characters in Preview Mode).');
    }
    const session = { email: email.trim() };
    writeLocal(LS_KEYS.adminSession, session);
    return session;
  },

  async signOutAdmin(): Promise<void> {
    if (useVercelApi) {
      await apiFetch('/api/admin-auth', { method: 'DELETE' });
      return;
    }
    if (supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(LS_KEYS.adminSession);
  },

  // -------------------- ADMIN MUTATIONS --------------------
  async saveSettings(settings: WeddingSettings): Promise<WeddingSettings> {
    const payload = { ...settings, updated_at: new Date().toISOString() };
    if (useVercelApi) {
      const data = await apiFetch<{ settings: WeddingSettings }>('/api/admin?resource=settings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data.settings;
    }
    if (supabase) {
      const { data, error } = await supabase
        .from('wedding_settings')
        .upsert(payload)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as WeddingSettings;
    }
    writeLocal(LS_KEYS.settings, payload, true);
    return payload;
  },

  async upsertEvent(event: Omit<WeddingEvent, 'id'> & { id?: string }): Promise<WeddingEvent> {
    if (useVercelApi) {
      const data = await apiFetch<{ event: WeddingEvent }>('/api/admin?resource=event', {
        method: 'POST',
        body: JSON.stringify(event),
      });
      return data.event;
    }
    if (supabase) {
      const { data, error } = await supabase
        .from('wedding_events')
        .upsert(event)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as WeddingEvent;
    }
    const events = readLocal<WeddingEvent[]>(LS_KEYS.events, SAMPLE_EVENTS);
    const id = event.id || `evt-${Date.now()}`;
    const nextEvent: WeddingEvent = { ...event, id };
    const exists = events.some((e) => e.id === id);
    const updated = exists
      ? events.map((e) => (e.id === id ? nextEvent : e))
      : [...events, nextEvent];
    writeLocal(LS_KEYS.events, updated);
    return nextEvent;
  },

  async deleteEvent(id: string): Promise<void> {
    if (useVercelApi) {
      await apiFetch(`/api/admin?resource=event&id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      return;
    }
    if (supabase) {
      const { error } = await supabase.from('wedding_events').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return;
    }
    const events = readLocal<WeddingEvent[]>(LS_KEYS.events, SAMPLE_EVENTS);
    writeLocal(
      LS_KEYS.events,
      events.filter((e) => e.id !== id)
    );
  },

  async reorderEvents(orderedEvents: WeddingEvent[]): Promise<void> {
    const withOrder = orderedEvents.map((ev, index) => ({ ...ev, sort_order: index + 1 }));
    if (useVercelApi) {
      await apiFetch('/api/admin?resource=events-reorder', {
        method: 'POST',
        body: JSON.stringify({ events: withOrder }),
      });
      return;
    }
    if (supabase) {
      const { error } = await supabase.from('wedding_events').upsert(withOrder);
      if (error) throw new Error(error.message);
      return;
    }
    writeLocal(LS_KEYS.events, withOrder);
  },

  async addGalleryPhoto(photo: Omit<GalleryPhoto, 'id'>): Promise<GalleryPhoto> {
    if (useVercelApi) {
      const data = await apiFetch<{ photo: GalleryPhoto }>('/api/admin?resource=gallery', {
        method: 'POST',
        body: JSON.stringify(photo),
      });
      return data.photo;
    }
    if (supabase) {
      const { data, error } = await supabase
        .from('gallery_photos')
        .insert(photo)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as GalleryPhoto;
    }
    const photos = readLocal<GalleryPhoto[]>(LS_KEYS.gallery, SAMPLE_GALLERY);
    const newPhoto: GalleryPhoto = { ...photo, id: `gal-${Date.now()}` };
    writeLocal(LS_KEYS.gallery, [...photos, newPhoto]);
    return newPhoto;
  },

  async deleteGalleryPhoto(id: string): Promise<void> {
    if (useVercelApi) {
      await apiFetch(`/api/admin?resource=gallery&id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      return;
    }
    if (supabase) {
      const { error } = await supabase.from('gallery_photos').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return;
    }
    const photos = readLocal<GalleryPhoto[]>(LS_KEYS.gallery, SAMPLE_GALLERY);
    writeLocal(
      LS_KEYS.gallery,
      photos.filter((p) => p.id !== id)
    );
  },

  async getGuests(): Promise<Guest[]> {
    if (useVercelApi) {
      const data = await apiFetch<{ guests: Guest[] }>('/api/admin?resource=guests');
      return data.guests;
    }
    if (supabase) {
      const { data, error } = await supabase
        .from('guests')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data || []) as Guest[];
    }
    return readLocal<Guest[]>(LS_KEYS.guests, SAMPLE_GUESTS);
  },

  async upsertGuest(guest: Omit<Guest, 'id'> & { id?: string }): Promise<Guest> {
    if (useVercelApi) {
      const data = await apiFetch<{ guest: Guest }>('/api/admin?resource=guest', {
        method: 'POST',
        body: JSON.stringify(guest),
      });
      return data.guest;
    }
    if (supabase) {
      const { data, error } = await supabase
        .from('guests')
        .upsert(guest)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Guest;
    }
    const guests = readLocal<Guest[]>(LS_KEYS.guests, SAMPLE_GUESTS);
    const id = guest.id || `guest-${Date.now()}`;
    const nextGuest: Guest = { ...guest, id };
    const exists = guests.some((g) => g.id === id);
    const updated = exists
      ? guests.map((g) => (g.id === id ? nextGuest : g))
      : [nextGuest, ...guests];
    writeLocal(LS_KEYS.guests, updated);
    return nextGuest;
  },

  async importGuests(newGuests: Array<Omit<Guest, 'id'>>): Promise<Guest[]> {
    if (useVercelApi) {
      const data = await apiFetch<{ guests: Guest[] }>('/api/admin?resource=guests-import', {
        method: 'POST',
        body: JSON.stringify({ guests: newGuests }),
      });
      return data.guests;
    }
    if (supabase) {
      const { data, error } = await supabase.from('guests').insert(newGuests).select();
      if (error) throw new Error(error.message);
      return (data || []) as Guest[];
    }
    const existing = readLocal<Guest[]>(LS_KEYS.guests, SAMPLE_GUESTS);
    const created: Guest[] = newGuests.map((g, i) => ({
      ...g,
      id: `guest-${Date.now()}-${i}`,
    }));
    writeLocal(LS_KEYS.guests, [...created, ...existing]);
    return created;
  },

  async deleteGuest(id: string): Promise<void> {
    if (useVercelApi) {
      await apiFetch(`/api/admin?resource=guest&id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      return;
    }
    if (supabase) {
      const { error } = await supabase.from('guests').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return;
    }
    const guests = readLocal<Guest[]>(LS_KEYS.guests, SAMPLE_GUESTS);
    writeLocal(
      LS_KEYS.guests,
      guests.filter((g) => g.id !== id)
    );
  },

  async getRsvps(): Promise<RsvpSubmission[]> {
    if (useVercelApi) {
      const data = await apiFetch<{ rsvps: RsvpSubmission[] }>('/api/admin?resource=rsvps');
      return data.rsvps;
    }
    if (supabase) {
      const { data, error } = await supabase
        .from('rsvp_submissions')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data || []) as RsvpSubmission[];
    }
    return readLocal<RsvpSubmission[]>(LS_KEYS.rsvps, SAMPLE_RSVPS);
  },

  async uploadMediaFile(file: File, bucket: 'wedding-media' | 'wedding-audio'): Promise<string> {
    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');

    if (useVercelApi) {
      const res = await fetch(`/api/upload?filename=${encodeURIComponent(safeFileName)}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
        },
        body: file,
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || `Upload failed (${res.status})`);
      }
      return data.url;
    }

    if (supabase) {
      const path = `${Date.now()}-${safeFileName}`;
      const { error } = await supabase.storage.from(bucket).upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      });
      if (error) throw new Error(error.message);
      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      return data.publicUrl;
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  },

  computeAnalytics(
    guests: Guest[],
    rsvps: RsvpSubmission[],
    events: WeddingEvent[]
  ): RsvpAnalytics {
    const totalGuestsInvited = guests.length;
    const totalRsvps = rsvps.length;
    const confirmedGuests = guests.filter((g) => g.rsvp_status === 'attending').length;
    const declinedGuests = guests.filter((g) => g.rsvp_status === 'declined').length;
    const unsureGuests = guests.filter((g) => g.rsvp_status === 'unsure').length;
    const pendingGuests = guests.filter((g) => g.rsvp_status === 'pending').length;

    const totalExpectedAttendees = rsvps
      .filter((r) => r.response_status === 'attending')
      .reduce((sum, r) => sum + (r.attendees_count || 0), 0);

    const eventAttendance = events.map((ev) => {
      const attendeeCount = rsvps
        .filter(
          (r) =>
            r.response_status === 'attending' &&
            Array.isArray(r.attending_event_ids) &&
            r.attending_event_ids.includes(ev.id)
        )
        .reduce((sum, r) => sum + (r.attendees_count || 1), 0);
      return {
        eventId: ev.id,
        eventTitle: ev.title,
        attendeeCount,
      };
    });

    return {
      totalGuestsInvited,
      totalRsvps,
      confirmedGuests,
      declinedGuests,
      unsureGuests,
      pendingGuests,
      totalExpectedAttendees,
      eventAttendance,
    };
  },
};
