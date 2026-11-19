// Les huit lignes de la démonstration du film « À travers la donnée ».
export const source = [
  ['D-001', '17/06/26', ' a ', '18,5'],
  ['D-001', '2026-06-17', 'A', '18.50'],
  ['D-002', '17 juin 2026', 'b', '42.00'],
  ['D-003', '18/06/2026', ' a', ''],
  ['D-004', '18-06-26', ' C ', '31,2'],
  ['D-005', '2026-06-19', 'a', '24'],
  ['D-006', '20/06/26', 'c', '38.5'],
  ['D-007', '21 juin 2026', 'B ', '52,00']
];

function normalizeDate(date) {
  if (/^\d{4}-/.test(date)) return date;
  const [day, month, year] = date.replace(' juin ', '/06/').split(/[/-]/);
  return year.padStart(4, '20') + '-' + month.padStart(2, '0') + '-' + day.padStart(2, '0');
}

const observations = new Map();
for (const [id, date, category, value] of source) {
  if (observations.has(id)) continue;
  observations.set(id, {
    id,
    date: normalizeDate(date),
    category: category.trim().toUpperCase(),
    value: value === '' ? null : Number(value.replace(',', '.'))
  });
}

export const prepared = [...observations.values()];
export const duplicates = source.length - prepared.length;
export const missing = prepared.filter(row => row.value === null).length;

const byCategory = new Map();
for (const {category, value} of prepared) {
  if (!byCategory.has(category)) byCategory.set(category, 0);
  if (value !== null) byCategory.set(category, byCategory.get(category) + value);
}
export const groups = [...byCategory].sort(([a], [b]) => a.localeCompare(b));
export const total = groups.reduce((sum, [,value]) => sum + value, 0);
const formatter = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 2});
export const format = value => value === null ? '—' : formatter.format(value);
