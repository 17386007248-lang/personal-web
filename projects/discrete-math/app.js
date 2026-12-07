import { truthTable, relationProperties } from './core.js';
const $ = id => document.getElementById(id);
function cell(tag, value) { const e = document.createElement(tag); e.textContent = value; return e; }
function logic() {
  try {
    const result = truthTable($('formula').value);
    $('logic-error').textContent = ''; $('logic-result').textContent = `${result.classification}，共 ${result.rows.length} 种赋值。`;
    const head = document.createElement('thead'), tr = document.createElement('tr');
    for (const label of [...result.variables, '公式结果']) tr.append(cell('th', label)); head.append(tr);
    const body = document.createElement('tbody');
    for (const row of result.rows) { const tr = document.createElement('tr'); for (const value of [...result.variables.map(v => row.assignment[v]), row.result]) tr.append(cell('td', value ? 'T' : 'F')); body.append(tr); }
    $('truth-table').replaceChildren(head, body);
  } catch (error) { $('logic-error').textContent = error.message; $('truth-table').replaceChildren(); $('logic-result').textContent = '请检查公式后重试。'; }
}
function relation() {
  try {
    const r = relationProperties($('set').value, $('pairs').value);
    $('relation-error').textContent = ''; $('relation-result').replaceChildren();
    for (const [key,label] of [['reflexive','自反'],['symmetric','对称'],['antisymmetric','反对称'],['transitive','传递'],['equivalence','等价关系'],['partialOrder','偏序关系']]) $('relation-result').append(cell('p', `${label}：${r[key] ? '是' : '否'}`));
  } catch (error) { $('relation-error').textContent = error.message; $('relation-result').textContent = '请检查集合及有序对后重试。'; }
}
$('logic-form').addEventListener('submit', e => { e.preventDefault(); logic(); });
$('tautology').addEventListener('click', () => { $('formula').value = '!(P & Q) <-> (!P | !Q)'; logic(); });
$('relation-form').addEventListener('submit', e => { e.preventDefault(); relation(); });
$('formula').addEventListener('input', () => { $('truth-table').replaceChildren(); $('logic-result').textContent = '公式已改变，请重新生成真值表。'; });
for (const id of ['set','pairs']) $(id).addEventListener('input', () => { $('relation-result').textContent = '关系已改变，请重新判断。'; });
logic(); relation();
