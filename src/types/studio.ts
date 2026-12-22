export type BookingStatus = "PENDING_CALL" | "CONFIRMED";

export type DateStatus = "PENDING_CALL" | "CONFIRMED" | "BLOCKED";

export interface PortfolioFilm {
  id: string;
  couple: string;
  location: string;
  venue: string;
  year: string;
  category: string;
  duration: string;
  views: string;
  cover: string;
  videoUrl?: string;
  description: string;
  tags: string[];
}

export interface Booking {
  id: string;
  date: string;
  endDate: string;
  brokerName: string;
  agency: string;
  phone: string;
  email: string;
  eventType: string;
  guestCount: string;
  budget: string;
  venue: string;
  deliverables: string;
  notes: string;
  status: BookingStatus;
  createdAt: string;
}

export interface StudioDatabase {
  bookings: Booking[];
  blockedDates: string[];
  portfolio: PortfolioFilm[];
}

export interface PublicStudioPayload {
  portfolio: PortfolioFilm[];
  dateStatuses: Record<string, DateStatus>;
}
