export type UserRole = 'admin' | 'student';

export interface StudentAccount {
  id: string;
  name: string;
  email: string;
  studentId: string;
  department: string;
  password: string;
  registeredAt: string;
}

export interface UserSession {
  role: UserRole;
  name: string;
  email: string;
  studentId?: string;
  department?: string;
}

export interface UserProfile {
  role: UserRole;
  name: string;
  email: string;
  studentId?: string;
  department?: string;
}

export interface Attendee {
  id: string;
  eventId: string;
  eventTitle: string;
  name: string;
  email: string;
  studentId?: string;
  ticketCode: string;
  registeredAt: string;
  checkedIn: boolean;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  maxAttendees: number;
  registeredCount: number;
  category: string;
  createdBy: string;
  attendees: Attendee[];
  status?: 'open' | 'closed' | 'cancelled';
}
