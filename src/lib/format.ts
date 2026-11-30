/** Amounts are stored in juta (millions of rupiah). The UI is English, so billions read "B" and millions "M", with English separators. */
export const rp = (juta: number, digits = 1) => juta === 0 ? "Rp 0" :
  Math.abs(juta) >= 1000 ? `Rp ${(juta / 1000).toFixed(digits)} B` : `Rp ${Math.round(juta).toLocaleString('en-US')} M`;
export const rpFull = (juta: number) => `Rp ${(juta * 1_000_000).toLocaleString('en-US')}`;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const monthName = (i: number) => MONTHS[i];
export const date = (iso?: string, withYear = false) => {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${+d} ${MONTHS[+m - 1]}${withYear ? ` ${y}` : ''}`;
};
export const addDays = (iso: string, n: number) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
