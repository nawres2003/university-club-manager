export type MemberRole = 'president' | 'rh' | 'event_manager' | 'member';

export interface Member {
  id?: string;
  clubIds: string[];      // clubs auxquels le membre appartient
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: MemberRole;       // poste de bureau unique (ou 'member')
  roleClubId?: string;    // club où il occupe ce poste ('' si simple membre)
  photoUrl?: string;
  createdAt?: number;
}