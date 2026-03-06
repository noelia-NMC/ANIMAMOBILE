// Mobile/src/services/reporteCollar.js
// ✅ Reportes basados SOLO en Firebase/historial (datos reales)
// ✅ 2 tipos: "tabla" y "graficos"
// ✅ Estilo igual al que te gustó (reporteGraficosCollar.js)
// ✅ Sin inventar datos: solo normaliza escala vieja de temperatura para lectura humana
// ✅ Ubicación incluida SOLO en reporte "tabla" (si no hay, muestra "Sin señal")
//
// Requiere: expo-print, expo-sharing, dayjs
// Usa: HistorialService.obtenerHistorialPorFechas(inicioStr, finStr)

import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import dayjs from 'dayjs';
import HistorialService from './historialCollar';

const safeNum = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const round = (v, dec = 1) => {
  const n = safeNum(v, 0);
  const p = Math.pow(10, dec);
  return Math.round(n * p) / p;
};

/**
 * ✅ Normalización solo para lectura (NO toca Firebase):
 * - Si en historial viejo llegó 0.23, 0.24, etc -> lo interpretamos como 23, 24 (x100)
 * - Si ya está normal (5..60) se deja igual
 */
const normalizeTemp = (t) => {
  const n = safeNum(t, 0);
  if (Math.abs(n) > 0 && Math.abs(n) < 5) return n * 100; // 0.23 -> 23.0
  return n;
};

const formatDateHuman = (d) => dayjs(d).format('DD/MM/YYYY');

const formatTimeHuman = (t) => {
  if (!t) return '';
  const s = String(t);
  if (s.includes(':')) return s.slice(0, 8);
  return s;
};

/**
 * ✅ GPS/Ubicación (solo mostrar, NO inventar)
 * - Prioriza string coordenadas si existe (ej: "-17.38,-66.16")
 * - Si no hay string, intenta lat/lng
 * - Si es 0,0 o vacío => "Sin señal"
 */
const getLocationLabel = (r) => {
  const coordsStr =
    r?.ubicacion?.coordenadas ??
    r?.ubicacion?.Coordenadas ??
    r?.posicion?.coordenadas ??
    r?.posicion?.Coordenadas ??
    '';

  if (coordsStr) {
    const s = String(coordsStr).trim();
    // filtrar el caso típico 0,0 en string
    if (s && !s.includes('0,0') && !s.includes('0.0,0.0')) return s;
  }

  const lat = safeNum(r?.ubicacion?.latitud ?? r?.posicion?.latitud, 0);
  const lng = safeNum(r?.ubicacion?.longitud ?? r?.posicion?.longitud, 0);

  const latOk = Number.isFinite(lat) && lat !== 0;
  const lngOk = Number.isFinite(lng) && lng !== 0;

  if (latOk && lngOk) return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;

  return 'Sin señal';
};

const buildKey = (r) => {
  const ts = r?.timestamp ? String(r.timestamp) : '';
  if (ts) return `ts:${ts}`;

  const f = r?.fecha || '';
  const h = r?.hora || '';
  const tm = round(normalizeTemp(r?.temperatura?.mascota), 1);
  const ta = round(normalizeTemp(r?.temperatura?.ambiente), 1);
  const s = Math.round(safeNum(r?.sonido, 0));
  const lat = round(safeNum(r?.ubicacion?.latitud ?? r?.posicion?.latitud, 0), 5);
  const lng = round(safeNum(r?.ubicacion?.longitud ?? r?.posicion?.longitud, 0), 5);

  return `fh:${f}|${h}|${tm}|${ta}|${s}|${lat}|${lng}`;
};

const sanitizeRecords = (recordsRaw = []) => {
  const recs = Array.isArray(recordsRaw) ? recordsRaw : [];

  const sorted = recs
    .filter(Boolean)
    .map((r) => ({
      ...r,
      _tempMascota: normalizeTemp(r?.temperatura?.mascota),
      _tempAmbiente: normalizeTemp(r?.temperatura?.ambiente),
      _sonido: safeNum(r?.sonido, 0),
      _lat: safeNum(r?.ubicacion?.latitud ?? r?.posicion?.latitud, 0),
      _lng: safeNum(r?.ubicacion?.longitud ?? r?.posicion?.longitud, 0),
      _ts: r?.timestamp ? new Date(r.timestamp).getTime() : NaN,
    }))
    .sort((a, b) => {
      const ta = Number.isFinite(a._ts) ? a._ts : NaN;
      const tb = Number.isFinite(b._ts) ? b._ts : NaN;
      if (Number.isFinite(ta) && Number.isFinite(tb)) return ta - tb;

      const fa = `${a?.fecha || ''} ${a?.hora || ''}`.trim();
      const fb = `${b?.fecha || ''} ${b?.hora || ''}`.trim();
      return fa.localeCompare(fb);
    });

  const seen = new Set();
  const dedup = [];

  for (const r of sorted) {
    const k = buildKey(r);
    if (seen.has(k)) continue;
    seen.add(k);

    // ⚠️ filtro: si TODO es 0 (temp=0, sonido=0, gps=0,0) => lectura inútil
    const allZero =
      round(r._tempMascota, 2) === 0 &&
      round(r._tempAmbiente, 2) === 0 &&
      Math.round(r._sonido) === 0 &&
      round(r._lat, 6) === 0 &&
      round(r._lng, 6) === 0;

    if (allZero) continue;

    dedup.push(r);
  }

  return dedup;
};

const computeStats = (records = []) => {
  const tempsM = records.map((r) => safeNum(r._tempMascota, 0)).filter((v) => v !== 0);
  const tempsA = records.map((r) => safeNum(r._tempAmbiente, 0)).filter((v) => v !== 0);
  const sonidos = records.map((r) => safeNum(r._sonido, 0));

  const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
  const min = (arr) => (arr.length ? Math.min(...arr) : 0);
  const max = (arr) => (arr.length ? Math.max(...arr) : 0);

  const stats = {
    total: records.length,
    tempMascota: { min: min(tempsM), max: max(tempsM), avg: avg(tempsM) },
    tempAmbiente: { min: min(tempsA), max: max(tempsA), avg: avg(tempsA) },
    sonido: { min: min(sonidos), max: max(sonidos), avg: avg(sonidos) },
  };

  const topTemp = [...records]
    .filter((r) => safeNum(r._tempMascota, 0) !== 0)
    .sort((a, b) => safeNum(b._tempMascota, 0) - safeNum(a._tempMascota, 0))
    .slice(0, 5);

  const topSonido = [...records]
    .sort((a, b) => safeNum(b._sonido, 0) - safeNum(a._sonido, 0))
    .slice(0, 5);

  return { stats, topTemp, topSonido };
};

const buildSeries = (records = [], maxPoints = 24) => {
  if (!records.length) return [];
  const step = Math.ceil(records.length / maxPoints);
  const sampled = records.filter((_, i) => i % step === 0);

  return sampled.map((r) => ({
    label: r?.hora ? String(r.hora).slice(0, 5) : (r?.timestamp ? dayjs(r.timestamp).format('HH:mm') : ''),
    tempMascota: round(r._tempMascota, 1),
    tempAmbiente: round(r._tempAmbiente, 1),
    diff: round(r._tempMascota - r._tempAmbiente, 1),
    sonido: Math.round(r._sonido),
    // extra: ubicación (para tabla)
    ubicacion: getLocationLabel(r),
  }));
};

// ---------- SVG Charts ----------
const svgLineChart = ({ title, series, keyName, color = '#42a8a1', unit = '°C' }) => {
  const w = 640;
  const h = 220;
  const pad = 36;

  const values = series.map((p) => safeNum(p[keyName], 0));
  const minV = Math.min(...values);
  const maxV = Math.max(...values);
  const range = maxV - minV || 1;

  const xStep = series.length > 1 ? (w - pad * 2) / (series.length - 1) : 0;

  const points = series.map((p, i) => {
    const v = safeNum(p[keyName], 0);
    const x = pad + i * xStep;
    const y = pad + (h - pad * 2) * (1 - (v - minV) / range);
    return { x, y, v };
  });

  const path = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const labels = series.map((p, i) => {
    if (series.length <= 1) return '';
    const every = Math.ceil(series.length / 6);
    if (i % every !== 0) return '';
    const x = (pad + i * xStep).toFixed(1);
    return `<text x="${x}" y="${h - 10}" font-size="10" fill="#6c757d" text-anchor="middle">${p.label || ''}</text>`;
  }).join('');

  return `
  <div class="chartBlock">
    <div class="chartTitle">${title}</div>
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect x="0" y="0" width="${w}" height="${h}" rx="12" ry="12" fill="#ffffff" stroke="#e5e7eb" />
      <text x="${pad}" y="${pad - 10}" font-size="11" fill="#6c757d">min ${round(minV,1)}${unit} • max ${round(maxV,1)}${unit}</text>

      <line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" stroke="#e5e7eb" />
      <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h - pad}" stroke="#e5e7eb" />

      <path d="${path}" fill="none" stroke="${color}" stroke-width="3" />
      ${points.map(pt => `<circle cx="${pt.x}" cy="${pt.y}" r="4" fill="${color}" />`).join('')}
      ${labels}
    </svg>
  </div>`;
};

const svgBarChart = ({ title, series, keyName, color = '#6f42c1', unit = '%' }) => {
  const w = 640;
  const h = 220;
  const pad = 36;

  const values = series.map((p) => safeNum(p[keyName], 0));
  const maxV = Math.max(...values) || 1;

  const barW = (w - pad * 2) / Math.max(series.length, 1);

  return `
  <div class="chartBlock">
    <div class="chartTitle">${title}</div>
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect x="0" y="0" width="${w}" height="${h}" rx="12" ry="12" fill="#ffffff" stroke="#e5e7eb" />
      <text x="${pad}" y="${pad - 10}" font-size="11" fill="#6c757d">max ${Math.round(maxV)}${unit}</text>

      <line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" stroke="#e5e7eb" />
      <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${h - pad}" stroke="#e5e7eb" />

      ${series.map((p, i) => {
        const v = safeNum(p[keyName], 0);
        const barH = ((h - pad * 2) * v) / maxV;
        const x = pad + i * barW + 6;
        const y = h - pad - barH;
        const showLabel = series.length <= 1 ? true : i % Math.ceil(series.length / 6) === 0;
        return `
          <rect x="${x}" y="${y}" width="${Math.max(barW - 12, 10)}" height="${barH}" rx="6" fill="${color}" />
          ${showLabel ? `<text x="${x + (barW - 12)/2}" y="${h - 10}" font-size="10" fill="#6c757d" text-anchor="middle">${p.label || ''}</text>` : ''}
        `;
      }).join('')}
    </svg>
  </div>`;
};

// ---------- Template ----------
const htmlTemplate = ({ titulo, subtitulo, mascotaNombre, rangoStr, contenido }) => `
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial; background:#f8f9fa; margin:0; padding:24px; color:#111827;}
    .page { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:22px; }
    .h1 { font-size:20px; font-weight:800; margin:0 0 6px; }
    .h2 { font-size:13px; color:#6b7280; margin:0 0 18px; }
    .pill { display:inline-block; padding:6px 10px; border-radius:999px; background:#e0f2f1; color:#2d6e68; font-weight:700; font-size:12px; }
    .section { margin-top:18px; }
    .sectionTitle { font-size:14px; font-weight:800; margin:0 0 10px; padding:10px 12px; border-left:6px solid #42a8a1; background:#f3f4f6; border-radius:12px; }
    .grid { display:flex; gap:12px; flex-wrap:wrap; }
    .card { flex:1; min-width:200px; border:1px solid #e5e7eb; border-radius:14px; padding:12px; background:#fff; }
    .cardTitle { font-size:12px; color:#6b7280; font-weight:700; margin:0 0 6px; }
    .big { font-size:18px; font-weight:900; margin:0; }
    table { width:100%; border-collapse:collapse; }
    th, td { text-align:left; padding:10px; border-bottom:1px solid #e5e7eb; font-size:12px; vertical-align:top; }
    th { background:#f9fafb; font-weight:800; color:#374151; }
    .muted { color:#6b7280; font-size:11px; line-height:16px; }
    .chartBlock { margin-top:10px; }
    .chartTitle { font-size:12px; font-weight:800; color:#374151; margin:0 0 6px; }
    .note { margin-top:14px; padding:12px; border-radius:12px; background:#fff7ed; border:1px solid #fed7aa; color:#9a3412; font-size:11px; line-height:16px; }
  </style>
</head>
<body>
  <div class="page">
    <div class="h1">${titulo}</div>
    <div class="h2">${subtitulo}</div>
    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
      <div class="pill">Mascota: ${mascotaNombre || 'Sin nombre'}</div>
      <div class="pill">Rango: ${rangoStr}</div>
    </div>

    ${contenido}

    <div class="note">
      Nota: este reporte se generó usando datos guardados en Firebase (historial). El collar es orientativo y no reemplaza evaluación veterinaria.
    </div>
  </div>
</body>
</html>
`;

// ✅ API que usa tu pantalla (tabla/graficos)
export const generarYCompartirReporte = async ({
  tipo = 'tabla', // "tabla" | "graficos"
  rango,
  nombreMascota = 'Mi mascota',
  mascotaId = 'device01',
}) => {
  try {
    if (!rango?.inicio || !rango?.fin) throw new Error('Rango inválido');

    const inicioStr = dayjs(rango.inicio).format('YYYY-MM-DD');
    const finStr = dayjs(rango.fin).format('YYYY-MM-DD');

    // 1) Datos reales
    const raw = await HistorialService.obtenerHistorialPorFechas(inicioStr, finStr);

    // 2) Normalizar + dedup + filtro lecturas vacías
    const records = sanitizeRecords(raw);

    if (!records.length) {
      throw new Error('No hay registros reales en ese rango (historial vacío o collar sin lecturas válidas).');
    }

    // 3) Stats + series
    const { stats, topTemp, topSonido } = computeStats(records);
    const series = buildSeries(records, 24);

    const rangoHuman = `${formatDateHuman(rango.inicio)} - ${formatDateHuman(rango.fin)}`;

    // 4) HTML
    let contenido = '';

    contenido += `
      <div class="section">
        <div class="sectionTitle">Resumen del período</div>
        <div class="grid">
          <div class="card">
            <div class="cardTitle">Registros válidos</div>
            <p class="big">${stats.total}</p>
          </div>
          <div class="card">
            <div class="cardTitle">Temp. corporal (prom / min / max)</div>
            <p class="big">${round(stats.tempMascota.avg, 1)}°C</p>
            <div class="muted">Min ${round(stats.tempMascota.min,1)}°C • Max ${round(stats.tempMascota.max,1)}°C</div>
          </div>
          <div class="card">
            <div class="cardTitle">Actividad por sonido (prom / min / max)</div>
            <p class="big">${Math.round(stats.sonido.avg)}%</p>
            <div class="muted">Min ${Math.round(stats.sonido.min)}% • Max ${Math.round(stats.sonido.max)}%</div>
          </div>
        </div>
      </div>
    `;

    contenido += `
      <div class="section">
        <div class="sectionTitle">Eventos importantes (picos)</div>
        <div class="grid">
          <div class="card">
            <div class="cardTitle">Top 5 temperatura corporal</div>
            <table>
              <thead><tr><th>Fecha</th><th>Hora</th><th>Temp</th></tr></thead>
              <tbody>
                ${topTemp.map(r => `
                  <tr>
                    <td>${r.fecha || '-'}</td>
                    <td>${formatTimeHuman(r.hora) || (r.timestamp ? dayjs(r.timestamp).format('HH:mm:ss') : '-')}</td>
                    <td><b>${round(r._tempMascota,1)}°C</b></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="card">
            <div class="cardTitle">Top 5 actividad por sonido</div>
            <table>
              <thead><tr><th>Fecha</th><th>Hora</th><th>Sonido</th></tr></thead>
              <tbody>
                ${topSonido.map(r => `
                  <tr>
                    <td>${r.fecha || '-'}</td>
                    <td>${formatTimeHuman(r.hora) || (r.timestamp ? dayjs(r.timestamp).format('HH:mm:ss') : '-')}</td>
                    <td><b>${Math.round(r._sonido)}%</b></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    // ✅ TABLA + UBICACIÓN
    if (tipo === 'tabla') {
      const sampleRows = series.slice(-18);

      contenido += `
        <div class="section">
          <div class="sectionTitle">Muestras del período (resumen)</div>
          <table>
            <thead>
              <tr>
                <th>Hora</th>
                <th>Temp. corporal</th>
                <th>Temp. ambiente</th>
                <th>Diferencia</th>
                <th>Sonido</th>
                <th>Ubicación</th>
              </tr>
            </thead>
            <tbody>
              ${sampleRows.map(p => `
                <tr>
                  <td>${p.label || '-'}</td>
                  <td><b>${round(p.tempMascota,1)}°C</b></td>
                  <td>${round(p.tempAmbiente,1)}°C</td>
                  <td>${round(p.diff,1)}°C</td>
                  <td>${Math.round(p.sonido)}%</td>
                  <td>${p.ubicacion || 'Sin señal'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="muted" style="margin-top:10px;">
            Nota: esta tabla es una muestra distribuida para mantener el reporte liviano.
          </div>
        </div>
      `;
    }

    // GRÁFICOS (sin ubicación)
    if (tipo === 'graficos') {
      contenido += `
        <div class="section">
          <div class="sectionTitle">Gráficos (muestra del período)</div>
          ${svgLineChart({ title: 'Temperatura corporal', series, keyName: 'tempMascota', color: '#dc3545', unit: '°C' })}
          ${svgLineChart({ title: 'Temperatura del ambiente', series, keyName: 'tempAmbiente', color: '#17a2b8', unit: '°C' })}
          ${svgLineChart({ title: 'Diferencia corporal vs ambiente', series, keyName: 'diff', color: '#fd7e14', unit: '°C' })}
          ${svgBarChart({ title: 'Actividad por sonido', series, keyName: 'sonido', color: '#6f42c1', unit: '%' })}
          <div class="muted" style="margin-top:10px;">
            Los gráficos usan una muestra del historial para que el PDF no sea pesado.
          </div>
        </div>
      `;
    }

    const html = htmlTemplate({
      titulo: tipo === 'graficos' ? 'Reporte de gráficos (ANIMA)' : 'Reporte (tabla) (ANIMA)',
      subtitulo: `Dispositivo: ${mascotaId} • Generado: ${dayjs().format('DD/MM/YYYY HH:mm')}`,
      mascotaNombre: nombreMascota,
      rangoStr: rangoHuman,
      contenido,
    });

    // 5) PDF
    const { uri } = await Print.printToFileAsync({ html, base64: false });

    // 6) Compartir
    if (!(await Sharing.isAvailableAsync())) {
      return { success: true, message: 'PDF generado, pero tu dispositivo no soporta compartir.', uri };
    }

    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: tipo === 'graficos' ? 'Compartir reporte de gráficos' : 'Compartir reporte (tabla)',
      UTI: 'com.adobe.pdf',
    });

    return { success: true, message: 'Reporte generado y listo para compartir.', uri };
  } catch (e) {
    console.error('❌ Error generando reporte:', e);
    throw new Error(e?.message || 'Error generando reporte');
  }
};
