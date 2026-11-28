import { AnimatePresence } from 'framer-motion';
import { Lock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EventsTimelineSection } from '../components/EventsTimelineSection';
import { FloatingPetals } from '../components/FloatingPetals';
import { GallerySection } from '../components/GallerySection';
import { InvitationCardSection } from '../components/InvitationCardSection';
import { MusicPlayer } from '../components/MusicPlayer';
import { Navbar } from '../components/Navbar';
import { OpeningCurtain } from '../components/OpeningCurtain';
import { OrnamentalDivider } from '../components/Ornaments';
import { RsvpSection } from '../components/RsvpSection';
import { StorySection } from '../components/StorySection';
import { VenueTravelSection } from '../components/VenueTravelSection';
import { MusicProvider, useMusic } from '../context/MusicContext';
import { dataService } from '../lib/dataService';
import type {
  GalleryPhoto,
  PublicGuestInvite,
  WeddingEvent,
  WeddingSettings,
} from '../types/wedding';

function InvitationContent({
  settings,
  events,
  gallery,
  guestInvite,
}: {
  settings: WeddingSettings;
  events: WeddingEvent[];
  gallery: GalleryPhoto[];
  guestInvite: PublicGuestInvite | null;
}) {
  const [opened, setOpened] = useState(false);
  const { startFromWelcome } = useMusic();

  const handleOpenInvitation = () => {
    setOpened(true);
    startFromWelcome();
  };

  useEffect(() => {
    document.title = `${settings.groom_name} & ${settings.bride_name} — Wedding Invitation`;
  }, [settings.groom_name, settings.bride_name]);

  const showStory = Boolean(
    settings.show_story && settings.story_items && settings.story_items.length > 0
  );

  return (
    <div className="min-h-screen paper-texture relative pb-16 md:pb-0">
      <FloatingPetals count={10} />

      <AnimatePresence>
        {!opened && (
          <OpeningCurtain
            settings={settings}
            guestInvite={guestInvite}
            onOpen={handleOpenInvitation}
          />
        )}
      </AnimatePresence>

      <Navbar
        coupleTitle={`${settings.groom_name} & ${settings.bride_name}`}
        showStory={showStory}
      />

      <main className="relative z-20">
        <InvitationCardSection settings={settings} guestInvite={guestInvite} />
        <StorySection settings={settings} />
        <EventsTimelineSection events={events} />
        <VenueTravelSection settings={settings} />
        <GallerySection photos={gallery} />
        <RsvpSection events={events} guestInvite={guestInvite} />
      </main>

      <footer className="relative z-20 border-t border-[#C59B43]/25 bg-[#FBF7F0] py-10 px-4 text-center">
        <p className="font-display text-2xl sm:text-3xl font-semibold text-[#7A232E]">
          {settings.groom_name} &amp; {settings.bride_name}
        </p>
        <p className="mt-1 text-xs sm:text-sm text-[#6E544C]">
          With love &amp; gratitude &bull; {settings.wedding_city}
        </p>
        <OrnamentalDivider className="my-4" />
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-xs text-[#6E544C]/75 hover:text-[#7A232E] transition-colors"
        >
          <Lock className="w-3 h-3" />
          <span>Couple &amp; Admin Portal</span>
        </Link>
      </footer>

      <MusicPlayer />
    </div>
  );
}

export function InvitationPage() {
  const { token } = useParams<{ token?: string }>();
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<WeddingSettings | null>(null);
  const [events, setEvents] = useState<WeddingEvent[]>([]);
  const [gallery, setGallery] = useState<GalleryPhoto[]>([]);
  const [guestInvite, setGuestInvite] = useState<PublicGuestInvite | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      const [s, e, g, invite] = await Promise.all([
        dataService.getSettings(),
        dataService.getEvents(),
        dataService.getGallery(),
        token ? dataService.getGuestByToken(token) : Promise.resolve(null),
      ]);
      if (!mounted) return;
      setSettings(s);
      setEvents(e);
      setGallery(g);
      setGuestInvite(invite);
      setLoading(false);
    }
    void load();
    return () => {
      mounted = false;
    };
  }, [token]);

  if (loading || !settings) {
    return (
      <div className="min-h-screen paper-texture flex items-center justify-center">
        <div className="text-center">
          <p className="font-display text-3xl text-[#7A232E]">Preparing Your Invitation...</p>
        </div>
      </div>
    );
  }

  return (
    <MusicProvider
      musicUrl={settings.music_url}
      defaultVolume={settings.music_default_volume}
      musicEnabled={settings.music_enabled}
    >
      <InvitationContent
        settings={settings}
        events={events}
        gallery={gallery}
        guestInvite={guestInvite}
      />
    </MusicProvider>
  );
}

