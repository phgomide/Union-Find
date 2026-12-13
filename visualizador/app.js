// Union-Find Lab | Estilo 2 + Apple Spring Motion

const svg = document.getElementById('uf-svg');
const edgesLayer = document.getElementById('edges-layer');
const pulsesLayer = document.getElementById('pulses-layer');
const nodesLayer = document.getElementById('nodes-layer');
const arraysContainer = document.getElementById('arrays-container');
const selectA = document.getElementById('select-a');
const selectB = document.getElementById('select-b');
const statN = document.getElementById('stat-n');
const statGroups = document.getElementById('stat-groups');
const stepText = document.getElementById('step-text');
const toastEl = document.getElementById('toast');

const NODE_RADIUS = 28;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  nodes: [],     // { id, x, y, scale }
  pai: [],
  tamanho: [],
  policy: 'size',
  compression: true,
  grupos: 0,
  selA: 0,
  selB: 1,
  nextClickTarget: 'A',
  busy: false,
  dragging: null,
  dragMoved: false,
  speedMode: 'instant', // 'instant' | 'slow' | 'step'
  stepResolver: null,
};

const btnNextStep = document.getElementById('btn-next-step');

function waitStep(baseMs = 420) {
  if (state.speedMode === 'instant') return Promise.resolve();
  if (state.speedMode === 'step') {
    return new Promise((resolve) => {
      state.stepResolver = resolve;
      btnNextStep.disabled = false;
      btnNextStep.classList.add('waiting');
    });
  }
  const factor = state.speedMode === 'slow' ? 2.8 : 1;
  return sleep(baseMs * factor);
}

function advanceDebuggerStep() {
  if (!state.stepResolver) return;
  const resolve = state.stepResolver;
  state.stepResolver = null;
  btnNextStep.disabled = true;
  btnNextStep.classList.remove('waiting');
  resolve();
}

// ============================================================================
// Apple Spring Physics Helper
// ============================================================================
function animateSpring({ from, to, stiffness = 260, damping = 20, onUpdate, onComplete }) {
  if (prefersReducedMotion) {
    onUpdate(to);
    if (onComplete) onComplete();
    return;
  }
  let x = from;
  let v = 0;
  let last = performance.now();

  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.032);
    last = now;
    const force = -stiffness * (x - to);
    const accel = force - damping * v;
    v += accel * dt;
    x += v * dt;
    onUpdate(x);
    if (Math.abs(x - to) < 0.002 && Math.abs(v) < 0.01) {
      onUpdate(to);
      if (onComplete) onComplete();
      return;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, prefersReducedMotion ? 20 : ms));

function showToast(msg, shake = false) {
  toastEl.textContent = msg;
  toastEl.classList.remove('shake', 'show');
  void toastEl.offsetWidth;
  toastEl.classList.add('show');
  if (shake) toastEl.classList.add('shake');
  clearTimeout(toastEl._timer);
  toastEl._timer = setTimeout(() => toastEl.classList.remove('show', 'shake'), 2600);
}

function setCodeTab(tab) {
  document.querySelectorAll('.tab-pill').forEach((btn) => {
    const active = btn.dataset.tab === tab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active);
  });
  document.getElementById('code-find').classList.toggle('active', tab === 'find');
  document.getElementById('code-union').classList.toggle('active', tab === 'union');
}

function highlightLine(lineId, caption) {
  document.querySelectorAll('.code-line').forEach((el) => {
    el.classList.toggle('active-line', el.dataset.line === lineId);
  });
  if (caption) stepText.textContent = caption;
  const view = document.querySelector('.code-view.active');
  const line = view?.querySelector('.active-line');
  if (line) {
    const top = line.offsetTop;
    if (top < view.scrollTop) view.scrollTop = top;
    else if (top + line.offsetHeight > view.scrollTop + view.clientHeight) view.scrollTop = top + line.offsetHeight - view.clientHeight;
  }
}

function bumpStat(el) {
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
  setTimeout(() => el.classList.remove('bump'), 320);
}

// ============================================================================
// Core State Mutations
// ============================================================================
function addNode(x, y, silent = false) {
  const id = state.nodes.length;
  state.nodes.push({ id, x, y, scale: silent ? 1 : 0.2 });
  state.pai.push(id);
  state.tamanho.push(1);
  state.grupos += 1;

  renderAll();
  bumpStat(statN);
  bumpStat(statGroups);

  if (!silent) {
    const nodeObj = state.nodes[id];
    animateSpring({
      from: 0.2,
      to: 1,
      stiffness: 340,
      damping: 18,
      onUpdate: (val) => {
        nodeObj.scale = val;
        const g = nodesLayer.querySelector(`[data-id="${id}"]`);
        if (g && state.nodes[id] === nodeObj) g.setAttribute('transform', `translate(${nodeObj.x}, ${nodeObj.y}) scale(${val})`);
      },
    });
  }
}

// Remoção é uma operação do visualizador, não uma operação do TAD em C.
function removeNode(id) {
  if (state.busy) {
    showToast('Aguarde a operação terminar para excluir um vértice.', true);
    return;
  }
  if (!Number.isInteger(id) || id < 0 || id >= state.nodes.length) return;

  const parent = state.pai[id];
  let root = id;
  while (state.pai[root] !== root) root = state.pai[root];
  const children = state.nodes.filter((node) => node.id !== id && state.pai[node.id] === id);

  if (parent === id) {
    if (children.length === 0) {
      state.grupos -= 1;
    } else {
      const newRoot = children[0].id;
      state.pai[newRoot] = newRoot;
      children.slice(1).forEach((child) => { state.pai[child.id] = newRoot; });
      state.tamanho[newRoot] = state.tamanho[id] - 1;
    }
  } else {
    children.forEach((child) => { state.pai[child.id] = parent; });
    state.tamanho[root] -= 1;
  }

  state.nodes.splice(id, 1);
  state.pai.splice(id, 1);
  state.tamanho.splice(id, 1);
  state.nodes.forEach((node, index) => { node.id = index; node.scale = 1; });
  state.pai = state.pai.map((value) => value > id ? value - 1 : value);
  const remapSelection = (value) => value > id ? value - 1 : value;
  state.selA = remapSelection(state.selA);
  state.selB = remapSelection(state.selB);
  state.dragging = null;
  state.dragMoved = false;
  renderAll();
  highlightLine(null, `Vértice ${id} removido no visualizador. Os vértices restantes foram renumerados.`);
  showToast(`Vértice ${id} removido. Restantes renumerados.`);
}

function resetEightNodes() {
  if (state.busy) return;
  const rect = svg.getBoundingClientRect();
  const w = rect.width;
  const h = rect.height;

  state.nodes = [];
  state.pai = [];
  state.tamanho = [];
  state.grupos = 0;
  state.selA = 0;
  state.selB = 1;

  const coords = [
    [0.18, 0.25], [0.40, 0.20], [0.64, 0.22], [0.83, 0.38],
    [0.16, 0.60], [0.36, 0.70], [0.60, 0.67], [0.81, 0.69],
  ];
  coords.forEach(([fx, fy], idx) => {
    addNode(Math.max(65, fx * w), fy * h, true);
    const nodeObj = state.nodes[idx];
    animateSpring({
      from: 0.35,
      to: 1,
      stiffness: 300,
      damping: 19,
      onUpdate: (val) => {
        nodeObj.scale = val;
        const g = nodesLayer.querySelector(`[data-id="${idx}"]`);
        if (g && state.nodes[idx] === nodeObj) g.setAttribute('transform', `translate(${nodeObj.x}, ${nodeObj.y}) scale(${val})`);
      },
    });
  });

  state.selA = 0;
  state.selB = 1;
  renderAll();
  highlightLine(null, '8 vértices isolados criados. Cada um é sua própria raiz (grupos = 8).');
}

function clearAll() {
  if (state.busy) return;
  state.nodes = [];
  state.pai = [];
  state.tamanho = [];
  state.grupos = 0;
  renderAll();
  highlightLine(null, 'Lousa limpa. Clique no fundo ou em "+ Novo Vértice" para começar.');
}

// ============================================================================
// Rendering SVG & Arrays
// ============================================================================
function renderEdges(activeSet = new Set()) {
  edgesLayer.innerHTML = '';
  state.nodes.forEach((n) => {
    const p = state.pai[n.id];
    if (p === n.id) {
      const loop = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const isActive = activeSet.has(n.id);
      // Laço à esquerda da raiz, separado do indicador de tamanho.
      loop.setAttribute('d', `M ${n.x - 20} ${n.y - 20} C ${n.x - 75} ${n.y - 65}, ${n.x - 75} ${n.y + 32}, ${n.x - 29} ${n.y + 10}`);
      loop.setAttribute('class', `uf-edge uf-self-loop${isActive ? ' active' : ''}`);
      loop.setAttribute('data-id', n.id);
      loop.setAttribute('marker-end', isActive ? 'url(#arrow-active)' : 'url(#arrow-parent)');
      edgesLayer.appendChild(loop);
      return;
    }
    const target = state.nodes[p];
    if (!target) return;

    const dx = target.x - n.x;
    const dy = target.y - n.y;
    const dist = Math.hypot(dx, dy) || 1;
    const startX = n.x + (dx / dist) * NODE_RADIUS;
    const startY = n.y + (dy / dist) * NODE_RADIUS;
    const endX = target.x - (dx / dist) * (NODE_RADIUS + 6);
    const endY = target.y - (dy / dist) * (NODE_RADIUS + 6);

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', startX);
    line.setAttribute('y1', startY);
    line.setAttribute('x2', endX);
    line.setAttribute('y2', endY);
    const isActive = activeSet.has(n.id);
    line.setAttribute('class', `uf-edge${isActive ? ' active' : ''}`);
    line.setAttribute('marker-end', isActive ? 'url(#arrow-active)' : 'url(#arrow-parent)');
    edgesLayer.appendChild(line);
  });
}

function renderNodes(visitingSet = new Set()) {
  nodesLayer.innerHTML = '';
  state.nodes.forEach((n) => {
    const isRoot = state.pai[n.id] === n.id;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    let cls = 'uf-node';
    if (isRoot) cls += ' is-root';
    if (n.id === state.selA) cls += ' selected-a';
    if (n.id === state.selB) cls += ' selected-b';
    if (visitingSet.has(n.id)) cls += ' visiting';
    g.setAttribute('class', cls);
    g.setAttribute('data-id', n.id);
    g.setAttribute('transform', `translate(${n.x}, ${n.y}) scale(${n.scale})`);
    g.setAttribute('filter', 'url(#node-shadow)');

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('r', NODE_RADIUS);
    circle.setAttribute('class', 'uf-node-circle');
    g.appendChild(circle);

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('y', 7);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('class', 'uf-node-label');
    text.textContent = n.id;
    g.appendChild(text);

    // Root size badge
    if (isRoot) {
      const badgeBg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      badgeBg.setAttribute('x', 13);
      badgeBg.setAttribute('y', -33);
      badgeBg.setAttribute('width', 28);
      badgeBg.setAttribute('height', 18);
      badgeBg.setAttribute('rx', 9);
      badgeBg.setAttribute('fill', '#2E90FA');
      g.appendChild(badgeBg);

      const badgeTxt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      badgeTxt.setAttribute('x', 27);
      badgeTxt.setAttribute('y', -20);
      badgeTxt.setAttribute('text-anchor', 'middle');
      badgeTxt.setAttribute('class', 'uf-size-badge');
      badgeTxt.textContent = `t:${state.tamanho[n.id]}`;
      g.appendChild(badgeTxt);
    }

    g.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.button !== 0 || state.busy) return;
      state.dragging = { id: n.id, offsetX: n.x - e.clientX, offsetY: n.y - e.clientY };
      state.dragMoved = false;
      animateSpring({
        from: n.scale,
        to: 0.92,
        stiffness: 420,
        damping: 22,
        onUpdate: (v) => {
          n.scale = v;
          g.setAttribute('transform', `translate(${n.x}, ${n.y}) scale(${v})`);
        },
      });
    });

    g.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      removeNode(n.id);
    });

    nodesLayer.appendChild(g);
  });
}

function renderArrays(updatedSet = new Set()) {
  arraysContainer.innerHTML = '';
  if (state.nodes.length === 0) {
    arraysContainer.innerHTML = '<p class="arrays-empty">Nenhum vértice. Crie um para ver pai[] e tamanho[].</p>';
    return;
  }
  state.nodes.forEach((n) => {
    const cell = document.createElement('div');
    cell.className = `array-cell${updatedSet.has(n.id) ? ' updated' : ''}`;
    cell.innerHTML = `
      <div class="cell-idx">i = ${n.id}</div>
      <div class="cell-val">pai: ${state.pai[n.id]}<br>tam: ${state.tamanho[n.id]}</div>
    `;
    arraysContainer.appendChild(cell);
  });
}

function syncSelectors() {
  const prevA = state.selA;
  const prevB = state.selB;
  selectA.innerHTML = '';
  selectB.innerHTML = '';
  state.nodes.forEach((n) => {
    const optA = new Option(n.id, n.id);
    const optB = new Option(n.id, n.id);
    selectA.add(optA);
    selectB.add(optB);
  });
  if (state.nodes.length > 0) {
    state.selA = Math.min(prevA, state.nodes.length - 1);
    state.selB = Math.min(prevB, state.nodes.length - 1);
    selectA.value = state.selA;
    selectB.value = state.selB;
  } else {
    state.selA = 0;
    state.selB = 0;
  }
  document.getElementById('btn-remove-node').disabled = state.busy || state.nodes.length === 0;
}

function renderAll(activeEdges = new Set(), visiting = new Set(), updatedArrays = new Set()) {
  statN.textContent = state.nodes.length;
  statGroups.textContent = state.grupos;
  renderEdges(activeEdges);
  renderNodes(visiting);
  renderArrays(updatedArrays);
  syncSelectors();
}

// ============================================================================
// Pulse Animation along Edge
// ============================================================================
function animatePulse(fromId, toId) {
  return new Promise((resolve) => {
    if (state.speedMode === 'instant' || prefersReducedMotion || fromId === toId) {
      resolve();
      return;
    }
    const a = state.nodes[fromId];
    const b = state.nodes[toId];
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', 8);
    dot.setAttribute('fill', '#2E90FA');
    pulsesLayer.appendChild(dot);

    animateSpring({
      from: 0,
      to: 1,
      stiffness: 200,
      damping: 22,
      onUpdate: (t) => {
        const cx = a.x + (b.x - a.x) * t;
        const cy = a.y + (b.y - a.y) * t;
        dot.setAttribute('cx', cx);
        dot.setAttribute('cy', cy);
      },
      onComplete: () => {
        dot.remove();
        resolve();
      },
    });
  });
}

// ============================================================================
// Animated Algorithms (uf_encontrar & uf_unir & uf_conectados)
// ============================================================================
async function animatedFind(x) {
  setCodeTab('find');
  highlightLine('f1', `Chamando uf_find(uf, ${x}) na simulação...`);
  await waitStep(320);
  highlightLine('f2', 'Validando estrutura e índice selecionado.');
  await waitStep(320);
  const path = [];
  let curr = x;
  highlightLine('f14', `root começa em ${x}.`);
  await waitStep(320);
  while (true) {
    path.push(curr);
    renderAll(new Set(path), new Set(path));
    highlightLine('f15', `Verificando parent[${curr}] != ${curr}.`);
    await waitStep(400);
    if (state.pai[curr] === curr) break;
    const next = state.pai[curr];
    highlightLine('f16', `O C acrescenta ${curr} -> ao caminho; o próximo é ${next}.`);
    await waitStep(320);
    highlightLine('f17', `Subindo de ${curr} para ${next}.`);
    await animatePulse(curr, next);
    await waitStep(320);
    curr = next;
  }
  const root = curr;
  const compressed = new Set();
  // Path Compression on the way back
  if (state.compression) {
    for (let i = 0; i < path.length - 1; i++) {
      const node = path[i];
      highlightLine('f21', `Ainda falta comprimir o caminho a partir de ${node}.`);
      await waitStep(320);
      highlightLine('f22', `Guarda o pai antigo de ${node}: ${state.pai[node]}.`);
      await waitStep(320);
      state.pai[node] = root;
      compressed.add(node);
      highlightLine('f23', `parent[${node}] aponta para a raiz ${root}.`);
      renderAll(compressed, new Set([node, root]), compressed);
      await waitStep(450);
      highlightLine('f24', 'Continua pelo pai antigo.');
      await waitStep(320);
    }
  }
  highlightLine('f27', `uf_find(${x}) retornou raiz ${root}.`);
  renderAll(new Set(), new Set([root]), compressed);
  await waitStep(360);
  return root;
}

async function runFind() {
  if (state.busy || state.nodes.length === 0) return;
  state.busy = true;
  syncBusy();
  const root = await animatedFind(state.selA);
  showToast(`uf_encontrar(${state.selA}) = raiz ${root}`);
  state.busy = false;
  syncBusy();
}

async function runUnion() {
  if (state.busy || state.nodes.length === 0) return;
  state.busy = true;
  syncBusy();
  const a = state.selA;
  const b = state.selB;

  setCodeTab('union');
  highlightLine('u1', `Iniciando uf_union(uf, ${a}, ${b})...`);
  await waitStep(320);

  for (const [line, caption] of [['u3', 'Validando o ponteiro da estrutura simulada.'], ['u8', `Validando o índice A = ${a}.`], ['u13', `Validando o índice B = ${b}.`]]) {
    highlightLine(line, caption);
    await waitStep(320);
  }
  highlightLine('u17', `Buscando raiz ra de A = ${a}...`);
  await waitStep(340);
  const ra = await animatedFind(a);

  setCodeTab('union');
  highlightLine('u18', `Buscando raiz rb de B = ${b}...`);
  await waitStep(340);
  const rb = await animatedFind(b);

  setCodeTab('union');
  if (ra === rb) {
    highlightLine('u19', `ra (${ra}) == rb (${rb}): já pertencem ao mesmo grupo! grupos permanece ${state.grupos}.`);
    showToast(`Já estão ligados (raiz ${ra}) — grupos não muda!`, true);
    await waitStep(320);
    highlightLine('u20', 'Retornando 0: nenhuma união foi feita.');
    await waitStep(320);
    state.busy = false;
    syncBusy();
    return;
  }

  let big = ra;
  let small = rb;
  if (state.policy === 'size') {
    const metric = state.tamanho;
    const name = 'tamanho';
    highlightLine('u23', `Comparando ${name}: ${metric[ra]} e ${metric[rb]}.`);
    await waitStep(500);
    if (metric[ra] < metric[rb]) {
      highlightLine('u23', `A raiz ${rb} tem ${name} maior e será preservada.`);
      big = rb;
      small = ra;
      await waitStep(500);
    }
  }
  state.pai[small] = big;
  highlightLine(big === rb ? 'u24' : 'u27', `Ligando a raiz ${small} sob a raiz ${big}: pai[${small}] = ${big}.`);
  renderAll(new Set([small]), new Set([small, big]), new Set([small]));
  await waitStep(480);

  state.tamanho[big] += state.tamanho[small];
  highlightLine(big === rb ? 'u25' : 'u28', `Atualizando peso na raiz: tamanho[${big}] = ${state.tamanho[big]}.`);
  renderAll(new Set([small]), new Set([big]), new Set([big]));
  await waitStep(450);

  state.grupos -= 1;
  bumpStat(statGroups);
  highlightLine('u30', `União concluída! Agora existem ${state.grupos} grupos.`);
  renderAll(new Set(), new Set([big]), new Set([small, big]));
  await waitStep(380);

  highlightLine('u31', `Retornando 1 (união realizada com sucesso).`);
  await waitStep(320);
  showToast(`Unidos ${a} e ${b}! Grupos restantes: ${state.grupos}`);
  state.busy = false;
  syncBusy();
}

async function runConnected() {
  if (state.busy || state.nodes.length === 0) return;
  state.busy = true;
  syncBusy();
  const a = state.selA;
  const b = state.selB;
  const ra = await animatedFind(a);
  const rb = await animatedFind(b);
  const same = ra === rb;
  showToast(
    same
      ? `SIM! ${a} e ${b} estão conectados (raiz ${ra}).`
      : `NÃO! ${a} (raiz ${ra}) e ${b} (raiz ${rb}) estão em grupos diferentes.`,
    !same
  );
  highlightLine(null, same ? `Comparação de ${a} e ${b} -> SIM (raiz ${ra})` : `Comparação de ${a} e ${b} -> NÃO`);
  state.busy = false;
  syncBusy();
}

// Mudanças de política com ligações exigem confirmação e reinício.
const policySelect = document.getElementById('union-policy');
const compressionInput = document.getElementById('compression');
const scenarioSelect = document.getElementById('scenario-select');
const scenarioHelp = document.getElementById('scenario-help');
const restoreScenario = document.getElementById('restore-scenario');
let selectedScenario = 'custom';
const scenarioDescriptions = {
  custom: 'Personalizado mantém o estado atual. Crie, remova e una elementos livremente.',
  one: 'Um elemento isolado: busque 0, que já é raiz. Ao carregar: união por tamanho e compressão ativadas.',
  two: 'Preparação: Union(0,1), Union(2,3), Union(0,2). Busque 3 duas vezes: 3 → 2 → 0 antes da compressão. Ao carregar: união por tamanho e compressão ativadas.',
  three: 'Seis elementos isolados. Faça Union(0,1), Union(1,2), Union(3,4) e Union(0,2) novamente; observe os grupos. Ao carregar: união por tamanho e compressão ativadas.',
  'three-final': 'Resultado das uniões da etapa 3: {0,1,2}, {3,4} e {5}, totalizando 3 grupos. Ao carregar: união por tamanho e compressão ativadas.'
};
function syncScenarioUI() {
  scenarioSelect.value = selectedScenario;
  scenarioHelp.textContent = scenarioDescriptions[selectedScenario];
  restoreScenario.disabled = state.busy || selectedScenario === 'custom';
}
function loadScenario(name) {
  const rect = svg.getBoundingClientRect();
  const coords = [[.22,.25], [.47,.25], [.72,.25], [.22,.55], [.47,.55], [.72,.55]];
  const count = name === 'one' ? 1 : 6;
  state.nodes = coords.slice(0, count).map(([x, y], id) => ({ id, x: Math.max(65, x * rect.width), y: y * rect.height, scale: 1 }));
  state.pai = state.nodes.map(n => n.id);
  state.tamanho = state.nodes.map(() => 1);
  state.grupos = count;
  if (name === 'two') {
    state.pai = [0, 0, 0, 2, 4, 5];
    state.tamanho = [4, 1, 2, 1, 1, 1];
    state.grupos = 3;
  }
  if (name === 'three-final') {
    state.pai = [0, 0, 0, 3, 3, 5];
    state.tamanho = [3, 1, 1, 2, 1, 1];
    state.grupos = 3;
  }
  state.selA = name === 'two' ? 3 : 0;
  state.selB = count > 1 ? 1 : 0;
  state.dragging = null;
  state.dragMoved = false;
  state.policy = 'size';
  state.compression = true;
  policySelect.value = 'size';
  compressionInput.checked = true;
  updateVariant();
  highlightLine(null, scenarioDescriptions[name]);
}
scenarioSelect.addEventListener('change', () => {
  const next = scenarioSelect.value;
  if (state.busy) { syncScenarioUI(); return; }
  if (next !== 'custom' && state.nodes.length && !window.confirm('Carregar este exemplo substituirá o estado atual e ativará união por tamanho e compressão. Continuar?')) {
    syncScenarioUI();
    return;
  }
  selectedScenario = next;
  if (next !== 'custom') loadScenario(next);
  syncScenarioUI();
});
restoreScenario.addEventListener('click', () => {
  if (state.busy || selectedScenario === 'custom') return;
  if (state.nodes.length && !window.confirm('Restaurar o exemplo substituirá o estado atual e ativará união por tamanho e compressão. Continuar?')) return;
  loadScenario(selectedScenario);
  syncScenarioUI();
});
function syncBusy() {
  policySelect.disabled = state.busy;
  compressionInput.disabled = state.busy;
  scenarioSelect.disabled = state.busy;
  syncScenarioUI();
  [selectA, selectB, ...document.querySelectorAll('#btn-add-node, #btn-preset-8, #btn-clear, #btn-union, #btn-find, #btn-connected')].forEach(el => { el.disabled = state.busy; });
  syncSelectors();
}
function updateVariant() {
  const complexity = state.policy === 'simple'
    ? (state.compression ? 'Sem limite exibido' : 'O(N) pior caso')
    : (state.compression ? 'O(α(N)) amortizado' : 'O(log N) pior caso');
  document.getElementById('complexity').textContent = complexity;
  document.getElementById('policy-note').textContent = 'Tamanho é válido nas raízes. Alterar a política com ligações exige confirmação.';
  const lines = (id, rows) => { document.getElementById(id).innerHTML = rows.map(([key, text]) => `<div class="code-line" data-line="${key}"></div>`).join(''); rows.forEach(([key, text]) => { document.querySelector(`[data-line="${key}"]`).textContent = text; }); };
  const findRows = [
  [
    "f1",
    "int uf_find(UnionFind *uf, int x){"
  ],
  [
    "f2",
    "    if(uf == NULL || x < 0 || x >= uf->count){"
  ],
  [
    "f3",
    "        return -1;"
  ],
  [
    "f4",
    "    }"
  ],
  [
    "f5",
    "    /*Explicando esse parte do código, basicamente eu preciso verificar 3 coisas"
  ],
  [
    "f6",
    "    antes de usar o algoritmo do find que já foi apresentado nos slides:"
  ],
  [
    "f7",
    "    1: Se o ponteiro for NULL nem tem o que fazer pq não temos nada de dados para usar"
  ],
  [
    "f8",
    "    2 e 3: Precisamos verificar se o x passado é positivo ou 0, pq como teremos índices de 0"
  ],
  [
    "f9",
    "    até o n - 1, que foi instanciado anteriormente no uf_create, os índices negativos"
  ],
  [
    "f10",
    "    acabariam quebrando o código ao tentar acessar índices inválidos e também"
  ],
  [
    "f11",
    "    não podemos ter índices maiores ou iguais a n se não estaríamos acessando dados de fora"
  ],
  [
    "f12",
    "    da memória que definimos anteiormente, que pode ou dar erro ou pegar lixo de memória */"
  ],
  [
    "f13",
    ""
  ],
  [
    "f14",
    "    int root = x; // Adicionando uma var auxiliar para evitar perder o x"
  ],
  [
    "f14a",
    "    printf(\"Caminho: \");"
  ],
  [
    "f15",
    "    while(uf->parent[root] != root){"
  ],
  [
    "f16",
    "        printf(\"%d -> \", root);"
  ],
  [
    "f17",
    "        root = uf->parent[root]; // Agora o root vai receber o valor do pai do elemento"
  ],
  [
    "f18",
    "    }"
  ],
  [
    "f19",
    "    printf(\"%d\\n\", root); // Mostra a raiz, inclusive quando x já é raiz."
  ],
  [
    "f20",
    "    // Agora comprimimos o caminho percorrido até a raiz."
  ],
  [
    "f21",
    "    while(x != root){"
  ],
  [
    "f22",
    "        int next = uf->parent[x]; // Guarda o pai antigo antes de alterar a ligação."
  ],
  [
    "f23",
    "        uf->parent[x] = root; // Faz o elemento apontar diretamente para a raiz."
  ],
  [
    "f24",
    "        x = next; // Continua pelo caminho antigo."
  ],
  [
    "f25",
    "    }"
  ],
  [
    "f26",
    ""
  ],
  [
    "f27",
    "    return root; // Retorna justamente o nó raiz do grupo"
  ],
  [
    "f28",
    "}"
  ]
];
  const unionRows = [
  [
    "u1",
    "int uf_union(UnionFind *uf, int a, int b){"
  ],
  [
    "u2",
    "    // Verifica se o endereço de memória não é nulo"
  ],
  [
    "u3",
    "    if(uf == NULL){"
  ],
  [
    "u4",
    "        return -1;"
  ],
  [
    "u5",
    "    }"
  ],
  [
    "u6",
    ""
  ],
  [
    "u7",
    "    // Verifica se a está dentro do intervalo permitido"
  ],
  [
    "u8",
    "    if (a < 0 || a >= uf->count){"
  ],
  [
    "u9",
    "        return -1;"
  ],
  [
    "u10",
    "    }"
  ],
  [
    "u11",
    ""
  ],
  [
    "u12",
    "    // Verifica se b está dentro do intervalo permitido"
  ],
  [
    "u13",
    "    if (b < 0 || b >= uf->count){"
  ],
  [
    "u14",
    "        return -1;"
  ],
  [
    "u15",
    "    }"
  ],
  [
    "u16",
    "    "
  ],
  [
    "u17",
    "    int ra = uf_find(uf, a); // Vamos achar a raiz de A"
  ],
  [
    "u18",
    "    int rb = uf_find(uf, b); // Vamos achar a raiz de B"
  ],
  [
    "u19",
    "    if(ra == rb){ // Já estão no mesmo grupo; a contagem não muda."
  ],
  [
    "u20",
    "        return 0;"
  ],
  [
    "u21",
    "    }"
  ],
  [
    "u22",
    ""
  ],
  [
    "u23",
    "    if(uf->size[ra] < uf->size[rb]){"
  ],
  [
    "u24",
    "        uf->parent[ra] = rb; // Liga a raiz menor à raiz maior."
  ],
  [
    "u25",
    "        uf->size[rb] += uf->size[ra]; // Atualiza o tamanho na raiz que permaneceu."
  ],
  [
    "u26",
    "    } else {"
  ],
  [
    "u27",
    "        uf->parent[rb] = ra; // No empate, mantém ra como raiz."
  ],
  [
    "u28",
    "        uf->size[ra] += uf->size[rb]; // Atualiza o tamanho na raiz que permaneceu."
  ],
  [
    "u29",
    "    }"
  ],
  [
    "u30",
    "    uf->groups--; // Duas raízes diferentes agora representam um único grupo, logo precisamos subtrair."
  ],
  [
    "u31",
    "    return 1;"
  ],
  [
    "u32",
    "}"
  ]
];
  // As variantes mantêm os trechos comuns ao C e sinalizam as alterações didáticas.
  if (!state.compression) findRows.splice(19, 7, ['f21', '    // Variante ilustrativa: sem compressão de caminho.']);
  if (state.policy === 'simple') {
    unionRows.splice(22, 7,
      ['u27', '    uf->parent[rb] = ra;'],
      ['u28', '    uf->size[ra] += uf->size[rb];']);
  }
  // A simulação preserva os identificadores de linha usados pelo debugger,
  // mas a apresentação mostra somente o código C, sem comentários.
  function semComentarios(rows) {
    let emBloco = false;
    return rows.flatMap(([key, text]) => {
      let codigo = text;
      if (emBloco) {
        const fim = codigo.indexOf('*/');
        if (fim === -1) return [];
        codigo = codigo.slice(fim + 2);
        emBloco = false;
      }
      const inicio = codigo.indexOf('/*');
      if (inicio !== -1) {
        const fim = codigo.indexOf('*/', inicio + 2);
        if (fim === -1) {
          codigo = codigo.slice(0, inicio);
          emBloco = true;
        } else {
          codigo = codigo.slice(0, inicio) + codigo.slice(fim + 2);
        }
      }
      const comentarioLinha = codigo.indexOf('//');
      if (comentarioLinha !== -1) codigo = codigo.slice(0, comentarioLinha);
      codigo = codigo.trimEnd();
      return codigo.trim() ? [[key, codigo]] : [];
    });
  }
  lines('code-find', semComentarios(findRows));
  lines('code-union', semComentarios(unionRows));
  document.getElementById('code-disclaimer').textContent = state.policy === 'size' && state.compression
    ? 'Código de union_find.c sem comentários; a animação é uma simulação em JavaScript, não execução do C.'
    : 'Variante ilustrativa: difere de union_find.c nas opções selecionadas. A animação é uma simulação em JavaScript, não execução do C.';
  renderAll();
}
policySelect.addEventListener('change', () => {
  const next = policySelect.value;
  if (state.busy) { policySelect.value = state.policy; return; }
  if (state.grupos !== state.nodes.length && !window.confirm('Trocar a política reinicia as ligações, mantendo a mesma quantidade de vértices isolados. Continuar?')) {
    policySelect.value = state.policy;
    return;
  }
  if (state.grupos !== state.nodes.length) {
    state.pai = state.nodes.map(n => n.id);
    state.tamanho = state.nodes.map(() => 1);
    state.grupos = state.nodes.length;
    highlightLine(null, 'Política alterada: vértices reiniciados e isolados.');
  }
  state.policy = next;
  updateVariant();
});
compressionInput.addEventListener('change', () => {
  if (state.busy) { compressionInput.checked = state.compression; return; }
  state.compression = compressionInput.checked;
  updateVariant();
});

// ============================================================================
// Pointer & UI Events
// ============================================================================
window.addEventListener('pointermove', (e) => {
  if (!state.dragging) return;
  state.dragMoved = true;
  const n = state.nodes[state.dragging.id];
  const rect = svg.getBoundingClientRect();
  n.x = Math.max(65, Math.min(rect.width - 40, e.clientX + state.dragging.offsetX));
  n.y = Math.max(60, Math.min(rect.height - 90, e.clientY + state.dragging.offsetY));
  renderEdges();
  const g = nodesLayer.querySelector(`[data-id="${n.id}"]`);
  if (g) g.setAttribute('transform', `translate(${n.x}, ${n.y}) scale(${n.scale})`);
});

window.addEventListener('pointerup', () => {
  if (!state.dragging) return;
  const { id } = state.dragging;
  const n = state.nodes[id];
  state.dragging = null;

  animateSpring({
    from: n.scale,
    to: 1,
    stiffness: 340,
    damping: 18,
    onUpdate: (v) => {
      n.scale = v;
      const g = nodesLayer.querySelector(`[data-id="${id}"]`);
      if (g) g.setAttribute('transform', `translate(${n.x}, ${n.y}) scale(${v})`);
    },
  });

  if (!state.dragMoved && !state.busy) {
    if (state.nextClickTarget === 'A') {
      state.selA = id;
      state.nextClickTarget = 'B';
    } else {
      state.selB = id;
      state.nextClickTarget = 'A';
    }
    renderAll();
  }
});

svg.addEventListener('click', (e) => {
  if (state.busy || state.dragMoved) return;
  if (e.target !== svg) return;
  const rect = svg.getBoundingClientRect();
  const x = Math.max(40, Math.min(rect.width - 40, e.clientX - rect.left));
  const y = Math.max(68, Math.min(rect.height - 96, e.clientY - rect.top));
  addNode(x, y);
});

document.getElementById('btn-add-node').addEventListener('click', () => {
  if (state.busy) return;
  const rect = svg.getBoundingClientRect();
  const x = 90 + Math.random() * Math.max(200, rect.width - 180);
  const y = 90 + Math.random() * Math.max(180, rect.height - 200);
  addNode(x, y);
});

document.getElementById('btn-preset-8').addEventListener('click', () => {
  if (state.busy || (state.nodes.length && !window.confirm('Criar 8 vértices substituirá o estado atual. Continuar?'))) return;
  resetEightNodes();
});
document.getElementById('btn-remove-node').addEventListener('click', () => removeNode(state.selA));
document.getElementById('btn-clear').addEventListener('click', () => {
  if (state.busy || (state.nodes.length && !window.confirm('Limpar removerá todos os vértices. Continuar?'))) return;
  clearAll();
});
document.getElementById('btn-union').addEventListener('click', runUnion);
document.getElementById('btn-find').addEventListener('click', runFind);
document.getElementById('btn-connected').addEventListener('click', runConnected);

selectA.addEventListener('change', (e) => {
  state.selA = Number(e.target.value);
  renderAll();
});

selectB.addEventListener('change', (e) => {
  state.selB = Number(e.target.value);
  renderAll();
});

document.querySelectorAll('.tab-pill').forEach((btn) => {
  btn.addEventListener('click', () => setCodeTab(btn.dataset.tab));
});

document.querySelectorAll('.seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.speedMode = btn.dataset.speed;
    if (state.speedMode !== 'step' && state.stepResolver) {
      advanceDebuggerStep();
    }
  });
});

btnNextStep.addEventListener('click', advanceDebuggerStep);

window.addEventListener('keydown', (e) => {
  if (state.speedMode === 'step' && state.stepResolver && (e.code === 'Space' || e.code === 'ArrowRight')) {
    e.preventDefault();
    advanceDebuggerStep();
  }
});

// Initialize with 8 vertices
window.addEventListener('load', () => { resetEightNodes(); updateVariant(); });
