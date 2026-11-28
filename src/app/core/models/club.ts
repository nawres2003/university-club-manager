export interface Club {
  id?: string;
  name: string;
  description: string;
  departmentId: string;
  presidentName?: string;
  email?: string;
  logoUrl?: string;
  createdAt?: number;
}