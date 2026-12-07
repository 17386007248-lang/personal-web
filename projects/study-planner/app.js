import { createTask, parseTasks, serializeTasks, visibleTasks, statistics } from './core.js';
const $ = id => document.getElementById(id), KEY = 'leiziheng-study-planner-v1';
let tasks = [], deleted = null, readOnly = false, damagedRaw = null;
function error(message) { $('error').textContent = message; }
try { damagedRaw = localStorage.getItem(KEY); tasks = parseTasks(damagedRaw); damagedRaw = null; }
catch { readOnly = true; error('无法读取本地任务，已暂停写入以保留原数据。可先导出备份，再检查浏览器存储设置。'); $('add').disabled = true; }
function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function save() {
  if (readOnly) return false;
  try { localStorage.setItem(KEY, serializeTasks(tasks)); error(''); return true; }
  catch { error('浏览器未能保存任务。当前更改仅保留在本页，请立即导出备份。'); return false; }
}
function download(text, filename) { const url = URL.createObjectURL(new Blob([text],{type:'application/json'})); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url),1000); }
function render() {
  const date = today(), stats = statistics(tasks,date);
  $('stats').textContent = `${stats.total} 项任务 · ${stats.done} 项已完成 · ${stats.overdue} 项逾期`;
  const list = visibleTasks(tasks,$('filter').value,$('search').value);
  $('tasks').replaceChildren();
  if (!list.length) { const p = document.createElement('p'); p.className='empty'; p.textContent=tasks.length?'没有符合筛选条件的任务。':'还没有任务，先添加一项吧。'; $('tasks').append(p); }
  for (const task of list) {
    const row=document.createElement('article'); row.className=`task${task.done?' done':''}${!task.done&&task.due&&task.due<date?' overdue':''}`;
    const checkbox=document.createElement('input'); checkbox.type='checkbox'; checkbox.checked=task.done; checkbox.disabled=readOnly; checkbox.setAttribute('aria-label',`标记完成：${task.title}`);
    checkbox.addEventListener('change',()=>{task.done=checkbox.checked; save(); render();});
    const info=document.createElement('div'); info.className='task-info';
    const title=document.createElement('p'); title.className='task-title'; title.textContent=task.title;
    const meta=document.createElement('p'); meta.className='note due'; meta.textContent=`${task.subject} · ${task.due || '无截止日期'}${!task.done&&task.due&&task.due<date?' · 已逾期':''}`; info.append(title,meta);
    const remove=document.createElement('button'); remove.type='button'; remove.className='secondary'; remove.textContent='删除'; remove.disabled=readOnly; remove.setAttribute('aria-label',`删除：${task.title}`);
    remove.addEventListener('click',()=>{deleted={...task}; tasks=tasks.filter(t=>t.id!==task.id); save(); $('undo').hidden=false; $('notice').textContent='任务已删除，可以撤销。'; render();});
    row.append(checkbox,info,remove); $('tasks').append(row);
  }
}
$('task-form').addEventListener('submit', e=>{
  e.preventDefault(); if(readOnly)return;
  try { if(tasks.length>=5000)throw new Error('任务已达5000项上限，请先整理任务。'); const task=createTask({title:$('title').value,subject:$('subject').value,due:$('due').value,id:crypto.randomUUID()}); tasks.push(task); save(); $('title').value=''; $('title').focus(); $('notice').textContent='已添加任务。'; render(); }
  catch(e){error(e.message);}
});
$('undo').addEventListener('click',()=>{if(!deleted||readOnly)return; if(!tasks.some(t=>t.id===deleted.id)){if(tasks.length>=5000){error('任务已满，请先删除其他任务再撤销。');return;}tasks.push(deleted);} deleted=null; save(); $('undo').hidden=true; $('notice').textContent='已恢复任务。'; render();});
$('export').addEventListener('click',()=>download(damagedRaw??serializeTasks(tasks),'study-tasks.json'));
$('import-file').addEventListener('change',async()=>{
  const file=$('import-file').files[0]; if(!file)return;
  try {
    if(readOnly)throw new Error('当前存储不可写，未导入任务。');
    if(file.size>5*1024*1024)throw new Error('备份文件不能超过5 MB。');
    const incoming=parseTasks(await file.text()), ids=new Set(tasks.map(t=>t.id));
    const added=incoming.filter(t=>!ids.has(t.id)); if(tasks.length+added.length>5000)throw new Error('合并后任务超过5000项。');
    tasks.push(...added); save(); $('notice').textContent=`已合并 ${added.length} 项新任务，重复ID保留当前记录。`; render();
  }catch(e){error(e.message);}finally{$('import-file').value='';}
});
$('search').addEventListener('input',render); $('filter').addEventListener('change',render);
// Refresh due-date styling when returning after midnight; avoid stale cross-tab writes.
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();});
window.addEventListener('storage',e=>{if(e.key===KEY){try{tasks=parseTasks(e.newValue);deleted=null;$('undo').hidden=true;render();}catch{damagedRaw=e.newValue;readOnly=true;$('add').disabled=true;error('另一个页面写入了无法识别的数据，已暂停修改。');render();}}});
render();
