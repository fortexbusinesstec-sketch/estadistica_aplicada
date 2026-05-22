import React from 'react';
import { mean, median, mode, variance, stdDev, min, max, range, fmt } from '../utils/stats';

export default function StatsTable({ config }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-100 text-slate-700">
            <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Variable</th>
            <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">n</th>
            <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Media</th>
            <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Mediana</th>
            <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Moda</th>
            <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Varianza (muestral)</th>
            <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Desv. Estándar</th>
            <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Mínimo</th>
            <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Máximo</th>
            <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Rango</th>
          </tr>
        </thead>
        <tbody>
          {config.map((c, i) => {
            const d = c.data;
            if (d.length === 0) return <tr key={i}><td colSpan={10} className="px-3 py-2">Sin datos</td></tr>;
            return (
              <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="px-3 py-2 font-medium text-slate-700">{c.label}</td>
                <td className="px-3 py-2">{d.length}</td>
                <td className="px-3 py-2">{fmt(mean(d))}{c.unit}</td>
                <td className="px-3 py-2">{fmt(median(d))}{c.unit}</td>
                <td className="px-3 py-2">{mode(d).map(m => fmt(m)).join(', ')}{c.unit}</td>
                <td className="px-3 py-2">{fmt(variance(d))}</td>
                <td className="px-3 py-2">{fmt(stdDev(d))}{c.unit}</td>
                <td className="px-3 py-2">{fmt(min(d))}{c.unit}</td>
                <td className="px-3 py-2">{fmt(max(d))}{c.unit}</td>
                <td className="px-3 py-2">{fmt(range(d))}{c.unit}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
