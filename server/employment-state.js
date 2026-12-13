import { validClientId, validOperator } from './employer-approval.js';

const required = ['users', 'sessions', 'jobs', 'applications'];
const collections = [...required, 'employerApprovals'];
export const RETENTION_MS = 180 * 86400000;

export function validateData(data) {
  if (!data || data.version !== 1 || !required.every(key => Array.isArray(data[key]))) {
    throw new Error('Unsupported or corrupted employment data');
  }
  return data;
}

// A newer schema must not be silently truncated or combined with an older one.
function checkImportShape(data) {
  validateData(data);
  if (Object.keys(data).some(key => key !== 'version' && !collections.includes(key)) ||
      (Object.hasOwn(data, 'employerApprovals') && !Array.isArray(data.employerApprovals))) {
    throw new Error('Unexpected import state');
  }
}

export function assertEmptyDestination(data) {
  checkImportShape(data);
  if (collections.some(key => data[key]?.length)) {
    throw new Error('Destination database is not empty; refusing to overwrite data');
  }
}

export function prepareImport(data, now = Date.now()) {
  checkImportShape(data);
  const approvals = data.employerApprovals ?? [];
  const approvedClients = new Set(data.users
    .filter(user => user?.approved === true && typeof user.clientId === 'string')
    .map(user => user.clientId.toLowerCase()));
  const seen = new Set();
  for (const record of approvals) {
    // Workspace approvals affect future logins. Never infer one from an individual account.
    const id = record?.clientId;
    if (typeof id !== 'string' || !validClientId(id) || id !== id.toLowerCase() ||
        !approvedClients.has(id) || seen.has(id) ||
        typeof record.approvedBy !== 'string' || !validOperator(record.approvedBy) ||
        typeof record.approvedAt !== 'string' || !Number.isFinite(Date.parse(record.approvedAt))) {
      throw new Error('Invalid or inconsistent workspace approval');
    }
    seen.add(id);
  }
  const applications = data.applications.filter(row =>
    typeof row?.createdAt === 'string' && Date.parse(row.createdAt) > now - RETENTION_MS);
  const state = { ...data, applications };
  const counts = Object.fromEntries(collections.map(key => [key, state[key]?.length ?? 0]));
  counts.discardedApplications = data.applications.length - applications.length;
  return { state, counts };
}
