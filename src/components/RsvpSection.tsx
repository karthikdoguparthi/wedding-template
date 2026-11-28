import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, HeartHandshake, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { dataService } from '../lib/dataService';
import type { PublicGuestInvite, RsvpResponseStatus, WeddingEvent } from '../types/wedding';
import { OrnamentalDivider } from './Ornaments';

interface RsvpSectionProps {
  events: WeddingEvent[];
  guestInvite?: PublicGuestInvite | null;
}

const RESPONSE_OPTIONS: Array<{ value: RsvpResponseStatus; label: string; hint: string }> = [
  { value: 'attending', label: 'Joyfully Accept', hint: 'We will be there to celebrate' },
  { value: 'declined', label: 'Regretfully Decline', hint: 'Sending our warmest wishes' },
  { value: 'unsure', label: 'Not Sure Yet', hint: 'Will confirm our plans shortly' },
];

export function RsvpSection({ events, guestInvite }: RsvpSectionProps) {
  const prefersReduced = useReducedMotion();

  const [guestName, setGuestName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [responseStatus, setResponseStatus] = useState<RsvpResponseStatus>('attending');
  const [attendeesCount, setAttendeesCount] = useState(1);
  const [attendeeNames, setAttendeeNames] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [dietary, setDietary] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<'created' | 'duplicate' | null>(null);

  useEffect(() => {
    if (guestInvite) {
      setGuestName(guestInvite.full_name || '');
      setEmail(guestInvite.email || '');
      setPhone(guestInvite.phone || '');
      setAttendeesCount(guestInvite.invited_count || 1);
      if (guestInvite.events_invited && guestInvite.events_invited.length > 0) {
        setSelectedEvents(guestInvite.events_invited);
      } else {
        setSelectedEvents(events.map((e) => e.id));
      }
      if (guestInvite.rsvp_status !== 'pending') {
        setResponseStatus(guestInvite.rsvp_status);
      }
    } else if (events.length > 0 && selectedEvents.length === 0) {
      setSelectedEvents(events.map((e) => e.id));
    }
  }, [guestInvite, events]);

  const toggleEvent = (id: string) => {
    setSelectedEvents((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!guestName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }

    if (responseStatus === 'attending' && selectedEvents.length === 0 && events.length > 0) {
      setErrorMsg('Please select at least one celebration you plan to attend.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await dataService.submitRsvp({
        guest_id: guestInvite?.id ?? null,
        guest_name: guestName,
        email: email || undefined,
        phone: phone || undefined,
        response_status: responseStatus,
        attendees_count: responseStatus === 'declined' ? 0 : Math.max(1, attendeesCount),
        attendee_names: attendeeNames || undefined,
        attending_event_ids: responseStatus === 'declined' ? [] : selectedEvents,
        dietary_preferences: dietary || undefined,
        message_to_couple: message || undefined,
      });
      setSubmittedState(res.status);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to save your RSVP right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="rsvp" className="py-14 sm:py-20 px-4 sm:px-6 bg-[#F4ECE0]/55">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-[#7A232E]">Kindly Respond</p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#3B2621]">
            RSVP
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#6E544C]">
            Please let us know if you will be able to join us so we can prepare a warm welcome.
          </p>
          <OrnamentalDivider />
        </div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55 }}
          className="mt-8 rounded-[28px] border border-[#C59B43]/45 bg-[#FBF7F0] p-6 sm:p-10 shadow-lg shadow-[#3B2621]/8"
        >
          {submittedState ? (
            <div className="py-8 text-center">
              <div className="mx-auto w-14 h-14 rounded-full bg-[#6E8068]/15 text-[#6E8068] flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-3xl font-semibold text-[#3B2621]">
                {submittedState === 'duplicate'
                  ? 'We Already Received Your RSVP'
                  : 'Thank You for Your Response'}
              </h3>
              <p className="mt-2 font-serif-body text-sm sm:text-base text-[#6E544C] max-w-md mx-auto">
                {submittedState === 'duplicate'
                  ? `Thank you, ${guestName}. Your RSVP is already recorded in our guest list.`
                  : responseStatus === 'attending'
                    ? `We are overjoyed to celebrate with you, ${guestName}! Our families look forward to welcoming you.`
                    : responseStatus === 'unsure'
                      ? `Thank you, ${guestName}. We have noted your tentative response and hope you can make it.`
                      : `Thank you for letting us know, ${guestName}. You will be missed and warmly remembered.`}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#982B36]/30 bg-[#982B36]/10 px-4 py-3 text-sm text-[#7A232E]"
                >
                  {errorMsg}
                </div>
              )}

              {/* Attendance Radio Cards */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6E544C] mb-2.5">
                  Will you be joining us?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {RESPONSE_OPTIONS.map((opt) => {
                    const active = responseStatus === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setResponseStatus(opt.value)}
                        className={`rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#7A232E] bg-[#7A232E]/8 ring-1 ring-[#7A232E]'
                            : 'border-[#C59B43]/35 bg-[#FBF7F0] hover:bg-[#F4ECE0]/60'
                        }`}
                      >
                        <p className="text-sm font-semibold text-[#3B2621]">{opt.label}</p>
                        <p className="text-xs text-[#6E544C] mt-0.5">{opt.hint}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="rsvp-name" className="block text-xs uppercase tracking-wider text-[#6E544C] mb-1.5">
                    Your Full Name *
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Rahul Verma"
                    className="w-full rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] px-4 py-2.5 text-sm text-[#3B2621] focus:border-[#7A232E] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="rsvp-email" className="block text-xs uppercase tracking-wider text-[#6E544C] mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    id="rsvp-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rahul@example.com"
                    className="w-full rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] px-4 py-2.5 text-sm text-[#3B2621] focus:border-[#7A232E] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="rsvp-phone" className="block text-xs uppercase tracking-wider text-[#6E544C] mb-1.5">
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    id="rsvp-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] px-4 py-2.5 text-sm text-[#3B2621] focus:border-[#7A232E] focus:outline-none"
                  />
                </div>

                {responseStatus !== 'declined' && (
                  <div>
                    <label htmlFor="rsvp-count" className="block text-xs uppercase tracking-wider text-[#6E544C] mb-1.5">
                      Number of Attendees
                    </label>
                    <input
                      id="rsvp-count"
                      type="number"
                      min={1}
                      max={12}
                      value={attendeesCount}
                      onChange={(e) => setAttendeesCount(Number(e.target.value) || 1)}
                      className="w-full rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] px-4 py-2.5 text-sm text-[#3B2621] focus:border-[#7A232E] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {responseStatus !== 'declined' && (
                <>
                  <div>
                    <label htmlFor="rsvp-attendees" className="block text-xs uppercase tracking-wider text-[#6E544C] mb-1.5">
                      Names of Accompanying Guests (Optional)
                    </label>
                    <input
                      id="rsvp-attendees"
                      type="text"
                      value={attendeeNames}
                      onChange={(e) => setAttendeeNames(e.target.value)}
                      placeholder="e.g. Priya Nair, Kabir Verma"
                      className="w-full rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] px-4 py-2.5 text-sm text-[#3B2621] focus:border-[#7A232E] focus:outline-none"
                    />
                  </div>

                  {events.length > 0 && (
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#6E544C] mb-2">
                        Which celebrations will you attend?
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {events.map((ev) => {
                          const checked = selectedEvents.includes(ev.id);
                          return (
                            <label
                              key={ev.id}
                              className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                                checked
                                  ? 'border-[#7A232E]/60 bg-[#7A232E]/5'
                                  : 'border-[#C59B43]/30 bg-[#FBF7F0]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleEvent(ev.id)}
                                className="accent-[#7A232E] w-4 h-4 rounded"
                              />
                              <span className="font-medium text-[#3B2621]">{ev.title}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="rsvp-diet" className="block text-xs uppercase tracking-wider text-[#6E544C] mb-1.5">
                      Dietary Preferences / Allergies (Optional)
                    </label>
                    <input
                      id="rsvp-diet"
                      type="text"
                      value={dietary}
                      onChange={(e) => setDietary(e.target.value)}
                      placeholder="e.g. Vegetarian, Jain, Gluten-free, Nut allergy"
                      className="w-full rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] px-4 py-2.5 text-sm text-[#3B2621] focus:border-[#7A232E] focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="rsvp-message" className="block text-xs uppercase tracking-wider text-[#6E544C] mb-1.5">
                  Blessings or Note to the Couple (Optional)
                </label>
                <textarea
                  id="rsvp-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share a warm wish, song request for the Sangeet, or arrival note..."
                  className="w-full rounded-xl border border-[#C59B43]/40 bg-[#FBF7F0] px-4 py-2.5 text-sm text-[#3B2621] focus:border-[#7A232E] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#7A232E] px-8 py-3.5 text-sm font-medium text-[#FBF7F0] shadow-md shadow-[#7A232E]/20 hover:bg-[#591620] disabled:opacity-60 transition-all cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending RSVP...</span>
                  </>
                ) : (
                  <>
                    <HeartHandshake className="w-4 h-4" />
                    <span>Confirm RSVP</span>
                  </>
                )}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}

