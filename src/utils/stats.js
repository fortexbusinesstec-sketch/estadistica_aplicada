export const sum = arr => arr.reduce((a, b) => a + b, 0);
export const mean = arr => sum(arr) / arr.length;
export const median = arr => {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? (s[m - 1] + s[m]) / 2 : s[m];
};
export const mode = arr => {
  const freq = {};
  arr.forEach(v => { freq[v] = (freq[v] || 0) + 1; });
  let maxF = 0, modes = [];
  Object.entries(freq).forEach(([k, v]) => {
    if (v > maxF) { maxF = v; modes = [parseFloat(k)]; }
    else if (v === maxF && !modes.includes(parseFloat(k))) modes.push(parseFloat(k));
  });
  return modes;
};
export const variance = arr => {
  const m = mean(arr);
  return sum(arr.map(x => (x - m) ** 2)) / (arr.length - 1);
};
export const stdDev = arr => Math.sqrt(variance(arr));
export const min = arr => Math.min(...arr);
export const max = arr => Math.max(...arr);
export const range = arr => max(arr) - min(arr);
export const fmt = n => Number.isInteger(n) ? n.toLocaleString('es-PE') : n.toLocaleString('es-PE', { maximumFractionDigits: 2 });
