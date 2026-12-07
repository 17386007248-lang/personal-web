export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T12:00:00Z');
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function createTask({ title, subject = '', due = '', id, created = Date.now() }) {
  title = title.trim(); subject = subject.trim();
  if (!title || title.length > 120) throw new Error('任务名称需为1–120个字符。');
  if (subject.length > 40) throw new Error('科目名称不能超过40个字符。');
  if (due && !validDate(due)) throw new Error('请输入真实的截止日期。');
  if (typeof id !== 'string' || !id || !Number.isFinite(created)) throw new Error('任务标识无效。');
  return { id, title, subject: subject || '未分类', due, done: false, created };
}

export function parseTasks(raw) {
  if (raw === null) return [];
  const data = JSON.parse(raw);
  if (data?.version !== 1 || !Array.isArray(data.tasks) || data.tasks.length > 5000) throw new Error('任务存储格式不正确。');
  const ids = new Set();
  return data.tasks.map(t => {
    if (!t || typeof t.title !== 'string' || typeof t.subject !== 'string' || typeof t.due !== 'string' || typeof t.done !== 'boolean' || ids.has(t.id)) throw new Error('任务记录损坏或标识重复。');
    const task = createTask(t); ids.add(task.id); return { ...task, done: t.done };
  });
}

export function serializeTasks(tasks) { return JSON.stringify({ version: 1, tasks }, null, 2); }

export function visibleTasks(tasks, filter = 'all', query = '') {
  query = query.trim().toLocaleLowerCase();
  return tasks.filter(t => (filter === 'all' || (filter === 'done' ? t.done : !t.done)) && `${t.title} ${t.subject}`.toLocaleLowerCase().includes(query))
    .sort((a,b) => Number(a.done) - Number(b.done) || (a.due || '9999-12-31').localeCompare(b.due || '9999-12-31') || a.created - b.created || a.id.localeCompare(b.id));
}

export function statistics(tasks, today) {
  return { total: tasks.length, done: tasks.filter(t => t.done).length, overdue: tasks.filter(t => !t.done && t.due && t.due < today).length };
}
