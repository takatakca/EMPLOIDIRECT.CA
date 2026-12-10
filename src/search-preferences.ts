// Local browser-only saved searches. No account or external notifications.
export type SalaryUnit = '' | 'hour' | 'year';
export type SearchSort = 'recent' | 'relevance' | 'salary-desc' | 'salary-asc';
export type SearchCriteria = {
  q: string;
  location: string;
  category: string;
  type: string;
  mode: string;
  salaryUnit: SalaryUnit;
  minSalary: string;
  postedWithin: '' | '7' | '30';
  sort: SearchSort;
};
export type SavedSearch = { id: string; label: string; criteria: SearchCriteria };
const storageKey = 'ed-search-presets';
const validUnit = (v: string): SalaryUnit => v === 'hour' || v === 'year' ? v : '';
const validSort = (v: string | null, unit: SalaryUnit): SearchSort =>
  v === 'relevance' || (unit && (v === 'salary-desc' || v === 'salary-asc')) ? v : 'recent';
const validAge = (v: string): SearchCriteria['postedWithin'] => v === '7' || v === '30' ? v : '';
const textValue = (v: string | null, max = 80) => typeof v === 'string' ? v.slice(0, max).trim() : '';

export function parseSearchCriteria(search: string): SearchCriteria {
  const params = new URLSearchParams(search);
  const salaryUnit = validUnit(params.get('salaryUnit') || '');
  const rawSalary = params.get('minSalary') || '';
  const minSalary = salaryUnit && /^(0|[1-9][0-9]{0,7})(\.[0-9]{1,2})?$/.test(rawSalary) && Number(rawSalary) <= 10000000 && (salaryUnit === 'hour' || !rawSalary.includes('.')) ? rawSalary : '';
  const sort = validSort(params.get('sort'), salaryUnit);
  return {
    q: textValue(params.get('q')),
    location: textValue(params.get('location')),
    category: textValue(params.get('category'), 60),
    type: textValue(params.get('type'), 60),
    mode: textValue(params.get('mode'), 60),
    salaryUnit, minSalary,
    postedWithin: validAge(params.get('postedWithin') || ''),
    sort,
  };
}
export function serializeSearchCriteria(criteria: SearchCriteria) {
  const params = new URLSearchParams();
  for (const key of ['q', 'location', 'category', 'type', 'mode', 'salaryUnit', 'minSalary', 'postedWithin', 'sort'] as const) {
    const value = criteria[key];
    if (value && !(key === 'sort' && value === 'recent')) params.set(key, value);
  }
  return params;
}
export function readSavedSearches(): SavedSearch[] {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) || '[]') as unknown;
    if (!Array.isArray(raw)) return [];
    return raw.filter((item): item is SavedSearch => Boolean(
      item && typeof item === 'object' &&
      typeof item.id === 'string' && /^[a-zA-Z0-9-]{1,64}$/.test(item.id) &&
      typeof item.label === 'string' && item.label.length <= 90 &&
      item.criteria && typeof item.criteria === 'object'
    )).slice(0, 5).map(item => {
      const values = item.criteria as unknown as Record<string, unknown>;
      const params = new URLSearchParams();
      for (const key of ['q', 'location', 'category', 'type', 'mode', 'salaryUnit', 'minSalary', 'postedWithin', 'sort']) {
        if (typeof values[key] === 'string') params.set(key, (values[key] as string).slice(0, 100));
      }
      return { id: item.id, label: item.label, criteria: parseSearchCriteria(params.toString()) };
    });
  } catch {
    return [];
  }
}
export function writeSavedSearches(searches: SavedSearch[]) {
  try { localStorage.setItem(storageKey, JSON.stringify(searches.slice(0, 5))); } catch { /* private storage disabled */ }
}
