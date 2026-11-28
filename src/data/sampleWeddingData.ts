import type {
  GalleryPhoto,
  Guest,
  RsvpSubmission,
  WeddingEvent,
  WeddingSettings,
} from '../types/wedding';

// ============================================================================
// Sample Wedding Data (Editable from Admin Dashboard)
// Clearly separated from live Supabase data so you can customize everything
// without touching code.
// ============================================================================

export const SAMPLE_SETTINGS: WeddingSettings = {
  id: 'default',
  bride_name: 'Meera',
  groom_name: 'Aarav',
  wedding_date: '2026-12-13T18:30:00+05:30',
  wedding_city: 'Udaipur, Rajasthan',
  venue_name: 'The Oberoi Udaivilas Courtyard',
  venue_address: 'Badi-Gorela-Mulla Talai Rd, Haridasji Ki Magri, Udaipur, Rajasthan 313001',
  venue_maps_url:
    'https://www.google.com/maps/search/?api=1&query=The+Oberoi+Udaivilas+Udaipur+Rajasthan',
  venue_image_url: '/images/venue-palace.jpg',
  parking_info:
    'Complimentary valet parking is available at the main palace gate for all wedding guests throughout the celebrations.',
  nearby_hotels: [
    {
      name: 'Taj Lake Palace',
      distance: '10 mins by boat / 15 mins drive',
      note: 'Preferred wedding block available under "Aarav & Meera Wedding"',
      maps_url: 'https://www.google.com/maps/search/?api=1&query=Taj+Lake+Palace+Udaipur',
    },
    {
      name: 'Trident Udaipur',
      distance: '3 mins walk',
      note: 'Adjacent to the main venue with shuttle service between functions',
      maps_url: 'https://www.google.com/maps/search/?api=1&query=Trident+Udaipur',
    },
    {
      name: 'The Leela Palace Udaipur',
      distance: '12 mins drive',
      note: 'Lakeside heritage suites overlooking Lake Pichola',
      maps_url: 'https://www.google.com/maps/search/?api=1&query=The+Leela+Palace+Udaipur',
    },
  ],
  travel_info:
    'Maharana Pratap Airport (UDR) is a 45-minute drive from Lake Pichola. Dedicated airport transfers will be coordinated on December 11 and 12—please share your flight details in your RSVP or with our hospitality desk.',
  welcome_blessing: '॥ श्री गणेशाय नमः ॥',
  invitation_message:
    'With the blessings of our families and the love of everyone who has been part of our journey, we joyfully invite you to celebrate the beginning of our forever.',
  family_message:
    'Together with Smt. Kavita & Shri Rajesh Sharma and Smt. Sunita & Shri Vikramaditya Rao, we await the honor of welcoming you to Udaipur for three days of warmth, music, rituals, and togetherness.',
  show_story: true,
  story_title: 'A Little Story of Us',
  story_items: [
    {
      id: 'story-1',
      year: 'Autumn 2022',
      title: 'A Rainy Evening & Filter Coffee',
      subtitle: 'Bengaluru',
      description:
        'We met at a mutual friend’s book club in Indiranagar. What was supposed to be a brief conversation over filter coffee turned into three hours of laughter while waiting out an unexpected monsoon downpour.',
      image_url: '/images/celebration-florals.jpg',
    },
    {
      id: 'story-2',
      year: 'Winter 2024',
      title: 'Quiet Mornings by the Lake',
      subtitle: 'Udaipur',
      description:
        'On our first trip to Udaipur, watching brass diyas float across Lake Pichola at dusk, we knew this city held a special stillness for us—the very place we would one day invite our loved ones to.',
      image_url: '/images/venue-palace.jpg',
    },
    {
      id: 'story-3',
      year: 'Spring 2026',
      title: 'Yes, Forever',
      subtitle: 'With Both Families',
      description:
        'Surrounded by marigolds, homemade sweets, and both our families under one roof, we exchanged rings and blessings—beginning the countdown to our December celebrations.',
      image_url: '/images/couple-hero.jpg',
    },
  ],
  music_enabled: true,
  music_url: '/audio/wedding-ambience.wav',
  music_default_volume: 25,
  theme_accent: 'burgundy',
};

export const SAMPLE_EVENTS: WeddingEvent[] = [
  {
    id: 'evt-haldi',
    title: 'Haldi & Choora Morning',
    event_date: '2026-12-12',
    start_time: '10:30 AM',
    end_time: '1:30 PM',
    description:
      'An intimate sun-drenched morning filled with turmeric blessings, marigold showers, folk songs, and homemade Rajasthani delicacies.',
    venue_name: 'Surya Mahal Courtyard',
    venue_address: 'The Oberoi Udaivilas, Haridasji Ki Magri, Udaipur',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=The+Oberoi+Udaivilas+Udaipur+Rajasthan',
    dress_code: 'Marigold Yellow, Mustard & Ivory Cotton',
    cover_image_url: '/images/celebration-florals.jpg',
    notes: 'Light floral accessories will be provided at the entrance.',
    icon_name: 'sun',
    show_countdown: false,
    sort_order: 1,
  },
  {
    id: 'evt-mehendi',
    title: 'Mehendi & High Tea',
    event_date: '2026-12-12',
    start_time: '4:00 PM',
    end_time: '7:00 PM',
    description:
      'Henna artists, live santoor music, lac bangle stalls, and sunset chai overlooking the lake.',
    venue_name: 'Champa Bagh Lawns',
    venue_address: 'The Oberoi Udaivilas, Haridasji Ki Magri, Udaipur',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=The+Oberoi+Udaivilas+Udaipur+Rajasthan',
    dress_code: 'Sage Green, Peach & Floral Prints',
    cover_image_url: '/images/og-preview.jpg',
    notes: 'Comfortable footwear recommended for the garden lawns.',
    icon_name: 'flower',
    show_countdown: false,
    sort_order: 2,
  },
  {
    id: 'evt-sangeet',
    title: 'Sangeet & Starlight Gala',
    event_date: '2026-12-12',
    start_time: '8:00 PM',
    end_time: '11:30 PM',
    description:
      'An evening of family performances, heartfelt toasts, and dancing under a canopy of warm lanterns.',
    venue_name: 'The Grand Darbar Hall',
    venue_address: 'The Oberoi Udaivilas, Haridasji Ki Magri, Udaipur',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=The+Oberoi+Udaivilas+Udaipur+Rajasthan',
    dress_code: 'Festive Indo-Western / Jewel Tones',
    cover_image_url: '/images/venue-palace.jpg',
    notes: 'Dinner and warm winter kahwa served from 9:00 PM.',
    icon_name: 'music',
    show_countdown: false,
    sort_order: 3,
  },
  {
    id: 'evt-wedding',
    title: 'Baraat, Jaimala & Pheras',
    event_date: '2026-12-13',
    start_time: '5:00 PM',
    end_time: '9:30 PM',
    description:
      'The Baraat procession gathers at the palace archway, followed by the Jaimala at twilight and sacred Vedic Pheras around the ceremonial fire.',
    venue_name: 'Lakeside Mandap Pavilion',
    venue_address: 'The Oberoi Udaivilas, Haridasji Ki Magri, Udaipur',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=The+Oberoi+Udaivilas+Udaipur+Rajasthan',
    dress_code: 'Traditional Indian — Silk Sarees, Lehengas & Sherwanis',
    cover_image_url: '/images/couple-hero.jpg',
    notes: 'Baraat assembly begins promptly at 5:00 PM at the East Courtyard.',
    icon_name: 'flame',
    show_countdown: true,
    sort_order: 4,
  },
  {
    id: 'evt-reception',
    title: 'Wedding Reception Dinner',
    event_date: '2026-12-14',
    start_time: '7:30 PM',
    end_time: '11:00 PM',
    description:
      'A candlelit celebratory dinner with live classical fusion, warm conversations, and blessings for the newlyweds.',
    venue_name: 'Chandni Terrace',
    venue_address: 'The Oberoi Udaivilas, Haridasji Ki Magri, Udaipur',
    maps_url:
      'https://www.google.com/maps/search/?api=1&query=The+Oberoi+Udaivilas+Udaipur+Rajasthan',
    dress_code: 'Elegant Evening Formal / Ivory, Gold & Burgundy',
    cover_image_url: '/images/venue-palace.jpg',
    notes: 'Shawl wraps will be available as the lakeside breeze cools.',
    icon_name: 'sparkles',
    show_countdown: false,
    sort_order: 5,
  },
];

export const SAMPLE_GALLERY: GalleryPhoto[] = [
  {
    id: 'gal-1',
    title: 'Golden Hour Portrait',
    caption: 'Wrapped in marigolds, jasmine, and quiet anticipation.',
    category: 'Pre-wedding',
    image_url: '/images/couple-hero.jpg',
    sort_order: 1,
  },
  {
    id: 'gal-2',
    title: 'The Courtyard at Dusk',
    caption: 'Where diyas will light our three evenings in Udaipur.',
    category: 'Celebrations',
    image_url: '/images/venue-palace.jpg',
    sort_order: 2,
  },
  {
    id: 'gal-3',
    title: 'Marigolds & Jasmine',
    caption: 'Traditional florals and brass urlis for the morning rituals.',
    category: 'Celebrations',
    image_url: '/images/celebration-florals.jpg',
    sort_order: 3,
  },
  {
    id: 'gal-4',
    title: 'The Keepsake Suite',
    caption: 'Handcrafted ivory stationery sealed with antique gold.',
    category: 'Memories',
    image_url: '/images/og-preview.jpg',
    sort_order: 4,
  },
];

export const SAMPLE_GUESTS: Guest[] = [
  {
    id: 'guest-rahul',
    full_name: 'Rahul Verma',
    email: 'rahul.verma@example.com',
    phone: '+91 98765 43210',
    group_name: 'College Friends',
    category: 'Friends',
    invite_token: 'rahul-verma',
    invitation_status: 'sent',
    rsvp_status: 'attending',
    invited_count: 2,
    events_invited: ['evt-haldi', 'evt-mehendi', 'evt-sangeet', 'evt-wedding', 'evt-reception'],
    personal_message: 'It would not be the same without you and Priya on the Sangeet dance floor!',
  },
  {
    id: 'guest-ananya',
    full_name: 'Ananya & Kabir Kapoor',
    email: 'ananya.kapoor@example.com',
    phone: '+91 98201 11223',
    group_name: 'Sharma Family',
    category: 'Family',
    invite_token: 'ananya-kapoor',
    invitation_status: 'opened',
    rsvp_status: 'pending',
    invited_count: 3,
    events_invited: ['evt-haldi', 'evt-mehendi', 'evt-sangeet', 'evt-wedding', 'evt-reception'],
    personal_message: 'So excited to celebrate together with the whole family in Udaipur!',
  },
  {
    id: 'guest-vikram',
    full_name: 'Dr. Vikram Sethi',
    email: 'vikram.sethi@example.com',
    phone: '+91 98111 44556',
    group_name: 'Design Studio',
    category: 'Colleagues',
    invite_token: 'vikram-sethi',
    invitation_status: 'pending',
    rsvp_status: 'pending',
    invited_count: 2,
    events_invited: ['evt-wedding', 'evt-reception'],
  },
];

export const SAMPLE_RSVPS: RsvpSubmission[] = [
  {
    id: 'rsvp-1',
    guest_id: 'guest-rahul',
    guest_name: 'Rahul Verma',
    email: 'rahul.verma@example.com',
    phone: '+91 98765 43210',
    response_status: 'attending',
    attendees_count: 2,
    attendee_names: 'Rahul Verma, Priya Nair',
    attending_event_ids: ['evt-haldi', 'evt-mehendi', 'evt-sangeet', 'evt-wedding', 'evt-reception'],
    dietary_preferences: 'Vegetarian',
    message_to_couple: 'Counting down the days! Cannot wait to celebrate with you both.',
    created_at: '2026-11-20T14:30:00Z',
  },
];

