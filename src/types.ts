export type Role = 'admin' | 'organizer' | 'student' | 'volunteer';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface Event {
  id: number;
  title: string;
  description: string;
  venue: string;
  date: string;
  max_seats: number;
  available_seats: number;
  organizer_id: number;
  category: string;
  image_url: string;
}

export interface Registration {
  id: number;
  user_id: number;
  event_id: number;
  qr_token: string;
  attended: boolean;
  registered_at: string;
  title?: string;
  date?: string;
  venue?: string;
}
