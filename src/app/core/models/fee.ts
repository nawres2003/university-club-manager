export interface Fee {
  id?: string;
  memberId: string;
  clubId: string;
  amount: number;
  year: string;        // ex : "2026-2027"
  paid: boolean;
  paidDate?: string;   // YYYY-MM-DD
  createdAt?: number;
}