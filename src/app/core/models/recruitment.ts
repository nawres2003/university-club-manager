export interface Campaign {
  id?: string;
  clubId: string;
  title: string;
  description: string;
  deadline: string; // YYYY-MM-DD
  open: boolean;
  createdAt?: number;
}

export type ApplicationStatus = 'pending' | 'interview' | 'accepted' | 'rejected';

export interface Application {
  id?: string;
  campaignId: string;
  candidateName: string;
  candidateEmail: string;
  motivation: string;
  status: ApplicationStatus;
  interviewDate?: string; // YYYY-MM-DDTHH:mm
  createdAt?: number;
}