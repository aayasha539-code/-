export type GigType = 'concert' | 'festival' | 'club';

export type TicketOpenStatus = 'upcoming' | 'open' | 'tba';

export interface Gig {
  id: string;
  bandId: string;
  bandName: string;
  title: string;
  type: GigType;
  date: string; // Primary start date YYYY-MM-DD
  dates?: string[]; // All active dates for multi-day concerts (YYYY-MM-DD[])
  displayDate: string;
  time: string;
  venue: string;
  city: string;
  posterImage: string;
  moodTags: string[];
  ticketOpenAt: string; // e.g. '2026. 12. 03 (목) 20:00'
  ticketOpenStatus: TicketOpenStatus;
  ticketVendor: string; // e.g. '인터파크 티켓', '예스24 티켓'
  presaleNote?: string; // Optional fanclub presale date info
  lineup?: string[];
  sharedEventKey?: string;
  sourceUrl?: string;
  sourceLabel?: string;
}

export interface Band {
  id: string;
  name: string;
  englishName: string;
  genres: string[];
  moodTags: string[];
  origin: string;
  bio: string;
  members: string;
  representativeTracks: string[];
  imageUrl: string;
  imageSource: string;
  imageSourceUrl?: string;
  imageLicenseNote: string;
  officialUrl: string;
  officialLabel: string;
  recentNote?: string;
}

export type ActiveTab = 'home' | 'explore' | 'artists' | 'calendar' | 'saved';
