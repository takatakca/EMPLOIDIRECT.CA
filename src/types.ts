export type Job = {
  id: string;
  employerId?: string;
  title: string;
  company: string;
  location: string;
  category: string;
  type: string;
  mode: string;
  description: string;
  tags: string[];
  salaryMin: number | null;
  salaryMax: number | null;
  salaryUnit?: 'hour' | 'year' | null;
  validThrough?: string | null;
  expired?: boolean;
  status: 'draft' | 'published';
  reviewStatus?: 'pending' | 'approved' | 'rejected';
  reviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};
export type Account = { id: string; name: string; email: string; company: string; approved: boolean };
export type ApplicationStatus = 'received' | 'reviewing' | 'interview' | 'declined';
export type Application = { id: string; jobId: string; name: string; email: string; message: string; resumeUrl: string; createdAt: string; status?: ApplicationStatus; statusUpdatedAt?: string; statusHistory?: { status: ApplicationStatus; updatedAt: string; employerId: string }[] };
export type FormJob = Pick<Job, 'title' | 'location' | 'category' | 'type' | 'mode' | 'description' | 'salaryMin' | 'salaryMax' | 'salaryUnit' | 'validThrough' | 'tags'>;

export type EmployerWorkspace = { clientId: string; clientName: string; role: 'owner' | 'admin' | 'manager' | 'editor' | 'staff' | 'viewer' };
