import {
  BarChart3,
  Calendar,
  ExternalLink,
  Heart,
  Image as ImageIcon,
  LogOut,
  Music,
  Plus,
  Save,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EventManagerTab } from '../components/admin/EventManagerTab';
import { GuestManagerTab } from '../components/admin/GuestManagerTab';
import { dataService } from '../lib/dataService';
import { extractTrackName } from '../lib/trackName';
import type {
  GalleryCategory,
  GalleryPhoto,
  Guest,
  RsvpSubmission,
  StoryItem,
  WeddingEvent,
  WeddingSettings,
} from '../types/wedding';

type AdminTab = 'analytics' | 'details' | 'events' | 'guests' | 'gallery' | 'music';

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Us',
  'Memories',
  'Pre-wedding',
  'Family',
  'Celebrations',
];

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [loading, setLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [settings, setSettings] = useState<WeddingSettings | null>(null);
  const [events, setEvents] = useState<WeddingEvent[]>([]);
  const [gallery, setGallery] = useState<GalleryPhoto[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [rsvps, setRsvps] = useState<RsvpSubmission[]>([]);

  // Gallery upload form state
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoCategory, setNewPhotoCategory] = useState<GalleryCategory>('Celebrations');

  const notify = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 4000);
  };

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        const session = await dataService.getAdminSession();
        if (!session) {
          navigate('/admin/login', { replace: true });
          return;
        }
        if (!mounted) return;
        setAdminEmail(session.email);

        const [s, e, p, g, r] = await Promise.all([
          dataService.getSettings(),
          dataService.getEvents(),
          dataService.getGallery(),
          dataService.getGuests(),
          dataService.getRsvps(),
        ]);
        if (!mounted) return;
        setSettings(s);
        setEvents(e);
        setGallery(p);
        setGuests(g);
        setRsvps(r);
      } catch (err) {
        if (mounted) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'Could not load data from Supabase. Make sure you have run supabase/schema.sql in your Supabase SQL Editor.'
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }
    void init();
    return () => {
      mounted = false;
    };
  }, [navigate]);

  const handleSignOut = async () => {
    await dataService.signOutAdmin();
    navigate('/admin/login', { replace: true });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    try {
      const saved = await dataService.saveSettings(settings);
      setSettings(saved);
      notify('Wedding details saved.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save settings.');
    }
  };

  const handleAddGalleryPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhotoUrl.trim()) return;
    try {
      const created = await dataService.addGalleryPhoto({
        image_url: newPhotoUrl.trim(),
        title: newPhotoTitle.trim() || undefined,
        caption: newPhotoCaption.trim() || undefined,
        category: newPhotoCategory,
        sort_order: gallery.length + 1,
      });
      setGallery((prev) => [...prev, created]);
      setNewPhotoUrl('');
      setNewPhotoTitle('');
      setNewPhotoCaption('');
      notify('Photo added to gallery.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not add photo.');
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await dataService.uploadMediaFile(file, 'wedding-media');
      setNewPhotoUrl(url);
      notify('Photo uploaded. Click "Add to Gallery" to publish.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    try {
      const url = await dataService.uploadMediaFile(file, 'wedding-audio');
      const next = { ...settings, music_url: url };
      setSettings(next);
      await dataService.saveSettings(next);
      notify('Background music updated.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Audio upload failed.');
    }
  };

  const addStoryItem = () => {
    if (!settings) return;
    const nextItem: StoryItem = {
      id: `story-${Date.now()}`,
      year: '2026',
      title: 'A Special Memory',
      subtitle: settings.wedding_city,
      description: '',
    };
    setSettings({ ...settings, story_items: [...settings.story_items, nextItem] });
  };

  if (loading) {
    return (
      <div className="min-h-screen paper-texture flex items-center justify-center text-sm text-[#6E544C]">
        Loading Wedding Dashboard...
      </div>
    );
  }

  if (loadError || !settings) {
    return (
      <div className="min-h-screen paper-texture flex items-center justify-center p-4">
        <div className="max-w-lg w-full rounded-3xl border border-[#C59B43]/45 bg-[#FBF7F0] p-8 shadow-lg space-y-4">
          <h1 className="font-display text-3xl font-semibold text-[#7A232E]">
            Database Setup Needed
          </h1>
          <p className="text-sm text-[#3B2621] leading-relaxed">
            You are signed in as <strong>{adminEmail || 'Admin'}</strong>, but your Supabase
            tables are not ready yet (404 from Supabase).
          </p>
          <div className="rounded-xl bg-[#F4ECE0] border border-[#C59B43]/30 p-3.5 text-xs text-[#6E544C] space-y-1.5">
            <p className="font-medium text-[#3B2621]">To finish setup:</p>
            <p>1. Open your Supabase Dashboard → <strong>SQL Editor</strong>.</p>
            <p>2. Paste and run the contents of <code>supabase/schema.sql</code>.</p>
            <p>3. Click <strong>Retry</strong> below.</p>
          </div>
          {loadError && (
            <p className="text-xs text-[#982B36] bg-[#982B36]/10 rounded-lg px-3 py-2">
              Error: {loadError}
            </p>
          )}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-[#7A232E] px-5 py-2.5 text-xs font-medium text-[#FBF7F0] hover:bg-[#591620] cursor-pointer"
            >
              Retry Connection
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-full border border-[#C59B43]/50 px-5 py-2.5 text-xs font-medium text-[#7A232E] hover:bg-[#F4ECE0] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const analytics = dataService.computeAnalytics(guests, rsvps, events);

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'details', label: 'Wedding & Story', icon: Heart },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'guests', label: 'Guests & Invites', icon: Users },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'music', label: 'Music', icon: Music },
  ];

  return (
    <div className="min-h-screen bg-[#F7F1E7] text-[#3B2621]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#C59B43]/30 bg-[#FBF7F0]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#7A232E]">
              {settings.groom_name} &amp; {settings.bride_name} — Admin
            </h1>
            <p className="text-[11px] text-[#6E544C]">
              Signed in as {adminEmail} &bull; {dataService.getBackendLabel()}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B43]/50 px-3.5 py-1.5 text-xs font-medium text-[#7A232E] hover:bg-[#F4ECE0]"
            >
              <span>View Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#7A232E] px-3.5 py-1.5 text-xs font-medium text-[#FBF7F0] hover:bg-[#591620] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex gap-1 overflow-x-auto pb-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#7A232E] text-[#FBF7F0] font-medium'
                    : 'text-[#6E544C] hover:bg-[#F4ECE0]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {statusMsg && (
          <div className="mb-6 rounded-2xl border border-[#6E8068]/40 bg-[#6E8068]/10 px-4 py-3 text-sm text-[#3B4B36]">
            {statusMsg}
          </div>
        )}

        {/* 1. ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { label: 'Total Invited', value: analytics.totalGuestsInvited },
                { label: 'Total RSVPs', value: analytics.totalRsvps },
                { label: 'Confirmed', value: analytics.confirmedGuests },
                { label: 'Declined', value: analytics.declinedGuests },
                { label: 'Pending', value: analytics.pendingGuests },
                { label: 'Expected Attendees', value: analytics.totalExpectedAttendees },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#C59B43]/30 bg-[#FBF7F0] p-4"
                >
                  <p className="text-[11px] uppercase tracking-wider text-[#6E544C]">
                    {stat.label}
                  </p>
                  <p className="mt-1 font-display text-3xl font-semibold text-[#7A232E]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Event-wise Attendance */}
              <div className="rounded-2xl border border-[#C59B43]/30 bg-[#FBF7F0] p-6">
                <h3 className="font-display text-2xl font-semibold text-[#3B2621] mb-4">
                  Event-wise Expected Attendance
                </h3>
                <div className="space-y-3">
                  {analytics.eventAttendance.map((item) => {
                    const max = Math.max(1, analytics.totalExpectedAttendees);
                    const pct = Math.round((item.attendeeCount / max) * 100);
                    return (
                      <div key={item.eventId}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-medium text-[#3B2621]">{item.eventTitle}</span>
                          <span className="text-[#7A232E] font-medium">
                            {item.attendeeCount} guests
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F4ECE0] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#7A232E]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent RSVP Responses */}
              <div className="rounded-2xl border border-[#C59B43]/30 bg-[#FBF7F0] p-6">
                <h3 className="font-display text-2xl font-semibold text-[#3B2621] mb-4">
                  Recent RSVP Submissions
                </h3>
                {rsvps.length === 0 ? (
                  <p className="text-sm text-[#6E544C]">No RSVPs submitted yet.</p>
                ) : (
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {rsvps.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-xl border border-[#C59B43]/20 bg-[#F4ECE0]/50 p-3.5 text-sm"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#3B2621]">{r.guest_name}</span>
                          <span className="text-xs capitalize font-medium text-[#7A232E]">
                            {r.response_status} ({r.attendees_count})
                          </span>
                        </div>
                        {r.attendee_names && (
                          <p className="text-xs text-[#6E544C] mt-0.5">
                            Guests: {r.attendee_names}
                          </p>
                        )}
                        {r.dietary_preferences && (
                          <p className="text-xs text-[#6E544C]">
                            Dietary: {r.dietary_preferences}
                          </p>
                        )}
                        {r.message_to_couple && (
                          <p className="mt-1.5 text-xs italic text-[#3B2621]">
                            “{r.message_to_couple}”
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. WEDDING DETAILS & STORY TAB */}
        {activeTab === 'details' && (
          <form onSubmit={handleSaveSettings} className="space-y-6">
            <div className="rounded-2xl border border-[#C59B43]/35 bg-[#FBF7F0] p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#3B2621]">
                Couple &amp; Ceremony Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6E544C] mb-1">Groom Name</label>
                  <input
                    value={settings.groom_name}
                    onChange={(e) => setSettings({ ...settings, groom_name: e.target.value })}
                    className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E544C] mb-1">Bride Name</label>
                  <input
                    value={settings.bride_name}
                    onChange={(e) => setSettings({ ...settings, bride_name: e.target.value })}
                    className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E544C] mb-1">
                    Wedding Date &amp; Time (ISO)
                  </label>
                  <input
                    value={settings.wedding_date}
                    onChange={(e) => setSettings({ ...settings, wedding_date: e.target.value })}
                    className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E544C] mb-1">Wedding City</label>
                  <input
                    value={settings.wedding_city}
                    onChange={(e) => setSettings({ ...settings, wedding_city: e.target.value })}
                    className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E544C] mb-1">Venue Name</label>
                  <input
                    value={settings.venue_name}
                    onChange={(e) => setSettings({ ...settings, venue_name: e.target.value })}
                    className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E544C] mb-1">Google Maps Link</label>
                  <input
                    value={settings.venue_maps_url}
                    onChange={(e) => setSettings({ ...settings, venue_maps_url: e.target.value })}
                    className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#6E544C] mb-1">Venue Full Address</label>
                  <input
                    value={settings.venue_address}
                    onChange={(e) => setSettings({ ...settings, venue_address: e.target.value })}
                    className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#6E544C] mb-1">
                    Main Invitation Message
                  </label>
                  <textarea
                    rows={3}
                    value={settings.invitation_message}
                    onChange={(e) =>
                      setSettings({ ...settings, invitation_message: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#6E544C] mb-1">Family Blessing Note</label>
                  <textarea
                    rows={2}
                    value={settings.family_message || ''}
                    onChange={(e) => setSettings({ ...settings, family_message: e.target.value })}
                    className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#6E544C] mb-1">Travel Information</label>
                  <textarea
                    rows={2}
                    value={settings.travel_info || ''}
                    onChange={(e) => setSettings({ ...settings, travel_info: e.target.value })}
                    className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Optional Our Story Configuration */}
            <div className="rounded-2xl border border-[#C59B43]/35 bg-[#FBF7F0] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#3B2621]">
                    Our Story (Optional)
                  </h2>
                  <p className="text-xs text-[#6E544C]">
                    Hide this section anytime if you prefer a shorter invitation.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.show_story}
                    onChange={(e) => setSettings({ ...settings, show_story: e.target.checked })}
                    className="accent-[#7A232E] w-4 h-4"
                  />
                  <span>Show Story Section</span>
                </label>
              </div>

              {settings.story_items.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="rounded-xl border border-[#C59B43]/25 bg-[#F4ECE0]/40 p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      value={item.year}
                      onChange={(e) => {
                        const copy = [...settings.story_items];
                        copy[idx] = { ...item, year: e.target.value };
                        setSettings({ ...settings, story_items: copy });
                      }}
                      placeholder="Year / Season"
                      className="rounded-lg border border-[#C59B43]/40 bg-[#FBF7F0] px-3 py-1.5 text-sm"
                    />
                    <input
                      value={item.title}
                      onChange={(e) => {
                        const copy = [...settings.story_items];
                        copy[idx] = { ...item, title: e.target.value };
                        setSettings({ ...settings, story_items: copy });
                      }}
                      placeholder="Chapter Title"
                      className="rounded-lg border border-[#C59B43]/40 bg-[#FBF7F0] px-3 py-1.5 text-sm"
                    />
                    <div className="flex gap-2">
                      <input
                        value={item.subtitle || ''}
                        onChange={(e) => {
                          const copy = [...settings.story_items];
                          copy[idx] = { ...item, subtitle: e.target.value };
                          setSettings({ ...settings, story_items: copy });
                        }}
                        placeholder="City"
                        className="w-full rounded-lg border border-[#C59B43]/40 bg-[#FBF7F0] px-3 py-1.5 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setSettings({
                            ...settings,
                            story_items: settings.story_items.filter((_, i) => i !== idx),
                          });
                        }}
                        className="p-2 text-[#982B36] hover:bg-[#982B36]/10 rounded-lg cursor-pointer"
                        aria-label="Remove story chapter"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => {
                      const copy = [...settings.story_items];
                      copy[idx] = { ...item, description: e.target.value };
                      setSettings({ ...settings, story_items: copy });
                    }}
                    placeholder="Story description..."
                    className="w-full rounded-lg border border-[#C59B43]/40 bg-[#FBF7F0] px-3 py-1.5 text-sm"
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={addStoryItem}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B43]/50 px-4 py-2 text-xs font-medium text-[#7A232E] hover:bg-[#F4ECE0] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Story Milestone
              </button>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-[#7A232E] px-6 py-3 text-sm font-medium text-[#FBF7F0] hover:bg-[#591620] cursor-pointer"
            >
              <Save className="w-4 h-4" /> Save Wedding Details
            </button>
          </form>
        )}

        {/* 3. EVENTS TAB */}
        {activeTab === 'events' && (
          <EventManagerTab events={events} onChange={setEvents} onStatus={notify} />
        )}

        {/* 4. GUESTS TAB */}
        {activeTab === 'guests' && (
          <GuestManagerTab
            guests={guests}
            rsvps={rsvps}
            events={events}
            onChange={setGuests}
            onStatus={notify}
          />
        )}

        {/* 5. GALLERY TAB */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddGalleryPhoto}
              className="rounded-2xl border border-[#C59B43]/35 bg-[#FBF7F0] p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-semibold text-[#3B2621]">
                Add Photo to Gallery
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6E544C] mb-1">
                    Image URL or Upload *
                  </label>
                  <div className="flex gap-2">
                    <input
                      required
                      value={newPhotoUrl}
                      onChange={(e) => setNewPhotoUrl(e.target.value)}
                      placeholder="/images/..."
                      className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                    />
                    <label className="inline-flex items-center gap-1 rounded-xl border border-[#C59B43]/50 px-3 py-2 text-xs font-medium text-[#7A232E] cursor-pointer hover:bg-[#F4ECE0] shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleGalleryUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#6E544C] mb-1">Category</label>
                  <select
                    value={newPhotoCategory}
                    onChange={(e) => setNewPhotoCategory(e.target.value as GalleryCategory)}
                    className="w-full rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] px-3 py-2 text-sm"
                  >
                    {GALLERY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#6E544C] mb-1">Title (Optional)</label>
                  <input
                    value={newPhotoTitle}
                    onChange={(e) => setNewPhotoTitle(e.target.value)}
                    className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E544C] mb-1">Caption (Optional)</label>
                  <input
                    value={newPhotoCaption}
                    onChange={(e) => setNewPhotoCaption(e.target.value)}
                    className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#7A232E] px-5 py-2 text-xs font-medium text-[#FBF7F0] hover:bg-[#591620] cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add to Gallery
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gallery.map((photo) => (
                <div
                  key={photo.id}
                  className="rounded-2xl border border-[#C59B43]/30 bg-[#FBF7F0] overflow-hidden"
                >
                  <img
                    src={photo.image_url}
                    alt={photo.title || 'Gallery item'}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-[#3B2621]">
                        {photo.title || 'Untitled'}
                      </p>
                      <p className="text-xs text-[#6E544C]">{photo.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await dataService.deleteGalleryPhoto(photo.id);
                        setGallery((prev) => prev.filter((p) => p.id !== photo.id));
                        notify('Photo removed.');
                      }}
                      aria-label="Delete photo"
                      className="p-2 rounded-lg text-[#982B36] hover:bg-[#982B36]/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. MUSIC TAB */}
        {activeTab === 'music' && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl border border-[#C59B43]/35 bg-[#FBF7F0] p-6 space-y-5 max-w-2xl"
          >
            <h2 className="font-display text-2xl font-semibold text-[#3B2621]">
              Background Music Settings
            </h2>

            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={settings.music_enabled}
                onChange={(e) => setSettings({ ...settings, music_enabled: e.target.checked })}
                className="accent-[#7A232E] w-4 h-4"
              />
              <span>Enable background instrumental music for guests</span>
            </label>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="block text-xs text-[#6E544C]">
                  Audio File URL or Upload (.wav / .mp3)
                </label>
                <span className="text-xs font-medium text-[#7A232E]">
                  Track: {extractTrackName(settings.music_url)}
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  value={settings.music_url}
                  onChange={(e) => setSettings({ ...settings, music_url: e.target.value })}
                  className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                />
                <label className="inline-flex items-center gap-1 rounded-xl border border-[#C59B43]/50 px-3 py-2 text-xs font-medium text-[#7A232E] cursor-pointer hover:bg-[#F4ECE0] shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Audio</span>
                  <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-[#6E544C] mb-1">
                <span>Default Volume</span>
                <span>{settings.music_default_volume}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={settings.music_default_volume}
                onChange={(e) =>
                  setSettings({ ...settings, music_default_volume: Number(e.target.value) })
                }
                className="w-full accent-[#7A232E]"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-[#7A232E] px-6 py-2.5 text-sm font-medium text-[#FBF7F0] hover:bg-[#591620] cursor-pointer"
            >
              <Save className="w-4 h-4" /> Save Music Settings
            </button>
          </form>
        )}
      </main>
    </div>
  );
}

