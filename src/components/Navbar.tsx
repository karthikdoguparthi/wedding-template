import { Calendar, Heart, Home, Image as ImageIcon, MapPin, Menu, Send, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export function Navbar({
  coupleTitle,
  showStory,
}: {
  coupleTitle: string;
  showStory: boolean;
}) {
  const [activeId, setActiveId] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const items: NavItem[] = [
    { id: 'home', label: 'Home', icon: Home },
    ...(showStory ? [{ id: 'story', label: 'Our Story', icon: Heart }] : []),
    { id: 'celebrations', label: 'Celebrations', icon: Calendar },
    { id: 'venue', label: 'Venue', icon: MapPin },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'rsvp', label: 'RSVP', icon: Send },
  ];

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.4] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [showStory]);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Top Compact Header */}
      <header className="sticky top-0 z-30 border-b border-[#C59B43]/25 bg-[#FBF7F0]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => scrollTo('home')}
            className="font-display text-xl sm:text-2xl font-semibold text-[#7A232E] tracking-tight cursor-pointer"
          >
            {coupleTitle}
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  className={`px-3.5 py-1.5 rounded-full text-sm transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#7A232E] text-[#FBF7F0] font-medium'
                      : 'text-[#3B2621] hover:bg-[#F4ECE0] hover:text-[#7A232E]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-full text-[#7A232E] hover:bg-[#F4ECE0] transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-[#C59B43]/20 bg-[#FBF7F0] px-4 py-3 flex flex-col gap-1"
            aria-label="Mobile navigation"
          >
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-left transition-colors ${
                    isActive
                      ? 'bg-[#7A232E] text-[#FBF7F0] font-medium'
                      : 'text-[#3B2621] hover:bg-[#F4ECE0]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Mobile Bottom Compact Pill Bar for thumb-friendly WhatsApp browsing */}
      <nav
        aria-label="Quick section navigation"
        className="md:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 rounded-full border border-[#C59B43]/40 bg-[#FBF7F0]/95 backdrop-blur-md px-2 py-1.5 shadow-lg shadow-[#3B2621]/10 max-w-[94vw] overflow-x-auto"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              aria-label={item.label}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#7A232E] text-[#FBF7F0] font-medium'
                  : 'text-[#6E544C] hover:text-[#7A232E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {isActive && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>
    </>
  );
}

