export interface Branch {
  id: number;
  code: string;
  name: string;
  course: string;
  secretary: string;
  secretaryId?: string | number | null;
  viceSecretary?: string;
  viceSecretaryId?: string | number | null;
  president?: string;
  presidentId?: string | number | null;
  description?: string;
  establishedDate?: string;
  members: number;
  memberCount?: number;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}
