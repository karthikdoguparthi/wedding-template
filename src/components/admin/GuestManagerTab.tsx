import { Check, Copy, Edit2, Plus, Search, Trash2, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { dataService, generateInviteToken } from '../../lib/dataService';
import type {
  Guest,
  GuestCategory,
  InvitationStatus,
  RsvpStatus,
  RsvpSubmission,
  WeddingEvent,
} from '../../types/wedding';

interface GuestManagerTabProps {
  guests: Guest[];
  rsvps: RsvpSubmission[];
  events: WeddingEvent[];
  onChange: (guests: Guest[]) => void;
  onStatus: (msg: string) => void;
}

const CATEGORIES: GuestCategory[] = ['Family', 'Friends', 'Colleagues', 'Other'];

export function GuestManagerTab({
  guests,
  rsvps,
  events,
  onChange,
  onStatus,
}: GuestManagerTabProps) {
  const [search, setSearch] = useState('');
  const [rsvpFilter, setRsvpFilter] = useState<'all' | RsvpStatus>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [groupName, setGroupName] = useState('');
  const [category, setCategory] = useState<GuestCategory>('Friends');
  const [invitedCount, setInvitedCount] = useState(2);
  const [personalMessage, setPersonalMessage] = useState('');
  const [eventsInvited, setEventsInvited] = useState<string[]>([]);
  const [invitationStatus, setInvitationStatus] = useState<InvitationStatus>('pending');

  const filtered = useMemo(() => {
    return guests.filter((g) => {
      if (rsvpFilter !== 'all' && g.rsvp_status !== rsvpFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        g.full_name.toLowerCase().includes(q) ||
        (g.email || '').toLowerCase().includes(q) ||
        (g.group_name || '').toLowerCase().includes(q)
      );
    });
  }, [guests, rsvpFilter, search]);

  const startAdd = () => {
    setEditingId(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setGroupName('');
    setCategory('Friends');
    setInvitedCount(2);
    setPersonalMessage('');
    setEventsInvited(events.map((e) => e.id));
    setInvitationStatus('pending');
    setShowForm(true);
  };

  const startEdit = (g: Guest) => {
    setEditingId(g.id);
    setFullName(g.full_name);
    setEmail(g.email || '');
    setPhone(g.phone || '');
    setGroupName(g.group_name || '');
    setCategory(g.category);
    setInvitedCount(g.invited_count);
    setPersonalMessage(g.personal_message || '');
    setEventsInvited(g.events_invited || []);
    setInvitationStatus(g.invitation_status);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const existing = editingId ? guests.find((g) => g.id === editingId) : undefined;
    const payload: Omit<Guest, 'id'> & { id?: string } = {
      ...(editingId ? { id: editingId } : {}),
      full_name: fullName.trim(),
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      group_name: groupName.trim() || undefined,
      category,
      invite_token: existing?.invite_token || generateInviteToken(fullName),
      invitation_status: invitationStatus,
      rsvp_status: existing?.rsvp_status || 'pending',
      invited_count: invitedCount,
      events_invited: eventsInvited,
      personal_message: personalMessage.trim() || undefined,
    };

    try {
      const saved = await dataService.upsertGuest(payload);
      const next = editingId
        ? guests.map((g) => (g.id === editingId ? saved : g))
        : [saved, ...guests];
      onChange(next);
      setShowForm(false);
      onStatus(editingId ? 'Guest updated.' : 'Guest added with personalized invite link.');
    } catch (err) {
      onStatus(err instanceof Error ? err.message : 'Could not save guest.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Remove this guest?')) return;
    await dataService.deleteGuest(id);
    onChange(guests.filter((g) => g.id !== id));
    onStatus('Guest removed.');
  };

  const copyInviteLink = async (guest: Guest) => {
    const url = `${window.location.origin}/invite/${guest.invite_token}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(guest.id);
    if (guest.invitation_status === 'pending') {
      const updated = await dataService.upsertGuest({ ...guest, invitation_status: 'sent' });
      onChange(guests.map((g) => (g.id === guest.id ? updated : g)));
    }
    onStatus(`Copied invite link for ${guest.full_name}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const startIdx = lines[0].toLowerCase().includes('name') ? 1 : 0;
    const defaultEvents = events.map((ev) => ev.id);

    const parsed: Array<Omit<Guest, 'id'>> = [];
    for (let i = startIdx; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      if (!cols[0]) continue;
      const cat = CATEGORIES.includes(cols[4] as GuestCategory)
        ? (cols[4] as GuestCategory)
        : 'Friends';
      parsed.push({
        full_name: cols[0],
        email: cols[1] || undefined,
        phone: cols[2] || undefined,
        group_name: cols[3] || undefined,
        category: cat,
        invite_token: generateInviteToken(cols[0]),
        invitation_status: 'pending',
        rsvp_status: 'pending',
        invited_count: Math.max(1, Number(cols[5]) || 1),
        events_invited: defaultEvents,
        personal_message: cols[6] || undefined,
      });
    }

    if (parsed.length === 0) {
      onStatus('No valid guest rows found in CSV.');
      return;
    }

    const imported = await dataService.importGuests(parsed);
    onChange([...imported, ...guests]);
    onStatus(`Imported ${imported.length} guests from CSV.`);
    e.target.value = '';
  };

  const getGuestEventNames = (guest: Guest) => {
    const rsvp = rsvps.find((r) => r.guest_id === guest.id);
    const ids = rsvp?.attending_event_ids || guest.events_invited || [];
    return events
      .filter((ev) => ids.includes(ev.id))
      .map((ev) => ev.title.split(' ')[0])
      .join(', ');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#3B2621]">
            Guest List &amp; Personalized Invites
          </h2>
          <p className="text-xs text-[#6E544C]">
            Each guest receives a unique URL (<code>/invite/token</code>) with a personal greeting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B43]/50 bg-[#FBF7F0] px-4 py-2 text-xs font-medium text-[#7A232E] hover:bg-[#F4ECE0] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import CSV</span>
            <input type="file" accept=".csv,text/csv" onChange={handleCsvImport} className="hidden" />
          </label>
          <button
            type="button"
            onClick={startAdd}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#7A232E] px-4 py-2 text-xs font-medium text-[#FBF7F0] hover:bg-[#591620] cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Guest
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#6E544C] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guests by name, email, or family group..."
            className="w-full rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] pl-10 pr-4 py-2 text-sm focus:border-[#7A232E] focus:outline-none"
          />
        </div>
        <select
          value={rsvpFilter}
          onChange={(e) => setRsvpFilter(e.target.value as 'all' | RsvpStatus)}
          className="rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] px-3.5 py-2 text-sm"
        >
          <option value="all">All RSVP Statuses</option>
          <option value="attending">Attending</option>
          <option value="pending">Pending</option>
          <option value="declined">Declined</option>
          <option value="unsure">Not Sure Yet</option>
        </select>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#C59B43]/45 bg-[#FBF7F0] p-5 space-y-4"
        >
          <h3 className="font-display text-xl font-semibold text-[#3B2621]">
            {editingId ? 'Edit Guest' : 'Add New Guest'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Full Name *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GuestCategory)}
                className="w-full rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] px-3 py-2 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Group / Family</label>
              <input
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Invited Party Size</label>
              <input
                type="number"
                min={1}
                max={12}
                value={invitedCount}
                onChange={(e) => setInvitedCount(Number(e.target.value) || 1)}
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#6E544C] mb-1">
                Personal Invitation Note (Shown when they open their link)
              </label>
              <input
                value={personalMessage}
                onChange={(e) => setPersonalMessage(e.target.value)}
                placeholder="e.g. Cannot wait to dance with you at the Sangeet!"
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="rounded-full bg-[#7A232E] px-5 py-2 text-xs font-medium text-[#FBF7F0] hover:bg-[#591620] cursor-pointer"
            >
              Save Guest
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full border border-[#C59B43]/40 px-5 py-2 text-xs text-[#6E544C] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Guest List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#C59B43]/30 bg-[#FBF7F0] p-8 text-center text-sm text-[#6E544C]">
            No matching guests found.
          </div>
        ) : (
          filtered.map((g) => (
            <div
              key={g.id}
              className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-[#C59B43]/30 bg-[#FBF7F0] p-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-[#3B2621]">{g.full_name}</span>
                  <span className="rounded-full bg-[#F4ECE0] px-2.5 py-0.5 text-[11px] text-[#6E544C]">
                    {g.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                      g.rsvp_status === 'attending'
                        ? 'bg-[#6E8068]/15 text-[#495B43]'
                        : g.rsvp_status === 'declined'
                          ? 'bg-[#982B36]/15 text-[#7A232E]'
                          : 'bg-[#C59B43]/20 text-[#7B5A12]'
                    }`}
                  >
                    RSVP: {g.rsvp_status}
                  </span>
                  <span className="rounded-full bg-[#F4ECE0] px-2.5 py-0.5 text-[11px] text-[#6E544C] capitalize">
                    Invite: {g.invitation_status}
                  </span>
                </div>
                <p className="text-xs text-[#6E544C]">
                  Party of {g.invited_count}
                  {g.group_name ? ` • ${g.group_name}` : ''}
                  {g.email ? ` • ${g.email}` : ''}
                </p>
                <p className="text-[11px] text-[#6E544C]/80">
                  Events: {getGuestEventNames(g) || 'All'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyInviteLink(g)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B43]/50 px-3 py-1.5 text-xs font-medium text-[#7A232E] hover:bg-[#F4ECE0] cursor-pointer"
                >
                  {copiedId === g.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#6E8068]" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Invite Link</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(g)}
                  aria-label="Edit guest"
                  className="p-2 rounded-lg border border-[#C59B43]/30 text-[#7A232E] hover:bg-[#F4ECE0] cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(g.id)}
                  aria-label="Delete guest"
                  className="p-2 rounded-lg border border-[#982B36]/30 text-[#982B36] hover:bg-[#982B36]/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

