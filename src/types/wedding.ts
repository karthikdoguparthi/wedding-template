export type ThemeAccent = 'burgundy' | 'terracotta' | 'sage';

export type RsvpStatus = 'pending' | 'attending' | 'declined' | 'unsure';
export type RsvpResponseStatus = 'attending' | 'declined' | 'unsure';
export type InvitationStatus = 'pending' | 'sent' | 'opened';
export type GuestCategory = 'Family' | 'Friends' | 'Colleagues' | 'Other';
export type GalleryCategory = 'Us' | 'Memories' | 'Pre-wedding' | 'Family' | 'Celebrations';

export interface StoryItem {
  id: string;
  year: string;
  title: string;
  subtitle?: string;
  description: string;
  image_url?: string;
}

export interface HotelInfo {
  name: string;
  distance: string;
  note?: string;
  maps_url?: string;
}

export interface WeddingSettings {
  id: string;
  bride_name: string;
  groom_name: string;
  wedding_date: string; // ISO string
  wedding_city: string;
  venue_name: string;
  venue_address: string;
  venue_maps_url: string;
  venue_image_url?: string;
  parking_info?: string;
  nearby_hotels: HotelInfo[];
  travel_info?: string;
  welcome_blessing?: string;
  invitation_message: string;
  family_message?: string;
  show_story: boolean;
  story_title: string;
  story_items: StoryItem[];
  music_enabled: boolean;
  music_url: string;
  music_default_volume: number; // 0-100
  theme_accent: ThemeAccent;
  updated_at?: string;
}

export interface WeddingEvent {
  id: string;
  title: string;
  event_date: string; // YYYY-MM-DD
  start_time: string;
  end_time?: string;
  description: string;
  venue_name: string;
  venue_address: string;
  maps_url?: string;
  dress_code?: string;
  cover_image_url?: string;
  notes?: string;
  icon_name: string;
  show_countdown: boolean;
  sort_order: number;
}

export interface GalleryPhoto {
  id: string;
  title?: string;
  caption?: string;
  category: GalleryCategory;
  image_url: string;
  sort_order: number;
}

export interface Guest {
  id: string;
  full_name: string;
  email?: string;
  phone?: string;
  group_name?: string;
  category: GuestCategory;
  invite_token: string;
  invitation_status: InvitationStatus;
  rsvp_status: RsvpStatus;
  invited_count: number;
  events_invited: string[]; // event IDs
  personal_message?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PublicGuestInvite {
  id: string;
  full_name: string;
  email?: string;
  phone?: string;
  invited_count: number;
  events_invited: string[];
  personal_message?: string;
  rsvp_status: RsvpStatus;
}

export interface RsvpSubmission {
  id: string;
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
  submission_fingerprint?: string;
  created_at: string;
}

export interface RsvpAnalytics {
  totalGuestsInvited: number;
  totalRsvps: number;
  confirmedGuests: number;
  declinedGuests: number;
  unsureGuests: number;
  pendingGuests: number;
  totalExpectedAttendees: number;
  eventAttendance: Array<{
    eventId: string;
    eventTitle: string;
    attendeeCount: number;
  }>;
}

