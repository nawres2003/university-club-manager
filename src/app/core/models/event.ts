export interface ClubEvent {
  id?: string;
  clubId: string;
  title: string;
  description: string;
  date: string;       // format YYYY-MM-DDTHH:mm
  address: string;
  lat?: number;
  lon?: number;
  capacity?: number;
  createdAt?: number;
}