# Análisis Estadístico Descriptivo - Indicadores Nutricionales Perú 2024

Proyecto React + Vite + Tailwind CSS + Chart.js para el análisis estadístico descriptivo de indicadores nutricionales de niños y niñas en Perú (Enero - Julio 2024).

## Dataset

- **Origen:** Ministerio de Salud del Perú (MINSA)
- **Registros:** 75 filas (25 departamentos × 3 grupos de edad)
- **Variables:** Talla/Edad, Peso/Talla, condiciones nutricionales por departamento

## Estructura del Proyecto

```
├── src/
│   ├── main.jsx              # Entry point
│   ├── App.jsx               # Componente principal con tabs (Dashboard, Fórmulas, Metodología, etc.)
│   ├── index.css             # Tailwind imports
│   ├── data/
│   │   └── dataset.json      # Dataset limpio (75 registros)
│   ├── utils/
│   │   └── stats.js          # Funciones estadísticas (media, mediana, moda, varianza, desv. estándar)
│   └── components/
│       ├── StatCard.jsx      # Tarjetas de resumen
│       ├── StatsTable.jsx    # Tabla de medidas descriptivas
│       └── FreqTable.jsx     # Tablas de frecuencia
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## Instalación y uso local

```bash
# 1. Descomprimir el ZIP
# 2. Entrar a la carpeta
cd estadistica-nutricional-peru

# 3. Instalar dependencias
npm install

# 4. Iniciar servidor de desarrollo
npm run dev
```

## Deploy

### Vercel (recomendado)
```bash
npm install -g vercel
vercel --prod
```

### Netlify
```bash
npm run build
# Subir la carpeta `dist/` a Netlify
```

### Cloudflare Pages
```bash
npm run build
# Subir la carpeta `dist/` como proyecto estático
```

## Funcionalidades

| Tab | Contenido |
|-----|-----------|
| Dashboard | Resumen visual con totales, top 5 departamentos |
| Medidas Descriptivas | Media, mediana, moda, varianza, desv. estándar, rango (exportable a CSV) |
| Fórmulas Detalladas | Cálculo paso a paso con sustitución de valores reales de la muestra |
| Tablas de Frecuencia | fi, Fi, hi, Hi, porcentajes, tablas por intervalos |
| Gráficos | Pasteles, barras comparativas, histogramas (Chart.js) |
| Metodología y Equipo | Integrantes, fuente, diccionario, criterios, referencias APA 7 |
| Base de Datos | Tabla completa con 75 registros (exportable a CSV) |

## Filtros

- Por departamento
- Por grupo de edad
- Botón "Limpiar filtros"
- Botón "Imprimir / PDF"
- Botón "Exportar CSV" en cada sección

## Nota académica

Este proyecto fue desarrollado como trabajo académico de Estadística Descriptiva. 
Todos los cálculos son auditables y se muestran las fórmulas con sustitución de valores reales.
