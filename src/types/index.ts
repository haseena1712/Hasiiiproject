export type AppRole = 'admin' | 'management' | 'user';

export type AuditoriumStatus = 'available' | 'occupied' | 'maintenance';

export type BookingStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface Profile {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
}

export interface Auditorium {
  id: string;
  name: string;
  capacity: number;
  status: AuditoriumStatus;
  description: string;
  created_at: string;
}

export interface Booking {
  id: string;
  user_id: string;
  auditorium_id: string;
  date: string;
  time_slot: string;
  purpose: string;
  status: BookingStatus;
  created_at: string;
  // joined
  auditoriums?: Auditorium;
  profiles?: Profile;
}

export interface Notification {
  id: string;
  user_id: string;
  message: string;
  read: boolean;
  created_at: string;
}

export const TIME_SLOTS = [
  '08:00 - 09:00',
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '12:00 - 13:00',
  '13:00 - 14:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
  '16:00 - 17:00',
  '17:00 - 18:00',
];
