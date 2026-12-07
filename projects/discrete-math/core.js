export function parseFormula(source) {
  if (!source.trim() || source.length > 500) throw new Error('请输入不超过500字符的命题公式。');
  source = source.replaceAll('¬','!').replaceAll('∧','&').replaceAll('∨','|').replaceAll('↔','<->').replaceAll('→','->');
  const tokens = []; const pattern = /\s*(<->|->|[!&|()]|[A-Za-z][A-Za-z0-9_]*|[01])/y;
  let at = 0;
  while (at < source.length && source.slice(at).trim()) {
    pattern.lastIndex = at; const m = pattern.exec(source);
    if (!m) throw new Error(`无法识别第 ${at + 1} 个字符附近的内容。`);
    tokens.push(m[1]); at = pattern.lastIndex;
  }
  let pos = 0; const vars = new Set();
  function primary() {
    const token = tokens[pos++];
    if (token === '!') return { op: '!', a: primary() };
    if (token === '(') { const node = iff(); if (tokens[pos++] !== ')') throw new Error('缺少右括号。'); return node; }
    if (token === '0' || token === '1') return { op: 'constant', value: token === '1' };
    if (token && /^[A-Za-z][A-Za-z0-9_]*$/.test(token)) { vars.add(token); if (vars.size > 6) throw new Error('最多支持6个命题变量。'); return { op: 'variable', name: token }; }
    throw new Error('公式不完整，或运算符位置不正确。');
  }
  function and() { let a = primary(); while (tokens[pos] === '&') { pos++; a = { op:'&', a, b:primary() }; } return a; }
  function or() { let a = and(); while (tokens[pos] === '|') { pos++; a = { op:'|', a, b:and() }; } return a; }
  function implies() { const a = or(); if (tokens[pos] === '->') { pos++; return { op:'->', a, b:implies() }; } return a; }
  function iff() { let a = implies(); while (tokens[pos] === '<->') { pos++; a = { op:'<->', a, b:implies() }; } return a; }
  const tree = iff();
  if (pos !== tokens.length) throw new Error('存在多余的符号或括号。');
  return { tree, variables: [...vars].sort() };
}

export function evaluate(node, values) {
  switch (node.op) {
    case 'constant': return node.value;
    case 'variable': return values[node.name];
    case '!': return !evaluate(node.a, values);
    case '&': return evaluate(node.a, values) && evaluate(node.b, values);
    case '|': return evaluate(node.a, values) || evaluate(node.b, values);
    case '->': return !evaluate(node.a, values) || evaluate(node.b, values);
    case '<->': return evaluate(node.a, values) === evaluate(node.b, values);
    default: throw new Error('未知运算符。');
  }
}

export function truthTable(source) {
  const { tree, variables } = parseFormula(source);
  const rows = Array.from({ length: 2 ** variables.length }, (_, i) => {
    const assignment = Object.fromEntries(variables.map((name, j) => [name, Boolean(i & 2 ** (variables.length - j - 1))]));
    return { assignment, result: evaluate(tree, assignment) };
  });
  const count = rows.filter(r => r.result).length;
  return { variables, rows, classification: count === rows.length ? '永真式' : count === 0 ? '矛盾式' : '可满足的非永真式' };
}

export function relationProperties(setText, pairText) {
  const elements = [...new Set(setText.split(',').map(x => x.trim()).filter(Boolean))];
  if (!elements.length || elements.length > 20) throw new Error('集合需包含1–20个元素，用英文逗号分隔。');
  const pairs = pairText.split(/\r?\n/).filter(x => x.trim()).map(line => line.split(',').map(x => x.trim()));
  if (pairs.some(p => p.length !== 2 || !elements.includes(p[0]) || !elements.includes(p[1]))) throw new Error('每行填写一个 a,b 有序对，两个元素都必须属于集合。');
  const links = new Map(elements.map(e => [e, new Set()]));
  pairs.forEach(([a,b]) => links.get(a).add(b));
  const has = (a,b) => links.get(a).has(b);
  const reflexive = elements.every(a => has(a,a));
  const symmetric = pairs.every(([a,b]) => has(b,a));
  const antisymmetric = pairs.every(([a,b]) => a === b || !has(b,a));
  const transitive = elements.every(a => elements.every(b => !has(a,b) || elements.every(c => !has(b,c) || has(a,c))));
  return { reflexive, symmetric, antisymmetric, transitive, equivalence: reflexive && symmetric && transitive, partialOrder: reflexive && antisymmetric && transitive };
}
