let lastResult = null;
let simTimer = null;
let scheduleRevealed = false;
let openPanel = null;
let taskMode = 'form';
let depMode = 'form';

const state = {
  tasks: [],
  dependencies: []
};

const DEPT_COLORS = [
  '#e4e4e7', '#34d399', '#60a5fa', '#f472b6', '#fbbf24',
  '#c084fc', '#22d3ee', '#fb923c', '#a3e635', '#f87171',
  '#38bdf8', '#e879f9', '#4ade80', '#facc15', '#818cf8'
];
let deptColorMap = {};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getDeptColor(dept) {
  if (!deptColorMap[dept]) {
    const idx = Object.keys(deptColorMap).length % DEPT_COLORS.length;
    deptColorMap[dept] = DEPT_COLORS[idx];
  }
  return deptColorMap[dept];
}

function updateRingMood(isImpossible) {
  if (typeof window.setTorusMood === 'function') window.setTorusMood(isImpossible);
}

function openAndJump(panelName) {
  if (openPanel !== panelName) togglePanel(panelName);
  document.getElementById('scheduler').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function togglePanel(name) {
  const tasksEl = document.getElementById('panel-tasks');
  const depsEl = document.getElementById('panel-deps');
  const cardTasks = document.getElementById('card-tasks');
  const cardDeps = document.getElementById('card-deps');

  openPanel = (openPanel === name) ? null : name;

  tasksEl.classList.toggle('hidden', openPanel !== 'tasks');
  depsEl.classList.toggle('hidden', openPanel !== 'deps');
  cardTasks.classList.toggle('bento-active', openPanel === 'tasks');
  cardDeps.classList.toggle('bento-active', openPanel === 'deps');

  if (openPanel === 'tasks') tasksEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  else if (openPanel === 'deps') depsEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function triggerSolveAndScroll() {
  runSolver(true);
  document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function scrollToResults() {
  document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function initScheduler() {
  try {
    const res = await fetch('/api/presets');
    const presets = await res.json();
    if (presets && presets.illustrative) {
      state.tasks = presets.illustrative.tasks.map(t => ({ id: t.id, name: t.name || '', dept: t.dept || '' }));
      state.dependencies = presets.illustrative.dependencies.map(d => [d[0], d[1]]);
      syncBulkTextareasFromState();
      renderBuilderLists();
      runSolver(false);
    } else {
      resetOutputEmpty();
    }
  } catch (err) {
    document.getElementById('reasonText').textContent = 'Connect Flask backend (python app.py) to compute schedules.';
  }
}

function setTaskMode(mode) {
  if (taskMode === 'bulk' && mode === 'form') {
    parseTasksBulkIntoState();
    renderBuilderLists();
  } else if (taskMode === 'form' && mode === 'bulk') {
    syncBulkTextareasFromState();
  }
  taskMode = mode;
  document.getElementById('taskFormView').classList.toggle('hidden', mode !== 'form');
  document.getElementById('taskBulkView').classList.toggle('hidden', mode !== 'bulk');
  document.getElementById('btnTaskFormMode').className = mode === 'form'
    ? 'px-3 py-1 rounded-md bg-white text-black font-semibold'
    : 'px-3 py-1 rounded-md text-zinc-400 hover:text-white';
  document.getElementById('btnTaskBulkMode').className = mode === 'bulk'
    ? 'px-3 py-1 rounded-md bg-white text-black font-semibold'
    : 'px-3 py-1 rounded-md text-zinc-400 hover:text-white';
}

function setDepMode(mode) {
  if (depMode === 'bulk' && mode === 'form') {
    parseDepsBulkIntoState();
    renderBuilderLists();
  } else if (depMode === 'form' && mode === 'bulk') {
    syncBulkTextareasFromState();
  }
  depMode = mode;
  document.getElementById('depFormView').classList.toggle('hidden', mode !== 'form');
  document.getElementById('depBulkView').classList.toggle('hidden', mode !== 'bulk');
  document.getElementById('btnDepFormMode').className = mode === 'form'
    ? 'px-3 py-1 rounded-md bg-white text-black font-semibold'
    : 'px-3 py-1 rounded-md text-zinc-400 hover:text-white';
  document.getElementById('btnDepBulkMode').className = mode === 'bulk'
    ? 'px-3 py-1 rounded-md bg-white text-black font-semibold'
    : 'px-3 py-1 rounded-md text-zinc-400 hover:text-white';
}

function addTaskFromForm() {
  const idEl = document.getElementById('inputTaskId');
  const nameEl = document.getElementById('inputTaskName');
  const deptEl = document.getElementById('inputDept');
  const errEl = document.getElementById('taskFormError');

  const id = idEl.value.trim();
  const name = nameEl.value.trim();
  const dept = deptEl.value.trim();

  if (!id) { errEl.textContent = 'Enter a Task ID first.'; idEl.focus(); return; }
  if (state.tasks.some(t => t.id === id)) { errEl.textContent = `Task ID "${id}" already exists.`; idEl.focus(); return; }

  errEl.textContent = '';
  state.tasks.push({ id, name, dept });
  idEl.value = '';
  nameEl.value = '';
  idEl.focus();

  scheduleRevealed = false;
  syncBulkTextareasFromState();
  renderBuilderLists();
  runSolver(false, false);
}

function removeTask(taskId) {
  state.tasks = state.tasks.filter(t => t.id !== taskId);
  state.dependencies = state.dependencies.filter(d => d[0] !== taskId && d[1] !== taskId);
  scheduleRevealed = false;
  syncBulkTextareasFromState();
  renderBuilderLists();
  if (state.tasks.length > 0) runSolver(false, false);
  else resetOutputEmpty();
}

function addDepFromForm() {
  const u = document.getElementById('selectDepFrom').value;
  const v = document.getElementById('selectDepTo').value;
  const errEl = document.getElementById('depFormError');

  if (!u || !v) { errEl.textContent = 'Add tasks first to create a dependency.'; return; }
  if (state.dependencies.some(d => d[0] === u && d[1] === v)) { errEl.textContent = `Rule "${u} -> ${v}" already added.`; return; }

  errEl.textContent = '';
  state.dependencies.push([u, v]);
  scheduleRevealed = false;
  syncBulkTextareasFromState();
  renderBuilderLists();
  runSolver(false, false);
}

function removeDep(index) {
  state.dependencies.splice(index, 1);
  scheduleRevealed = false;
  syncBulkTextareasFromState();
  renderBuilderLists();
  if (state.tasks.length > 0) runSolver(false, false);
}

function clearAll() {
  scheduleRevealed = false;
  if (typeof window.closeFullScreenImpossible404 === 'function') {
    window.closeFullScreenImpossible404();
  }
  stopSimulation();
  updateRingMood(false);
  state.tasks = [];
  state.dependencies = [];
  document.getElementById('taskFormError').textContent = '';
  document.getElementById('depFormError').textContent = '';
  syncBulkTextareasFromState();
  renderBuilderLists();
  resetOutputEmpty();
}

function resetOutputEmpty() {
  document.getElementById('statusBadge').className = 'px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-zinc-300';
  document.getElementById('statusBadge').textContent = 'READY';
  document.getElementById('cardStatusPill').className = 'px-2.5 py-1 rounded-full text-[11px] font-mono bg-white/5 border border-white/10 text-zinc-300';
  document.getElementById('cardStatusPill').textContent = 'READY';
  document.getElementById('bentoLatency').textContent = '0 ms';
  document.getElementById('bentoFlowPreview').textContent = 'Add tasks to generate uninterrupted department blocks.';
  document.getElementById('reasonText').textContent = 'Open 01 / Tasks above to build your festival plan.';
  document.getElementById('statsLine').textContent = '0 tasks • 0 departments • 0 dependencies • 0 ms';
  document.getElementById('deptFlowText').textContent = '';
  document.getElementById('scheduleContainer').innerHTML = '';
  document.getElementById('scheduleTableBody').innerHTML = '';
}

function syncBulkTextareasFromState() {
  document.getElementById('tasksBulkInput').value = state.tasks
    .map(t => (t.name ? `${t.id}, ${t.name}, ${t.dept}` : (t.dept ? `${t.id}, ${t.dept}` : t.id)))
    .join('\n');
  document.getElementById('depsBulkInput').value = state.dependencies
    .map(d => `${d[0]} -> ${d[1]}`)
    .join('\n');
}

function parseTasksBulkIntoState() {
  const lines = document.getElementById('tasksBulkInput').value.split('\n');
  const parsed = [];
  const seen = new Set();
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split(',').map(p => p.trim());
    const id = parts[0];
    if (!id || seen.has(id)) continue;
    seen.add(id);
    if (parts.length >= 3) parsed.push({ id, name: parts[1], dept: parts.slice(2).join(', ') });
    else if (parts.length === 2) parsed.push({ id, name: '', dept: parts[1] });
    else parsed.push({ id, name: '', dept: '' });
  }
  state.tasks = parsed;
}

function parseDepsBulkIntoState() {
  const lines = document.getElementById('depsBulkInput').value.split('\n');
  const parsed = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.includes('->') ? line.split('->') : line.split(',');
    if (parts.length >= 2) {
      const u = parts[0].trim();
      const v = parts[1].trim();
      if (u && v) parsed.push([u, v]);
    }
  }
  state.dependencies = parsed;
}

function renderBuilderLists() {
  const taskContainer = document.getElementById('taskListContainer');
  const depContainer = document.getElementById('depListContainer');
  const fromSel = document.getElementById('selectDepFrom');
  const toSel = document.getElementById('selectDepTo');
  const deptDatalist = document.getElementById('deptSuggestions');

  const uniqueDepts = [...new Set(state.tasks.map(t => t.dept || `Solo(${t.id})`))];
  document.getElementById('cardTaskCount').textContent = `${state.tasks.length} tasks • ${uniqueDepts.length} depts`;
  document.getElementById('cardDepCount').textContent = `${state.dependencies.length} rules`;

  const namedDepts = [...new Set(state.tasks.map(t => t.dept).filter(Boolean))];
  deptDatalist.innerHTML = namedDepts.map(d => `<option value="${esc(d)}"></option>`).join('');

  if (!state.tasks.length) {
    taskContainer.innerHTML = '<div class="px-4 py-6 text-center text-xs text-zinc-500">No tasks added yet.</div>';
  } else {
    const visibleTasks = state.tasks.slice(0, 100);
    let html = visibleTasks.map(t => {
      const displayDept = t.dept || `Solo(${t.id})`;
      return `
        <div class="px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/[0.03]">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="font-mono font-semibold text-white">${esc(t.id)}</span>
            ${t.name ? `<span class="text-zinc-400 truncate">• ${esc(t.name)}</span>` : ''}
          </div>
          <div class="flex items-center gap-2.5 shrink-0">
            <span class="px-2.5 py-0.5 rounded-full bg-white/5 text-zinc-300 border border-white/10 text-[10px] font-medium">${esc(displayDept)}</span>
            <button onclick="removeTask('${esc(t.id).replace(/'/g, "\\'")}')" class="text-zinc-500 hover:text-rose-400 font-bold px-1" title="Remove">✕</button>
          </div>
        </div>`;
    }).join('');
    if (state.tasks.length > 100) {
      html += `<div class="px-4 py-2.5 text-center text-[11px] text-zinc-400 bg-white/5">Showing 100 of ${state.tasks.length} tasks. Use Bulk mode to view all.</div>`;
    }
    taskContainer.innerHTML = html;
  }

  const prevFrom = fromSel.value;
  const prevTo = toSel.value;
  const optionsHtml = state.tasks.length
    ? state.tasks.map(t => `<option value="${esc(t.id)}">${esc(t.id)}${t.dept ? ' (' + esc(t.dept) + ')' : ''}</option>`).join('')
    : '<option value="">-- No tasks --</option>';
  fromSel.innerHTML = optionsHtml;
  toSel.innerHTML = optionsHtml;
  if (state.tasks.some(t => t.id === prevFrom)) fromSel.value = prevFrom;
  if (state.tasks.some(t => t.id === prevTo)) toSel.value = prevTo;
  else if (state.tasks.length > 1) toSel.value = state.tasks[1].id;

  if (!state.dependencies.length) {
    depContainer.innerHTML = '<div class="px-4 py-6 text-center text-xs text-zinc-500">No prerequisite rules added yet.</div>';
  } else {
    const visibleDeps = state.dependencies.slice(0, 100);
    let html = visibleDeps.map((d, i) => `
      <div class="px-4 py-2.5 flex items-center justify-between text-xs font-mono hover:bg-white/[0.03]">
        <div class="flex items-center gap-2.5">
          <span class="text-white font-medium">${esc(d[0])}</span>
          <span class="text-zinc-500">➔</span>
          <span class="text-white font-medium">${esc(d[1])}</span>
        </div>
        <button onclick="removeDep(${i})" class="text-zinc-500 hover:text-rose-400 font-bold px-1" title="Remove">✕</button>
      </div>`).join('');
    if (state.dependencies.length > 100) {
      html += `<div class="px-4 py-2.5 text-center text-[11px] text-zinc-400 bg-white/5">Showing 100 of ${state.dependencies.length} rules. Use Bulk mode to view all.</div>`;
    }
    depContainer.innerHTML = html;
  }
}

async function runSolver(syncFromBulk = true, revealOutput = false) {
  stopSimulation();
  if (syncFromBulk) {
    if (taskMode === 'bulk') parseTasksBulkIntoState();
    if (depMode === 'bulk') parseDepsBulkIntoState();
    renderBuilderLists();
  }

  if (!state.tasks.length) {
    resetOutputEmpty();
    return;
  }

  if (revealOutput) {
    scheduleRevealed = true;
  }

  deptColorMap = {};
  const payload = {
    tasks: state.tasks.map(t => ({ id: t.id, dept: t.dept })),
    dependencies: state.dependencies
  };

  try {
    const res = await fetch('/api/solve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    lastResult = await res.json();
    renderResult(lastResult);
  } catch (err) {
    document.getElementById('reasonText').textContent = 'Solver request failed — check that Flask is running.';
  }
}

function renderResult(data) {
  const badge = document.getElementById('statusBadge');
  const cardPill = document.getElementById('cardStatusPill');
  const bentoLatency = document.getElementById('bentoLatency');
  const bentoFlow = document.getElementById('bentoFlowPreview');
  const reason = document.getElementById('reasonText');
  const statsLine = document.getElementById('statsLine');
  const deptFlow = document.getElementById('deptFlowText');
  const container = document.getElementById('scheduleContainer');
  const tbody = document.getElementById('scheduleTableBody');

  statsLine.textContent = `${data.stats.total_tasks} tasks  •  ${data.stats.total_depts} departments  •  ${data.stats.total_deps} dependencies  •  ${data.stats.elapsed_ms} ms`;
  bentoLatency.textContent = `${data.stats.elapsed_ms} ms`;

  container.innerHTML = '';
  tbody.innerHTML = '';

  const isValid = data.status === 'VALID';
  updateRingMood(!isValid);

  if (isValid) {
    badge.className = 'px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/40';
    badge.textContent = '✓ VALID';
    cardPill.className = 'px-2.5 py-1 rounded-full text-[11px] font-mono bg-emerald-500/15 border border-emerald-500/40 text-emerald-300';
    cardPill.textContent = '✓ VALID';
  } else {
    badge.className = 'px-3 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-500/40';
    badge.textContent = '✕ IMPOSSIBLE';
    cardPill.className = 'px-2.5 py-1 rounded-full text-[11px] font-mono bg-rose-500/15 border border-rose-500/40 text-rose-300';
    cardPill.textContent = '✕ IMPOSSIBLE';
  }

  if (!scheduleRevealed) {
    reason.textContent = 'Ready — click Live Simulation to view output.';
    deptFlow.textContent = '';
    bentoFlow.textContent = 'Click Live Simulation to reveal schedule output.';
    container.innerHTML = `<div class="text-xs font-mono text-zinc-400 bg-black/50 border border-white/10 px-4 py-3 rounded-xl w-full">Output hidden until you click <span class="text-white font-semibold">Live Simulation</span>.</div>`;
    tbody.innerHTML = `<tr><td colspan="5" class="py-10 text-center text-zinc-500 font-medium">Click Live Simulation to display schedule steps.</td></tr>`;
    return;
  }

  reason.textContent = data.reason;

  if (isValid) {
    const taskNameMap = {};
    state.tasks.forEach(t => { taskNameMap[t.id] = t.name; });

    const prereqMap = {};
    (data.graph_data.links || []).forEach(link => {
      if (!prereqMap[link.target]) prereqMap[link.target] = [];
      prereqMap[link.target].push(link.source);
    });

    const flowStr = data.dept_order.join('  ➔  ');
    deptFlow.textContent = flowStr;
    bentoFlow.textContent = flowStr;

    let currentDept = null;
    let blockDiv = null;

    data.schedule.forEach((item, idx) => {
      const color = getDeptColor(item.dept);

      if (item.dept !== currentDept) {
        if (currentDept !== null) {
          const arrow = document.createElement('span');
          arrow.className = 'text-zinc-600 font-bold text-xs select-none';
          arrow.textContent = '➔';
          container.appendChild(arrow);
        }
        currentDept = item.dept;
        blockDiv = document.createElement('div');
        blockDiv.className = 'flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-xl bg-black/60 border border-white/15';
        const label = document.createElement('span');
        label.className = 'text-[11px] font-bold uppercase tracking-wider mr-1.5';
        label.style.color = color;
        label.textContent = item.dept;
        blockDiv.appendChild(label);
        container.appendChild(blockDiv);
      }

      const chip = document.createElement('span');
      chip.id = `sched-chip-${idx}`;
      chip.className = 'px-2.5 py-0.5 rounded-md text-xs font-mono bg-white/5 text-zinc-100 border border-white/10 transition-all duration-200';
      chip.textContent = `#${idx + 1} ${item.task}`;
      blockDiv.appendChild(chip);

      const tr = document.createElement('tr');
      tr.id = `sched-row-${idx}`;
      tr.className = 'hover:bg-white/[0.03] transition-colors';

      const prereqs = prereqMap[item.task] || [];
      const prereqHtml = prereqs.length
        ? prereqs.map(p => `<span class="inline-block px-2 py-0.5 mr-1 mb-0.5 rounded bg-white/5 text-zinc-300 border border-white/10 text-[11px]">${esc(p)}</span>`).join('')
        : '<span class="text-zinc-600">—</span>';

      const taskLabel = taskNameMap[item.task]
        ? `<span class="text-zinc-300 font-sans">${esc(taskNameMap[item.task])}</span>`
        : '<span class="text-zinc-600">—</span>';

      tr.innerHTML = `
        <td class="py-3 px-6 text-zinc-500 font-semibold">#${idx + 1}</td>
        <td class="py-3 px-4 text-white font-semibold">${esc(item.task)}</td>
        <td class="py-3 px-4">${taskLabel}</td>
        <td class="py-3 px-4">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-medium border" style="color:${color}; border-color:${color}44; background:${color}12;">
            ${esc(item.dept)}
          </span>
        </td>
        <td class="py-3 px-6">${prereqHtml}</td>
      `;
      tbody.appendChild(tr);
    });
  } else {
    deptFlow.textContent = '[ 404 • IMPOSSIBLE ]';
    bentoFlow.textContent = 'IMPOSSIBLE — Full-screen 404 error opened.';
    container.innerHTML = `<div class="text-xs font-mono text-rose-300 bg-rose-950/30 border border-rose-500/30 px-4 py-3 rounded-xl w-full">[ 404 ] IMPOSSIBLE — Opened in full-screen view.</div>`;
    tbody.innerHTML = `<tr><td colspan="5" class="py-10 text-center text-rose-300 font-medium">[ 404 ] IMPOSSIBLE — Task prerequisites and uninterrupted department blocks are not satisfied.</td></tr>`;
  }
}

function simulateSchedule() {
  if (!lastResult) return;

  scheduleRevealed = true;
  renderResult(lastResult);

  if (lastResult.status !== 'VALID' || !lastResult.schedule.length) {
    if (simTimer) { clearInterval(simTimer); simTimer = null; }
    if (typeof window.openFullScreenImpossible404 === 'function') {
      window.openFullScreenImpossible404(lastResult.reason, () => {
        const btn = document.getElementById('simBtn');
        if (btn) btn.textContent = '▶ Simulate';
      });
    }
    return;
  }

  if (simTimer) { stopSimulation(); return; }

  const btn = document.getElementById('simBtn');
  if (btn) btn.textContent = '■ Stop';

  document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  let step = 0;
  const total = lastResult.schedule.length;

  simTimer = setInterval(() => {
    document.querySelectorAll('.active-sim-chip').forEach(el => el.classList.remove('active-sim-chip'));
    document.querySelectorAll('.active-sim-row').forEach(el => el.classList.remove('active-sim-row'));

    if (step >= total) { stopSimulation(); return; }

    const chip = document.getElementById(`sched-chip-${step}`);
    const row = document.getElementById(`sched-row-${step}`);
    if (chip) { chip.classList.add('active-sim-chip'); chip.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    if (row) { row.classList.add('active-sim-row'); row.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    step++;
  }, 600);
}

function stopSimulation() {
  if (simTimer) { clearInterval(simTimer); simTimer = null; }
  document.querySelectorAll('.active-sim-chip').forEach(el => el.classList.remove('active-sim-chip'));
  document.querySelectorAll('.active-sim-row').forEach(el => el.classList.remove('active-sim-row'));
  const btn = document.getElementById('simBtn');
  if (btn) btn.textContent = '▶ Simulate';
}

  if (lastResult && lastResult.status !== 'VALID') {
    renderResult(lastResult);
  }
}

function simulateSchedule() {
  if (!lastResult || lastResult.status !== 'VALID' || !lastResult.schedule.length) return;
  if (simTimer) { stopSimulation(); return; }

  const btn = document.getElementById('simBtn');
  const bentoSimLabel = document.getElementById('bentoSimLabel');
  if (btn) btn.textContent = '■ Stop';
  if (bentoSimLabel) bentoSimLabel.textContent = '■ Running...';

  document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  let step = 0;
  const total = lastResult.schedule.length;

  simTimer = setInterval(() => {
    document.querySelectorAll('.active-sim-chip').forEach(el => el.classList.remove('active-sim-chip'));
    document.querySelectorAll('.active-sim-row').forEach(el => el.classList.remove('active-sim-row'));

    if (step >= total) { stopSimulation(); return; }

    const chip = document.getElementById(`sched-chip-${step}`);
    const row = document.getElementById(`sched-row-${step}`);
    if (chip) { chip.classList.add('active-sim-chip'); chip.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    if (row) { row.classList.add('active-sim-row'); row.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    step++;
  }, 600);
}

function stopSimulation() {
  if (simTimer) { clearInterval(simTimer); simTimer = null; }
  document.querySelectorAll('.active-sim-chip').forEach(el => el.classList.remove('active-sim-chip'));
  document.querySelectorAll('.active-sim-row').forEach(el => el.classList.remove('active-sim-row'));
  const btn = document.getElementById('simBtn');
  const bentoSimLabel = document.getElementById('bentoSimLabel');
  if (btn) btn.textContent = '▶ Simulate';
  if (bentoSimLabel) bentoSimLabel.textContent = '▶ Play Order';
}

function copyScheduleReport(e) {
  if (!lastResult) return;
  const lines = [
    `TopoFest Schedule Report (${lastResult.status})`,
    lastResult.reason,
    lastResult.status === 'VALID'
      ? 'Order: ' + lastResult.schedule.map(s => `${s.task} [${s.dept}]`).join(' -> ')
      : 'Schedule: IMPOSSIBLE'
  ];
  navigator.clipboard.writeText(lines.join('\n'));
  const btn = e.target;
  const orig = btn.textContent;
  btn.textContent = 'Copied!';
  setTimeout(() => (btn.textContent = orig), 1200);
}

document.addEventListener('DOMContentLoaded', initScheduler);