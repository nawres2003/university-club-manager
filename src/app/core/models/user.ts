export type UserRole =
  | 'admin'
  | 'president'
  | 'rh'
  | 'event_manager'
  | 'student';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
}