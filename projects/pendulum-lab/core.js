export function correction(angle) {
  if (!Number.isFinite(angle) || angle < 0 || angle > 90) throw new Error('摆角须在 0–90° 之间。');
  return 1 + Math.sin(angle * Math.PI / 360) ** 2 / 4;
}

export function parseMeasurements(text) {
  const lines = text.trim().split(/\r?\n/).filter(line => line.trim() && !line.trim().startsWith('#'));
  if (/^length_cm\s*,/i.test(lines[0] || '')) lines.shift();
  if (lines.length < 3 || lines.length > 300) throw new Error('请输入 3–300 组数据。');
  return lines.map((line, i) => {
    const cells = line.split(',').map(x => x.trim());
    if (cells.length !== 4 || cells.some(x => x === '')) throw new Error(`第 ${i + 1} 组须包含摆长及三次总时间，共4列。`);
    const [length, ...times] = cells.map(Number);
    if (![length, ...times].every(x => Number.isFinite(x) && x > 0)) throw new Error(`第 ${i + 1} 组必须填写正数。`);
    return { length, times };
  });
}

export function linearFit(points) {
  const n = points.length;
  if (n < 3) throw new Error('拟合至少需要3组数据。');
  const mx = points.reduce((s, p) => s + p.x, 0) / n;
  const my = points.reduce((s, p) => s + p.y, 0) / n;
  const xx = points.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  if (xx <= 0) throw new Error('拟合需要至少两个不同的摆长。');
  const slope = points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / xx;
  if (slope <= 0) throw new Error('拟合斜率不为正，请检查摆长与计时是否对应。');
  const intercept = my - slope * mx;
  const residual = points.reduce((s, p) => s + (p.y - slope * p.x - intercept) ** 2, 0);
  const total = points.reduce((s, p) => s + (p.y - my) ** 2, 0);
  return { slope, intercept, r2: total > 0 ? 1 - residual / total : null };
}

export function analyze(measurements, cycles, angle) {
  if (!Number.isInteger(cycles) || cycles < 1 || cycles > 10000) throw new Error('周期数须为 1–10000 的整数。');
  const factor = correction(angle);
  const rows = measurements.map(({ length, times }) => {
    if (!Number.isFinite(length) || length <= 0 || times.length !== 3 || !times.every(t => Number.isFinite(t) && t > 0)) throw new Error('每组需要正摆长和三次正计时。');
    const average = times.reduce((a, b) => a + b, 0) / 3;
    const period = average / cycles;
    return { length, average, period, squared: period ** 2 };
  });
  const fit = linearFit(rows.map(r => ({ x: r.length, y: r.squared })));
  const g = 4 * Math.PI ** 2 / (100 * fit.slope);
  return { rows, fit, g, correctedG: g * factor ** 2, factor };
}

export function exampleData() {
  return 'length_cm,t1_s,t2_s,t3_s\n' + [10, 20, 30, 40, 50, 60].map(length => {
    const total = 11 * 2 * Math.PI * correction(30) * Math.sqrt(length / 981);
    return [length, total - .03, total, total + .03].map(x => x.toFixed(4)).join(',');
  }).join('\n');
}

export function exportCSV(result) {
  return ['length_cm,mean_total_s,period_s,period_squared_s2', ...result.rows.map(r => [r.length, r.average, r.period, r.squared].join(','))].join('\n');
}
