export interface Club {
  id?: string;
  name: string;
  description: string;
  departmentIds: string[];   
  presidentName?: string;
  email?: string;
  logoUrl?: string;
  createdAt?: number;
}