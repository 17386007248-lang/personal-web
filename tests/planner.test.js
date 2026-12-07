import test from 'node:test';
import assert from 'node:assert/strict';
import {createTask,parseTasks,serializeTasks,visibleTasks,statistics,validDate} from '../projects/study-planner/core.js';
const task=(id,title,due='',done=false)=>({...createTask({id,title,due,created:Number(id)}),done});
test('dates reject rollover and accept leap days',()=>{assert.ok(validDate('2028-02-29'));assert.equal(validDate('2026-02-29'),false);assert.equal(validDate('2026-13-01'),false);});
test('task validation and whitespace',()=>{assert.equal(createTask({id:'1',title:'  学习  '}).title,'学习');assert.throws(()=>createTask({id:'1',title:' '}));assert.throws(()=>createTask({id:'1',title:'学习',due:'2026-02-30'}));});
test('JSON backup roundtrip and corrupt or duplicate records',()=>{const a=[task('1','离散数学')];assert.deepEqual(parseTasks(serializeTasks(a)),a);assert.deepEqual(parseTasks(null),[]);for(const raw of ['broken','{}',serializeTasks([a[0],a[0]])])assert.throws(()=>parseTasks(raw));});
test('incomplete tasks sort before completed ones, then by deadline',()=>{const a=[task('1','后做','2026-12-10'),task('2','完成','2026-01-01',true),task('3','先做','2026-11-01'),task('4','无日期')];assert.deepEqual(visibleTasks(a).map(t=>t.id),['3','1','4','2']);assert.equal(visibleTasks(a,'done').length,1);assert.equal(visibleTasks(a,'todo','先做').length,1);});
test('overdue excludes today and completed tasks',()=>{const a=[task('1','旧','2026-11-01'),task('2','今日','2026-11-12'),task('3','完成','2026-11-01',true)];assert.deepEqual(statistics(a,'2026-11-12'),{total:3,done:1,overdue:1});});
