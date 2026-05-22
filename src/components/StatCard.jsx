import React from 'react';

export default function StatCard({ label, value, badge, badgeColor }) {
  const colorMap = {
    blue: 'bg-blue-100 text-blue-800',
    green: 'bg-green-100 text-green-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    red: 'bg-red-100 text-red-800',
    slate: 'bg-slate-100 text-slate-800',
  };
  return (
    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 text-center shadow-sm">
      <div className="text-2xl font-bold text-blue-900">{value}</div>
      <div className="text-xs text-slate-500 uppercase tracking-wider mt-1">{label}</div>
      {badge && <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-xs font-medium ${colorMap[badgeColor] || colorMap.slate}`}>{badge}</span>}
    </div>
  );
}
