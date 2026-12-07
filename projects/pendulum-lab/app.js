import { analyze, parseMeasurements, exampleData, exportCSV } from './core.js';
const $ = id => document.getElementById(id);
let result = null;
function draw(data) {
  const canvas = $('plot'), c = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  c.clearRect(0, 0, W, H);
  const xmax = Math.max(...data.rows.map(r => r.length)) * 1.1;
  const ymax = Math.max(...data.rows.map(r => r.squared), data.fit.slope * xmax + data.fit.intercept) * 1.1;
  const x = v => 65 + v / xmax * (W - 100), y = v => H - 60 - v / ymax * (H - 90);
  c.font = '16px Arial'; c.strokeStyle = '#d8dbd1'; c.fillStyle = '#596057';
  for (let i = 0; i <= 5; i++) {
    c.beginPath(); c.moveTo(65, y(ymax * i / 5)); c.lineTo(W - 35, y(ymax * i / 5)); c.stroke();
    c.fillText((ymax * i / 5).toFixed(2), 8, y(ymax * i / 5) + 5);
    c.fillText((xmax * i / 5).toFixed(0), x(xmax * i / 5) - 8, H - 32);
  }
  c.fillStyle = '#181a18'; c.fillText('T² / s²', 12, 22); c.fillText('L / cm', W - 90, H - 8);
  c.strokeStyle = '#526d00'; c.lineWidth = 2; c.setLineDash([8, 5]);
  // Clip the fit to the plotted range, including possible negative intercepts.
  c.save(); c.beginPath(); c.rect(65, 30, W - 100, H - 90); c.clip();
  c.beginPath(); c.moveTo(x(0), y(data.fit.intercept)); c.lineTo(x(xmax), y(data.fit.slope * xmax + data.fit.intercept)); c.stroke(); c.restore();
  c.setLineDash([]); c.fillStyle = '#181a18';
  for (const r of data.rows) { c.beginPath(); c.arc(x(r.length), y(r.squared), 5, 0, 2 * Math.PI); c.fill(); }
}
function calculate() {
  try {
    result = analyze(parseMeasurements($('measurements').value), Number($('cycles').value), Number($('angle').value));
    $('error').textContent = ''; $('summary').replaceChildren();
    const texts = [`小角度 g = ${result.g.toFixed(4)} m/s²`, `摆角修正 g = ${result.correctedG.toFixed(4)} m/s²`, `T² = ${result.fit.slope.toFixed(6)} L ${result.fit.intercept < 0 ? '−' : '+'} ${Math.abs(result.fit.intercept).toFixed(6)}`, `R² = ${result.fit.r2?.toFixed(6) ?? '无法计算'} · ${result.rows.length} 组数据`];
    for (const text of texts) { const p = document.createElement('p'); p.textContent = text; $('summary').append(p); }
    $('data-rows').replaceChildren(...result.rows.map(r => { const tr = document.createElement('tr'); for (const v of [r.length, r.average, r.period, r.squared]) { const td = document.createElement('td'); td.textContent = v.toFixed(5); tr.append(td); } return tr; }));
    draw(result); $('download').disabled = false;
  } catch (error) {
    result = null; $('error').textContent = error.message; $('summary').textContent = '请修正输入后重新计算。'; $('data-rows').replaceChildren(); $('plot').getContext('2d').clearRect(0, 0, 900, 420); $('download').disabled = true;
  }
}
$('analysis-form').addEventListener('submit', e => { e.preventDefault(); calculate(); });
$('example').addEventListener('click', () => { $('measurements').value = exampleData(); $('cycles').value = 11; $('angle').value = 30; calculate(); });
$('download').addEventListener('click', () => { if (!result) return; const url = URL.createObjectURL(new Blob(['\uFEFF' + exportCSV(result)], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = 'pendulum-results.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); });
// Do not leave a stale result eligible for export after editing inputs.
for (const id of ['measurements','cycles','angle']) $(id).addEventListener('input', () => { result = null; $('download').disabled = true; $('summary').textContent = '输入已改变，请重新计算。'; $('data-rows').replaceChildren(); $('plot').getContext('2d').clearRect(0, 0, 900, 420); });
$('measurements').value = exampleData(); calculate();
