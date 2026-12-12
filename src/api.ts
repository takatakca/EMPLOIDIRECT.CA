import type { Account, Application, ApplicationStatus, EmployerWorkspace, FormJob, Job } from './types';

export class ApiError extends Error { constructor(message: string, public status: number) { super(message); } }
async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${url}`, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json', ...options.headers }, ...options });
  } catch { throw new ApiError('Connexion au serveur impossible. Veuillez réessayer.', 0); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(data.error || 'Une erreur est survenue.', response.status);
  return data as T;
}
const post = <T>(url: string, body: object = {}) => request<T>(url, { method: 'POST', body: JSON.stringify(body) });
export const api = {
  meta: () => request<{ previewReadOnly: boolean; masterAuthEnabled?: boolean }>('/meta'),
  jobs: (q: URLSearchParams) => request<{ jobs: Job[]; total: number; page: number; perPage: number }>(`/jobs?${q}`),
  job: (id: string) => request<{ job: Job }>(`/jobs/${encodeURIComponent(id)}`),
  me: () => request<{ user: Account | null; needsWorkspace?: boolean }>('/auth/me'),
  login: (email: string, password: string) => post<{ user: Account }>('/auth/login', { email, password }),
  register: (data: { name: string; company: string; email: string; password: string; privacyConsent: boolean }) => post<{ message: string }>('/auth/register', data),
  logout: () => post<{ ok: boolean }>('/auth/logout'),
  authWorkspaces: () => request<{ workspaces: EmployerWorkspace[]; selectedClientId: string | null }>('/auth/workspaces'),
  selectWorkspace: (clientId: string) => post<{ user: Account }>('/auth/workspace', { clientId }),
  employerJobs: () => request<{ jobs: Job[] }>('/employer/jobs'),
  employerApplications: () => request<{ applications: Application[] }>('/employer/applications'),
  updateApplicationStatus: (id: string, status: ApplicationStatus) => request<{ status: ApplicationStatus; statusUpdatedAt: string }>(`/employer/applications/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  applicationStatus: (id: string, token: string) => request<{ status: ApplicationStatus; statusUpdatedAt: string }>(`/applications/${encodeURIComponent(id)}/status`, { headers: { 'X-Application-Token': token } }),
  createJob: (job: FormJob) => post<{ job: Job }>('/employer/jobs', job),
  updateJob: (id: string, job: FormJob) => request<{ job: Job }>(`/employer/jobs/${id}`, { method: 'PUT', body: JSON.stringify(job) }),
  setPublished: (id: string, published: boolean) => post<{ job: Job }>(`/employer/jobs/${id}/${published ? 'publish' : 'unpublish'}`),
  apply: (id: string, form: object) => post<{ ok: boolean; withdrawal?: { id: string; token: string } }>(`/jobs/${id}/applications`, form),
  withdraw: (id: string, token: string) => post<{ ok: boolean }>('/applications/withdraw', { id, token }),
};
