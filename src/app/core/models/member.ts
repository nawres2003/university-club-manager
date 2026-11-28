export type MemberRole = 'president' | 'rh' | 'event_manager' | 'member';

export interface Member {
  id?: string;
  clubId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: MemberRole;
  photoUrl?: string;
  createdAt?: number;
}