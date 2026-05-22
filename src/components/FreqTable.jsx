import React from 'react';
import { sum, fmt } from '../utils/stats';

export default function FreqTable({ title, rows, showAcum = false }) {
  const total = sum(rows.map(r => r.frecuencia || r.fi || 0));
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 mb-4">
      <h3 className="text-lg font-bold text-slate-800 mb-3">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-100 text-slate-700">
              <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Categoría</th>
              <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Frecuencia (fi)</th>
              {showAcum && <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Frec. Acum. (Fi)</th>}
              {showAcum && <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Frec. Rel. (hi)</th>}
              {showAcum && <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Frec. Rel. Acum. (Hi)</th>}
              <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Porcentaje</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="px-3 py-2">{r.categoria || r.intervalo}</td>
                <td className="px-3 py-2">{fmt(r.frecuencia || r.fi)}</td>
                {showAcum && <td className="px-3 py-2">{fmt(r.Fi)}</td>}
                {showAcum && <td className="px-3 py-2">{r.hi}</td>}
                {showAcum && <td className="px-3 py-2">{r.Hi}</td>}
                <td className="px-3 py-2">{r.porcentaje || r.pct}</td>
              </tr>
            ))}
            <tr className="font-semibold bg-slate-50">
              <td className="px-3 py-2">Total</td>
              <td className="px-3 py-2">{fmt(total)}</td>
              {showAcum && <td className="px-3 py-2">-</td>}
              {showAcum && <td className="px-3 py-2">-</td>}
              {showAcum && <td className="px-3 py-2">-</td>}
              <td className="px-3 py-2">100%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
