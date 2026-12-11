export type UserRole = 'admin' | 'participant';

export type EventStatus = 'upcoming' | 'ongoing' | 'completed';

export type RegistrationStatus = 'confirmed' | 'checked_in' | 'cancelled';

export interface UserSession {
  id: number;
  role: UserRole;
  full_name: string;
  email: string;
  organization?: string | null;
  student_id?: string | null;
  created_at?: string;
}

export interface EventItem {
  id: number;
  title: string;
  description: string;
  category: string;
  venue: string;
  city: string;
  event_date: string;
  start_time: string;
  end_time: string;
  capacity: number;
  registered_count: number;
  remaining_seats: number;
  organizer_id: number;
  organizer_name: string;
  status: EventStatus;
  registration_open: boolean;
  created_at: string;
}

export interface EventPayload {
  title: string;
  description: string;
  category: string;
  venue: string;
  city: string;
  event_date: string;
  start_time: string;
  end_time: string;
  capacity: number;
  status: EventStatus;
  registration_open?: boolean;
}

export interface PassRecord {
  id: number;
  event_id: number;
  user_id: number;
  pass_code: string;
  status: RegistrationStatus;
  registered_at: string;
  event_title: string;
  category: string;
  venue: string;
  city: string;
  event_date: string;
  start_time: string;
  end_time: string;
  event_status: EventStatus;
  organizer_name: string;
  attendee_name: string;
  attendee_email: string;
  student_id?: string | null;
}

export interface RosterEntry {
  id: number;
  event_id: number;
  user_id: number;
  pass_code: string;
  status: RegistrationStatus;
  registered_at: string;
  full_name: string;
  email: string;
  organization?: string | null;
  student_id?: string | null;
  event_title: string;
}

export interface CategoryBreakdownItem {
  category: string;
  event_count: number;
  capacity: number;
  registrations: number;
}

export interface RecentRegistrationItem {
  id: number;
  pass_code: string;
  status: RegistrationStatus;
  registered_at: string;
  attendee_name: string;
  attendee_email: string;
  event_id: number;
  event_title: string;
  event_category: string;
}

export interface SystemMetricsData {
  total_events: number;
  upcoming_events: number;
  total_capacity: number;
  confirmed_registrations: number;
  checked_in_count: number;
  available_seats: number;
  avg_occupancy_pct: number;
  category_breakdown: CategoryBreakdownItem[];
  recent_registrations: RecentRegistrationItem[];
}
