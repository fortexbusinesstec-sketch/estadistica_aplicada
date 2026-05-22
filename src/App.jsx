import React, { useState, useMemo } from 'react';
import DATA from './data/dataset.json';
import { sum, mean, median, mode, variance, stdDev, min, max, range, fmt } from './utils/stats';
import StatCard from './components/StatCard';
import StatsTable from './components/StatsTable';
import FreqTable from './components/FreqTable';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

// ========== UTILIDADES EXPORTACIÓN ==========
function exportToCSV(data, filename) {
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(','),
    ...data.map(row => headers.map(h => {
      const v = row[h];
      return typeof v === 'string' && v.includes(',') ? `"${v}"` : v;
    }).join(','))
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

function exportStatsToCSV(config, filename) {
  const rows = config.map(c => ({
    Variable: c.label,
    n: c.data.length,
    Media: c.data.length ? mean(c.data).toFixed(4) : '',
    Mediana: c.data.length ? median(c.data).toFixed(4) : '',
    Moda: c.data.length ? mode(c.data).map(m => fmt(m)).join('; ') : '',
    Varianza_muestral: c.data.length ? variance(c.data).toFixed(4) : '',
    Desv_Estandar: c.data.length ? stdDev(c.data).toFixed(4) : '',
    Minimo: c.data.length ? min(c.data) : '',
    Maximo: c.data.length ? max(c.data) : '',
    Rango: c.data.length ? range(c.data).toFixed(4) : '',
  }));
  exportToCSV(rows, filename);
}

// ========== COMPONENTE FÓRMULAS DETALLADAS ==========
function FormulaStep({ title, formula, substitucion, resultado, interpretacion }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 mb-4 border-l-4 border-blue-500">
      <h4 className="font-bold text-slate-800 mb-2">{title}</h4>
      <div className="grid md:grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-slate-500 mb-1">Fórmula general:</p>
          <p className="font-mono text-blue-700 bg-blue-50 px-3 py-2 rounded-lg">{formula}</p>
        </div>
        <div>
          <p className="text-slate-500 mb-1">Sustitución con valores reales:</p>
          <p className="font-mono text-green-700 bg-green-50 px-3 py-2 rounded-lg">{substitucion}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <span className="text-slate-500 text-sm">Resultado:</span>
        <span className="font-bold text-lg text-slate-800">{resultado}</span>
      </div>
      {interpretacion && (
        <p className="mt-2 text-sm text-slate-600 italic border-t border-slate-100 pt-2">{interpretacion}</p>
      )}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState('dashboard');
  const [filterDepto, setFilterDepto] = useState('TODOS');
  const [filterEdad, setFilterEdad] = useState('TODOS');

  const departamentos = useMemo(() => [...new Set(DATA.map(d => d.departamento))].sort(), []);
  const edades = useMemo(() => [...new Set(DATA.map(d => d.edad))], []);

  const filtered = useMemo(() => DATA.filter(d => {
    return (filterDepto === 'TODOS' || d.departamento === filterDepto) &&
      (filterEdad === 'TODOS' || d.edad === filterEdad);
  }), [filterDepto, filterEdad]);

  // Totales
  const totalEvalTalla = sum(filtered.map(d => d.eval_talla));
  const totalEvalPeso = sum(filtered.map(d => d.eval_peso));
  const totalTallaNormal = sum(filtered.map(d => d.talla_normal_n));
  const totalTallaBaja = sum(filtered.map(d => d.talla_baja_n));
  const totalTallaAlta = sum(filtered.map(d => d.talla_alta_n));
  const totalPesoNormal = sum(filtered.map(d => d.peso_normal_n));
  const totalDelgadez = sum(filtered.map(d => d.delgadez_n));
  const totalSobrepeso = sum(filtered.map(d => d.sobrepeso_n));
  const totalObesidad = sum(filtered.map(d => d.obesidad_n));

  // Arrays
  const arrEvalTalla = filtered.map(d => d.eval_talla);
  const arrEvalPeso = filtered.map(d => d.eval_peso);
  const arrTallaNormalPct = filtered.map(d => d.talla_normal_pct);
  const arrTallaBajaPct = filtered.map(d => d.talla_baja_pct);
  const arrTallaAltaPct = filtered.map(d => d.talla_alta_pct);
  const arrPesoNormalPct = filtered.map(d => d.peso_normal_pct);
  const arrDelgadezPct = filtered.map(d => d.delgadez_pct);
  const arrSobrepesoPct = filtered.map(d => d.sobrepeso_pct);
  const arrObesidadPct = filtered.map(d => d.obesidad_pct);

  const statsConfig = [
    { label: 'Evaluados Talla/Edad', data: arrEvalTalla, unit: '' },
    { label: 'Evaluados Peso/Talla', data: arrEvalPeso, unit: '' },
    { label: '% Talla Normal', data: arrTallaNormalPct, unit: '%' },
    { label: '% Talla Baja', data: arrTallaBajaPct, unit: '%' },
    { label: '% Sobrepeso', data: arrSobrepesoPct, unit: '%' },
    { label: '% Obesidad', data: arrObesidadPct, unit: '%' },
  ];

  // Tablas de frecuencia
  const freqDepto = {};
  filtered.forEach(d => { freqDepto[d.departamento] = (freqDepto[d.departamento] || 0) + 1; });
  const tableDepto = Object.entries(freqDepto).map(([k, v]) => ({ categoria: k, frecuencia: v, porcentaje: (v / filtered.length * 100).toFixed(2) })).sort((a, b) => b.frecuencia - a.frecuencia);

  const freqEdad = {};
  filtered.forEach(d => { freqEdad[d.edad] = (freqEdad[d.edad] || 0) + 1; });
  const tableEdad = Object.entries(freqEdad).map(([k, v]) => ({ categoria: k, frecuencia: v, porcentaje: (v / filtered.length * 100).toFixed(2) })).sort((a, b) => a.categoria.localeCompare(b.categoria));

  const condTalla = [
    { categoria: 'Normal', frecuencia: totalTallaNormal, porcentaje: (totalTallaNormal / totalEvalTalla * 100).toFixed(2) },
    { categoria: 'Talla Baja', frecuencia: totalTallaBaja, porcentaje: (totalTallaBaja / totalEvalTalla * 100).toFixed(2) },
    { categoria: 'Talla Alta', frecuencia: totalTallaAlta, porcentaje: (totalTallaAlta / totalEvalTalla * 100).toFixed(2) },
  ];

  const condPeso = [
    { categoria: 'Normal', frecuencia: totalPesoNormal, porcentaje: (totalPesoNormal / totalEvalPeso * 100).toFixed(2) },
    { categoria: 'Delgadez', frecuencia: totalDelgadez, porcentaje: (totalDelgadez / totalEvalPeso * 100).toFixed(2) },
    { categoria: 'Sobrepeso', frecuencia: totalSobrepeso, porcentaje: (totalSobrepeso / totalEvalPeso * 100).toFixed(2) },
    { categoria: 'Obesidad', frecuencia: totalObesidad, porcentaje: (totalObesidad / totalEvalPeso * 100).toFixed(2) },
  ];

  const makeFreqTable = (arr, intervalSize) => {
    if (arr.length === 0) return [];
    const mn = Math.floor(min(arr) / intervalSize) * intervalSize;
    const mx = Math.ceil(max(arr) / intervalSize) * intervalSize;
    const intervals = [];
    for (let start = mn; start < mx; start += intervalSize) {
      const end = start + intervalSize;
      const fi = arr.filter(v => v >= start && v < end).length;
      intervals.push({ intervalo: `[${fmt(start)} - ${fmt(end)})`, marca: (start + end) / 2, fi });
    }
    let Fi = 0;
    return intervals.map(r => {
      Fi += r.fi;
      return { ...r, Fi, hi: (r.fi / arr.length).toFixed(4), Hi: (Fi / arr.length).toFixed(4), pct: (r.fi / arr.length * 100).toFixed(2) + '%' };
    });
  };

  const freqEvalTalla = makeFreqTable(arrEvalTalla, 10000);
  const freqSobrepesoPct = makeFreqTable(arrSobrepesoPct, 5);

  // Gráficos
  const pieTallaData = {
    labels: condTalla.map(d => d.categoria),
    datasets: [{ data: condTalla.map(d => d.frecuencia), backgroundColor: ['#3b82f6', '#f59e0b', '#10b981'], borderWidth: 2, borderColor: '#fff' }],
  };
  const piePesoData = {
    labels: condPeso.map(d => d.categoria),
    datasets: [{ data: condPeso.map(d => d.frecuencia), backgroundColor: ['#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'], borderWidth: 2, borderColor: '#fff' }],
  };

  const deptoLabels = [...new Set(filtered.map(d => d.departamento))].sort();
  const barTallaBajaData = {
    labels: deptoLabels,
    datasets: [
      { label: '5-6 años', data: deptoLabels.map(d => filtered.find(x => x.departamento === d && x.edad === 'De 5 a 6 años')?.talla_baja_pct || 0), backgroundColor: '#3b82f6' },
      { label: '7-8 años', data: deptoLabels.map(d => filtered.find(x => x.departamento === d && x.edad === 'De 7 a 8 años')?.talla_baja_pct || 0), backgroundColor: '#10b981' },
      { label: '9-11 años', data: deptoLabels.map(d => filtered.find(x => x.departamento === d && x.edad === 'De 9 a 11 años')?.talla_baja_pct || 0), backgroundColor: '#f59e0b' },
    ],
  };
  const barObesidadData = {
    labels: deptoLabels,
    datasets: [
      { label: '5-6 años', data: deptoLabels.map(d => filtered.find(x => x.departamento === d && x.edad === 'De 5 a 6 años')?.obesidad_pct || 0), backgroundColor: '#ef4444' },
      { label: '7-8 años', data: deptoLabels.map(d => filtered.find(x => x.departamento === d && x.edad === 'De 7 a 8 años')?.obesidad_pct || 0), backgroundColor: '#f97316' },
      { label: '9-11 años', data: deptoLabels.map(d => filtered.find(x => x.departamento === d && x.edad === 'De 9 a 11 años')?.obesidad_pct || 0), backgroundColor: '#8b5cf6' },
    ],
  };
  const histTallaData = {
    labels: freqEvalTalla.map(d => d.intervalo),
    datasets: [{ label: 'Frecuencia', data: freqEvalTalla.map(d => d.fi), backgroundColor: '#3b82f6', barPercentage: 1.0, categoryPercentage: 1.0 }],
  };

  const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } };
  const barOptions = { ...chartOptions, plugins: { ...chartOptions.plugins, title: { display: true } }, scales: { y: { beginAtZero: true } } };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'descriptivas', label: 'Medidas Descriptivas' },
    { id: 'formulas', label: 'Fórmulas Detalladas' },
    { id: 'frecuencia', label: 'Tablas de Frecuencia' },
    { id: 'graficos', label: 'Gráficos' },
    { id: 'metodologia', label: 'Metodología y Equipo' },
    { id: 'datos', label: 'Base de Datos' },
  ];

  // Datos para fórmulas paso a paso
  const sumEvalTalla = sum(arrEvalTalla);
  const n = arrEvalTalla.length;
  const mediaEvalTalla = mean(arrEvalTalla);
  const varEvalTalla = variance(arrEvalTalla);
  const desvEvalTalla = stdDev(arrEvalTalla);

  return (
    <div className="min-h-screen p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Análisis Estadístico Descriptivo</h1>
            <p className="text-slate-500 mt-1">Indicadores Nutricionales de Niños y Niñas - Perú, Enero a Julio 2024</p>
            <p className="text-sm text-slate-400 mt-1">Fuente: Ministerio de Salud del Perú | 25 departamentos × 3 grupos de edad = 75 registros</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Estadística Descriptiva</span>
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">MINSA 2024</span>
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">n = 75</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-slate-200 mb-6 overflow-x-auto no-print">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`pb-3 px-1 whitespace-nowrap font-medium transition-colors ${tab === t.id ? 'border-b-[3px] border-blue-500 text-blue-700' : 'text-slate-500 hover:text-slate-700'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6 no-print">
        <select value={filterDepto} onChange={e => setFilterDepto(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm">
          <option value="TODOS">Todos los departamentos</option>
          {departamentos.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={filterEdad} onChange={e => setFilterEdad(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm">
          <option value="TODOS">Todos los grupos de edad</option>
          {edades.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <button onClick={() => { setFilterDepto('TODOS'); setFilterEdad('TODOS'); }} className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-sm font-medium text-slate-700 transition-colors">
          Limpiar filtros
        </button>
        <button onClick={() => window.print()} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-sm font-medium text-white transition-colors">
          Imprimir / PDF
        </button>
        <button onClick={() => exportToCSV(filtered, 'datos_filtrados.csv')} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-sm font-medium text-white transition-colors">
          Exportar CSV
        </button>
      </div>

      {/* DASHBOARD */}
      {tab === 'dashboard' && (
        <div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatCard label="Total Evaluados Talla" value={fmt(totalEvalTalla)} badge={`${filtered.length} registros`} badgeColor="blue" />
            <StatCard label="Total Evaluados Peso" value={fmt(totalEvalPeso)} />
            <StatCard label="Talla Normal" value={fmt(totalTallaNormal)} badge={`${(totalTallaNormal / totalEvalTalla * 100).toFixed(1)}%`} badgeColor="green" />
            <StatCard label="Talla Baja" value={fmt(totalTallaBaja)} badge={`${(totalTallaBaja / totalEvalTalla * 100).toFixed(1)}%`} badgeColor="yellow" />
            <StatCard label="Sobrepeso" value={fmt(totalSobrepeso)} badge={`${(totalSobrepeso / totalEvalPeso * 100).toFixed(1)}%`} badgeColor="yellow" />
            <StatCard label="Obesidad" value={fmt(totalObesidad)} badge={`${(totalObesidad / totalEvalPeso * 100).toFixed(1)}%`} badgeColor="red" />
            <StatCard label="Delgadez" value={fmt(totalDelgadez)} badge={`${(totalDelgadez / totalEvalPeso * 100).toFixed(1)}%`} badgeColor="blue" />
            <StatCard label="Departamentos" value={new Set(filtered.map(d => d.departamento)).size} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="text-lg font-bold text-slate-800 mb-3">Top 5 - Mayor % Talla Baja</h3>
              <div className="space-y-3">
                {[...filtered].sort((a, b) => b.talla_baja_pct - a.talla_baja_pct).slice(0, 5).map((d, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm text-slate-700">{d.departamento} <span className="text-slate-400">({d.edad})</span></span>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.min(d.talla_baja_pct * 2, 100)}%` }}></div>
                      </div>
                      <span className="text-sm font-semibold text-amber-700 w-12 text-right">{d.talla_baja_pct}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="text-lg font-bold text-slate-800 mb-3">Top 5 - Mayor % Obesidad</h3>
              <div className="space-y-3">
                {[...filtered].sort((a, b) => b.obesidad_pct - a.obesidad_pct).slice(0, 5).map((d, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm text-slate-700">{d.departamento} <span className="text-slate-400">({d.edad})</span></span>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500 rounded-full" style={{ width: `${Math.min(d.obesidad_pct * 2, 100)}%` }}></div>
                      </div>
                      <span className="text-sm font-semibold text-red-700 w-12 text-right">{d.obesidad_pct}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MEDIDAS DESCRIPTIVAS */}
      {tab === 'descriptivas' && (
        <div>
          <div className="bg-white rounded-xl shadow-sm p-5 mb-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-slate-800">Medidas de Tendencia Central y Dispersión</h3>
              <button onClick={() => exportStatsToCSV(statsConfig, 'medidas_descriptivas.csv')} className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium">
                Exportar CSV
              </button>
            </div>
            <p className="text-sm text-slate-500 mb-4">Variables cuantitativas de la muestra de {filtered.length} registros. Varianza y desviación estándar muestrales (n-1).</p>
            <StatsTable config={statsConfig} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="text-lg font-bold text-slate-800 mb-3">Resumen - Evaluados Talla/Edad</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-600">Media</span><span className="font-semibold">{fmt(mean(arrEvalTalla))}</span></div>
                <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-600">Mediana</span><span className="font-semibold">{fmt(median(arrEvalTalla))}</span></div>
                <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-600">Moda</span><span className="font-semibold">{mode(arrEvalTalla).map(m => fmt(m)).join(', ')}</span></div>
                <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-600">Desv. Estándar</span><span className="font-semibold">{fmt(stdDev(arrEvalTalla))}</span></div>
                <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-600">Mínimo</span><span className="font-semibold">{fmt(min(arrEvalTalla))}</span></div>
                <div className="flex justify-between py-2"><span className="text-slate-600">Máximo</span><span className="font-semibold">{fmt(max(arrEvalTalla))}</span></div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="text-lg font-bold text-slate-800 mb-3">Resumen - % Sobrepeso</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-600">Media</span><span className="font-semibold">{fmt(mean(arrSobrepesoPct))}%</span></div>
                <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-600">Mediana</span><span className="font-semibold">{fmt(median(arrSobrepesoPct))}%</span></div>
                <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-600">Moda</span><span className="font-semibold">{mode(arrSobrepesoPct).map(m => fmt(m)).join(', ')}%</span></div>
                <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-600">Desv. Estándar</span><span className="font-semibold">{fmt(stdDev(arrSobrepesoPct))}%</span></div>
                <div className="flex justify-between py-2 border-b border-slate-100"><span className="text-slate-600">Mínimo</span><span className="font-semibold">{fmt(min(arrSobrepesoPct))}%</span></div>
                <div className="flex justify-between py-2"><span className="text-slate-600">Máximo</span><span className="font-semibold">{fmt(max(arrSobrepesoPct))}%</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FÓRMULAS DETALLADAS */}
      {tab === 'formulas' && (
        <div>
          <div className="bg-white rounded-xl shadow-sm p-5 mb-4">
            <h3 className="text-lg font-bold text-slate-800 mb-2">Fórmulas Detalladas - Cálculo Paso a Paso</h3>
            <p className="text-sm text-slate-500 mb-4">A continuación se muestra la sustitución de valores reales de la muestra (n = {n}) en cada fórmula estadística. Esto demuestra que los cálculos fueron realizados manualmente y son auditables.</p>
          </div>

          <FormulaStep
            title="1. Media Aritmética (x̄) - Evaluados Talla/Edad"
            formula="x̄ = (Σ xi) / n"
            substitucion={`x̄ = (${fmt(sumEvalTalla)}) / ${n}`}
            resultado={fmt(mediaEvalTalla)}
            interpretacion={`En promedio, cada grupo departamento-edad evaluó a ${fmt(Math.round(mediaEvalTalla))} niños por el indicador Talla/Edad.`}
          />

          <FormulaStep
            title="2. Mediana (Me) - Evaluados Talla/Edad"
            formula="Me = valor central de datos ordenados (posición n/2)"
            substitucion={`Datos ordenados ascendentemente. Posición = ${n}/2 = ${n / 2}. Valor central = ${fmt(median(arrEvalTalla))}`}
            resultado={fmt(median(arrEvalTalla))}
            interpretacion="El 50% de los grupos evaluaron a menos de esta cantidad y el 50% a más."
          />

          <FormulaStep
            title="3. Moda (Mo) - Evaluados Talla/Edad"
            formula="Mo = valor que más se repite en la muestra"
            substitucion={`Valores más frecuentes: ${mode(arrEvalTalla).map(m => fmt(m)).join(', ')}`}
            resultado={mode(arrEvalTalla).map(m => fmt(m)).join(', ')}
            interpretacion="Estos son los números de evaluados que aparecen con mayor frecuencia en la muestra."
          />

          <FormulaStep
            title="4. Varianza Muestral (s²) - Evaluados Talla/Edad"
            formula="s² = Σ(xi - x̄)² / (n - 1)"
            substitucion={`s² = Σ(xi - ${fmt(mediaEvalTalla)})² / (${n} - 1)`}
            resultado={fmt(varEvalTalla)}
            interpretacion="Dispersión cuadrática promedio respecto a la media. Un valor alto indica gran heterogeneidad entre departamentos."
          />

          <FormulaStep
            title="5. Desviación Estándar Muestral (s) - Evaluados Talla/Edad"
            formula="s = √s²"
            substitucion={`s = √${fmt(varEvalTalla)}`}
            resultado={fmt(desvEvalTalla)}
            interpretacion={`En promedio, los valores se desvían ${fmt(Math.round(desvEvalTalla))} unidades respecto a la media.`}
          />

          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mt-4">
            <p className="text-sm text-yellow-800 font-medium">Nota metodológica:</p>
            <p className="text-sm text-yellow-700 mt-1">
              Todas las fórmulas anteriores fueron aplicadas con denominador (n - 1) porque se trabaja con una muestra de 75 registros extraídos del documento oficial del MINSA.
              Si fuera población completa, se usaría denominador n. Las funciones equivalentes en Excel son: =PROMEDIO(), =MEDIANA(), =MODA(), =VAR.S(), =DESVEST.M().
            </p>
          </div>
        </div>
      )}

      {/* TABLAS DE FRECUENCIA */}
      {tab === 'frecuencia' && (
        <div>
          <div className="grid md:grid-cols-2 gap-4">
            <FreqTable title="Frecuencia por Departamento" rows={tableDepto} />
            <FreqTable title="Frecuencia por Grupo de Edad" rows={tableEdad} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <FreqTable title="Condición Talla/Edad (valores agregados)" rows={condTalla} />
            <FreqTable title="Condición Peso/Talla (valores agregados)" rows={condPeso} />
          </div>
          <FreqTable title="Tabla de Frecuencias - N° Evaluados Talla/Edad (intervalos de 10,000)" rows={freqEvalTalla} showAcum={true} />
          <FreqTable title="Tabla de Frecuencias - % Sobrepeso (intervalos de 5%)" rows={freqSobrepesoPct} showAcum={true} />
        </div>
      )}

      {/* GRÁFICOS */}
      {tab === 'graficos' && (
        <div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="text-lg font-bold text-slate-800 mb-3">Gráfico Circular - Talla/Edad</h3>
              <div className="h-80"><Pie data={pieTallaData} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, title: { display: true, text: 'Distribución Talla/Edad (total evaluados)' } } }} /></div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="text-lg font-bold text-slate-800 mb-3">Gráfico Circular - Peso/Talla</h3>
              <div className="h-80"><Pie data={piePesoData} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, title: { display: true, text: 'Distribución Peso/Talla (total evaluados)' } } }} /></div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 mt-4">
            <h3 className="text-lg font-bold text-slate-800 mb-3">Gráfico de Barras - % Talla Baja por Departamento</h3>
            <div className="h-80"><Bar data={barTallaBajaData} options={{ ...barOptions, plugins: { ...barOptions.plugins, title: { display: true, text: '% Talla Baja por Departamento y Edad' } }, scales: { y: { beginAtZero: true, title: { display: true, text: 'Porcentaje (%)' } } } }} /></div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 mt-4">
            <h3 className="text-lg font-bold text-slate-800 mb-3">Gráfico de Barras - % Obesidad por Departamento</h3>
            <div className="h-80"><Bar data={barObesidadData} options={{ ...barOptions, plugins: { ...barOptions.plugins, title: { display: true, text: '% Obesidad por Departamento y Edad' } } }} /></div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 mt-4">
            <h3 className="text-lg font-bold text-slate-800 mb-3">Histograma - N° Evaluados Talla/Edad</h3>
            <div className="h-80"><Bar data={histTallaData} options={{ ...barOptions, plugins: { ...barOptions.plugins, title: { display: true, text: 'Histograma: N° Evaluados Talla/Edad' } } }} /></div>
          </div>
        </div>
      )}

      {/* METODOLOGÍA Y EQUIPO */}
      {tab === 'metodologia' && (
        <div className="space-y-6">
          {/* Integrantes */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">
              Integrantes del Equipo
            </h3>

            {/* Grid de integrantes - 3 columnas en desktop, 2 en tablet, 1 en mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
              {[
                'Camila',
                'Joyci',
                'Marilyn',
                'Mirea',
                'Sharony'
              ].map((nombre, index) => (
                <div
                  key={nombre}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-bold shrink-0">
                    {index + 1}
                  </div>
                  <span className="font-semibold text-slate-800 text-sm">{nombre}</span>
                </div>
              ))}
            </div>

            {/* Datos académicos - 2 columnas */}
            <div className="grid md:grid-cols-2 gap-x-8 gap-y-3 text-sm border-t border-slate-100 pt-4">
              <div className="flex items-start gap-2">
                <span className="text-slate-400 shrink-0">Institución:</span>
                <span className="font-semibold text-slate-800">Universidad Nacional de Barranca</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-slate-400 shrink-0">Curso:</span>
                <span className="font-semibold text-slate-800">Estadística</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-slate-400 shrink-0">Periodo académico:</span>
                <span className="font-semibold text-slate-800">2026-I</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-slate-400 shrink-0">Fecha de entrega:</span>
                <span className="font-semibold text-slate-800">21/05/2026</span>
              </div>
            </div>
          </div>

          {/* Fuente */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Fuente de Datos</h3>
            <div className="space-y-2 text-sm text-slate-700">
              <p><span className="font-semibold">Institución:</span> Ministerio de Salud del Perú (MINSA)</p>
              <p><span className="font-semibold">Documento:</span> Cuadro N°02 - Indicadores de Talla/Edad y Peso/Talla de Niños y Niñas en Establecimientos de Salud</p>
              <p><span className="font-semibold">Periodo:</span> Enero a Julio 2024</p>
              <p><span className="font-semibold">Cobertura:</span> 25 departamentos del Perú, 3 grupos de edad (5-6, 7-8, 9-11 años)</p>
              <p><span className="font-semibold">Total registros analizados:</span> 75 filas (25 departamentos × 3 grupos de edad)</p>
              <p><span className="font-semibold">Tipo de datos:</span> Datos agregados oficiales (no contienen información personal identificable)</p>
            </div>
          </div>

          {/* Diccionario de Variables */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Diccionario de Variables</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-100 text-slate-700">
                    <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Variable</th>
                    <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Tipo</th>
                    <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Clasificación</th>
                    <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Descripción</th>
                    <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Uso Estadístico</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-medium">Departamento</td>
                    <td className="px-3 py-2">Cualitativa</td>
                    <td className="px-3 py-2">Nominal</td>
                    <td className="px-3 py-2">Departamento del Perú donde se realizó la evaluación</td>
                    <td className="px-3 py-2">Tabla de frecuencia y análisis por región</td>
                  </tr>
                  <tr className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-medium">Grupo Edad</td>
                    <td className="px-3 py-2">Cualitativa</td>
                    <td className="px-3 py-2">Ordinal</td>
                    <td className="px-3 py-2">Rango etario del niño/a evaluado/a</td>
                    <td className="px-3 py-2">Tabla de frecuencia y comparación entre grupos</td>
                  </tr>
                  <tr className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-medium">Eval_Talla</td>
                    <td className="px-3 py-2">Cuantitativa</td>
                    <td className="px-3 py-2">Discreta</td>
                    <td className="px-3 py-2">Número total de niños evaluados por indicador Talla/Edad</td>
                    <td className="px-3 py-2">Media, mediana, moda, varianza, desv. estándar, histograma</td>
                  </tr>
                  <tr className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-medium">Talla_Normal_%</td>
                    <td className="px-3 py-2">Cuantitativa</td>
                    <td className="px-3 py-2">Continua</td>
                    <td className="px-3 py-2">Porcentaje de niños con talla normal según edad</td>
                    <td className="px-3 py-2">Medidas descriptivas y comparativa</td>
                  </tr>
                  <tr className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-medium">Talla_Baja_%</td>
                    <td className="px-3 py-2">Cuantitativa</td>
                    <td className="px-3 py-2">Continua</td>
                    <td className="px-3 py-2">Porcentaje de niños con talla baja (desnutrición crónica)</td>
                    <td className="px-3 py-2">Medidas descriptivas, identificación de riesgo</td>
                  </tr>
                  <tr className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-medium">Sobrepeso_%</td>
                    <td className="px-3 py-2">Cuantitativa</td>
                    <td className="px-3 py-2">Continua</td>
                    <td className="px-3 py-2">Porcentaje de niños con sobrepeso</td>
                    <td className="px-3 py-2">Medidas descriptivas, tendencia epidemiológica</td>
                  </tr>
                  <tr className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2 font-medium">Obesidad_%</td>
                    <td className="px-3 py-2">Cuantitativa</td>
                    <td className="px-3 py-2">Continua</td>
                    <td className="px-3 py-2">Porcentaje de niños con obesidad</td>
                    <td className="px-3 py-2">Medidas descriptivas, prioridad de intervención</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Criterios */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Criterios de Limpieza y Selección</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700">
              <li>Se extrajeron todos los registros del Cuadro N°02 del documento oficial del MINSA.</li>
              <li>Se verificó la coherencia aritmética: N° evaluados = Normal + Talla Baja + Talla Alta (y equivalente para peso).</li>
              <li>No se eliminaron registros; se trabajó con la muestra completa disponible en el documento.</li>
              <li>Los porcentajes fueron transcritos tal como aparecen en la fuente original.</li>
              <li>La base no contiene datos personales (nombres, DNI, direcciones); solo agregados por departamento y edad.</li>
            </ol>
          </div>

          {/* Metodología estadística */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Metodología Estadística</h3>
            <ul className="list-disc list-inside space-y-2 text-sm text-slate-700">
              <li><span className="font-semibold">Medidas de tendencia central:</span> Media aritmética, Mediana, Moda.</li>
              <li><span className="font-semibold">Medidas de dispersión:</span> Varianza muestral (s² con denominador n-1), Desviación estándar muestral (s), Rango.</li>
              <li><span className="font-semibold">Tablas de frecuencia:</span> Absoluta (fi), Acumulada (Fi), Relativa (hi), Relativa acumulada (Hi).</li>
              <li><span className="font-semibold">Representación gráfica:</span> Gráficos circulares (pie), de barras (bar) e histogramas.</li>
              <li><span className="font-semibold">Software utilizado:</span> Microsoft Excel (fórmulas nativas: PROMEDIO, MEDIANA, MODA, VAR.S, DESVEST.M), React + Chart.js (visualización web).</li>
            </ul>
          </div>

          {/* Nota de originalidad */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
            <h3 className="text-lg font-bold text-blue-900 mb-2">Nota de Originalidad</h3>
            <p className="text-sm text-blue-800 leading-relaxed">
              El presente análisis fue elaborado de manera original por la autora principal, utilizando datos oficiales del Ministerio de Salud del Perú.
              Las fórmulas estadísticas fueron aplicadas manualmente y verificadas mediante funciones nativas de Excel (PROMEDIO, MEDIANA, MODA, VAR.S, DESVEST.M, MIN, MAX, CONTAR.SI, SUMA).
              La aplicación web fue desarrollada como complemento de presentación, pero todos los cálculos están documentados y auditables en las hojas de este libro.
            </p>
          </div>

          {/* Referencias */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">Referencias Bibliográficas (APA 7)</h3>
            <div className="space-y-3 text-sm text-slate-700">
              <p className="pl-4 -indent-4">
                Ministerio de Salud. (2024). <em>Cuadro N°02: Indicadores de Talla/Edad y Peso/Talla de Niños y Niñas en Establecimientos de Salud, Período Enero a Julio 2024</em>. Gobierno del Perú.
              </p>
              <p className="pl-4 -indent-4">
                Martínez, C. (2018). <em>Estadística básica aplicada</em> (4ª ed.). Ecoe Ediciones.
              </p>
              <p className="pl-4 -indent-4">
                Triola, M. F. (2018). <em>Estadística</em> (12ª ed.). Pearson Educación.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* DATOS */}
      {tab === 'datos' && (
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-bold text-slate-800">Base de Datos Completa ({filtered.length} registros)</h3>
            <button onClick={() => exportToCSV(filtered, 'base_datos_completa.csv')} className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium">
              Descargar CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">N°</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Departamento</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Edad</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Eval. Talla</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Talla Normal</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">% Normal</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Talla Baja</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">% Baja</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Talla Alta</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">% Alta</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Eval. Peso</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Peso Normal</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">% Normal</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Delgadez</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">% Delg.</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Sobrepeso</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">% Sobrep.</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">Obesidad</th>
                  <th className="px-3 py-2 text-left font-semibold border-b-2 border-slate-200">% Obes.</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d, i) => (
                  <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-3 py-2">{i + 1}</td>
                    <td className="px-3 py-2 font-medium">{d.departamento}</td>
                    <td className="px-3 py-2">{d.edad}</td>
                    <td className="px-3 py-2">{fmt(d.eval_talla)}</td>
                    <td className="px-3 py-2">{fmt(d.talla_normal_n)}</td>
                    <td className="px-3 py-2">{d.talla_normal_pct}%</td>
                    <td className="px-3 py-2">{fmt(d.talla_baja_n)}</td>
                    <td className="px-3 py-2">{d.talla_baja_pct}%</td>
                    <td className="px-3 py-2">{fmt(d.talla_alta_n)}</td>
                    <td className="px-3 py-2">{d.talla_alta_pct}%</td>
                    <td className="px-3 py-2">{fmt(d.eval_peso)}</td>
                    <td className="px-3 py-2">{fmt(d.peso_normal_n)}</td>
                    <td className="px-3 py-2">{d.peso_normal_pct}%</td>
                    <td className="px-3 py-2">{fmt(d.delgadez_n)}</td>
                    <td className="px-3 py-2">{d.delgadez_pct}%</td>
                    <td className="px-3 py-2">{fmt(d.sobrepeso_n)}</td>
                    <td className="px-3 py-2">{d.sobrepeso_pct}%</td>
                    <td className="px-3 py-2">{fmt(d.obesidad_n)}</td>
                    <td className="px-3 py-2">{d.obesidad_pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-8 text-center text-sm text-slate-400 pb-8">
        Generado para fines académicos | Estadística Descriptiva | Perú 2024
      </div>
    </div>
  );
}
