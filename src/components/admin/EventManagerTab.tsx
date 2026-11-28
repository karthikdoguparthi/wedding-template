import { ArrowDown, ArrowUp, Edit2, Plus, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { dataService } from '../../lib/dataService';
import type { WeddingEvent } from '../../types/wedding';

interface EventManagerTabProps {
  events: WeddingEvent[];
  onChange: (events: WeddingEvent[]) => void;
  onStatus: (msg: string) => void;
}

const EMPTY_FORM: Omit<WeddingEvent, 'id'> = {
  title: '',
  event_date: '2026-12-13',
  start_time: '5:00 PM',
  end_time: '8:00 PM',
  description: '',
  venue_name: '',
  venue_address: '',
  maps_url: '',
  dress_code: '',
  cover_image_url: '',
  notes: '',
  icon_name: 'sparkles',
  show_countdown: false,
  sort_order: 1,
};

export function EventManagerTab({ events, onChange, onStatus }: EventManagerTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<WeddingEvent, 'id'>>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const startAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sort_order: events.length + 1 });
    setShowForm(true);
  };

  const startEdit = (ev: WeddingEvent) => {
    setEditingId(ev.id);
    const { id: _id, ...rest } = ev;
    setForm(rest);
    setShowForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await dataService.uploadMediaFile(file, 'wedding-media');
      setForm((prev) => ({ ...prev, cover_image_url: url }));
      onStatus('Event cover image uploaded.');
    } catch (err) {
      onStatus(err instanceof Error ? err.message : 'Image upload failed');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await dataService.upsertEvent(
        editingId ? { ...form, id: editingId } : form
      );
      const next = editingId
        ? events.map((ev) => (ev.id === editingId ? saved : ev))
        : [...events, saved];
      onChange(next.sort((a, b) => a.sort_order - b.sort_order));
      setShowForm(false);
      onStatus(editingId ? 'Event updated.' : 'Event added.');
    } catch (err) {
      onStatus(err instanceof Error ? err.message : 'Could not save event.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Remove this wedding function?')) return;
    try {
      await dataService.deleteEvent(id);
      onChange(events.filter((ev) => ev.id !== id));
      onStatus('Event removed.');
    } catch (err) {
      onStatus(err instanceof Error ? err.message : 'Failed to delete event.');
    }
  };

  const moveEvent = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= events.length) return;
    const copy = [...events];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    const reordered = copy.map((ev, i) => ({ ...ev, sort_order: i + 1 }));
    onChange(reordered);
    await dataService.reorderEvents(reordered);
    onStatus('Event order updated.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#3B2621]">
            Events &amp; Celebrations
          </h2>
          <p className="text-xs text-[#6E544C]">
            Add, edit, reorder, or remove functions on your wedding timeline.
          </p>
        </div>
        <button
          type="button"
          onClick={startAdd}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#7A232E] px-4 py-2 text-xs font-medium text-[#FBF7F0] hover:bg-[#591620] cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Event
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#C59B43]/45 bg-[#FBF7F0] p-5 space-y-4"
        >
          <h3 className="font-display text-xl font-semibold text-[#3B2621]">
            {editingId ? 'Edit Function' : 'New Wedding Function'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Event Name *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Haldi & Mehendi"
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Date *</label>
              <input
                type="date"
                required
                value={form.event_date}
                onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Start Time *</label>
              <input
                required
                value={form.start_time}
                onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                placeholder="e.g. 4:00 PM"
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E544C] mb-1">End Time</label>
              <input
                value={form.end_time || ''}
                onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                placeholder="e.g. 7:30 PM"
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Venue Name *</label>
              <input
                required
                value={form.venue_name}
                onChange={(e) => setForm({ ...form, venue_name: e.target.value })}
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Dress Code</label>
              <input
                value={form.dress_code || ''}
                onChange={(e) => setForm({ ...form, dress_code: e.target.value })}
                placeholder="e.g. Pastel Florals"
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs text-[#6E544C] mb-1">Full Venue Address *</label>
              <input
                required
                value={form.venue_address}
                onChange={(e) => setForm({ ...form, venue_address: e.target.value })}
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Google Maps Link</label>
              <input
                value={form.maps_url || ''}
                onChange={(e) => setForm({ ...form, maps_url: e.target.value })}
                placeholder="https://maps.google.com/..."
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Icon</label>
              <select
                value={form.icon_name}
                onChange={(e) => setForm({ ...form, icon_name: e.target.value })}
                className="w-full rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] px-3 py-2 text-sm"
              >
                <option value="sun">Sun (Haldi)</option>
                <option value="flower">Flower (Mehendi)</option>
                <option value="music">Music (Sangeet)</option>
                <option value="flame">Sacred Fire (Pheras)</option>
                <option value="sparkles">Sparkles (Reception)</option>
                <option value="wine">Toast (Cocktail)</option>
                <option value="heart">Heart</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs text-[#6E544C] mb-1">Description *</label>
              <textarea
                required
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Cover Image URL or Upload</label>
              <div className="flex gap-2">
                <input
                  value={form.cover_image_url || ''}
                  onChange={(e) => setForm({ ...form, cover_image_url: e.target.value })}
                  placeholder="/images/..."
                  className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
                />
                <label className="inline-flex items-center gap-1 rounded-xl border border-[#C59B43]/50 px-3 py-2 text-xs font-medium text-[#7A232E] cursor-pointer hover:bg-[#F4ECE0] shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#6E544C] mb-1">Guest Notes</label>
              <input
                value={form.notes || ''}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="e.g. Valet available at East Gate"
                className="w-full rounded-xl border border-[#C59B43]/40 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#7A232E] px-5 py-2 text-xs font-medium text-[#FBF7F0] hover:bg-[#591620] cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Function'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full border border-[#C59B43]/40 px-5 py-2 text-xs text-[#6E544C] hover:bg-[#F4ECE0] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {events.map((ev, index) => (
          <div
            key={ev.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#C59B43]/30 bg-[#FBF7F0] p-4"
          >
            <div>
              <p className="font-display text-xl font-semibold text-[#3B2621]">{ev.title}</p>
              <p className="text-xs text-[#7A232E] mt-0.5">
                {ev.event_date} &bull; {ev.start_time}
                {ev.end_time ? ` – ${ev.end_time}` : ''} &bull; {ev.venue_name}
              </p>
              {ev.dress_code && (
                <p className="text-xs text-[#6E544C] mt-0.5">Dress code: {ev.dress_code}</p>
              )}
            </div>

            <div className="flex items-center gap-1.5 self-end sm:self-center">
              <button
                type="button"
                onClick={() => moveEvent(index, -1)}
                disabled={index === 0}
                aria-label="Move up"
                className="p-2 rounded-lg border border-[#C59B43]/30 text-[#6E544C] disabled:opacity-30 hover:bg-[#F4ECE0] cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => moveEvent(index, 1)}
                disabled={index === events.length - 1}
                aria-label="Move down"
                className="p-2 rounded-lg border border-[#C59B43]/30 text-[#6E544C] disabled:opacity-30 hover:bg-[#F4ECE0] cursor-pointer"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => startEdit(ev)}
                aria-label="Edit event"
                className="p-2 rounded-lg border border-[#C59B43]/30 text-[#7A232E] hover:bg-[#F4ECE0] cursor-pointer"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(ev.id)}
                aria-label="Delete event"
                className="p-2 rounded-lg border border-[#982B36]/30 text-[#982B36] hover:bg-[#982B36]/10 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

