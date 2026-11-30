const API_BASE = window.TECHBRIDGE_API_BASE || '/api';

const taskGrid = document.getElementById('taskGrid');
const completedCount = document.getElementById('completedCount');
const remainingCount = document.getElementById('remainingCount');
const progressText = document.getElementById('progressText');
const progressBar = document.getElementById('progressBar');
const emptyState = document.getElementById('emptyState');
const apiMessage = document.getElementById('apiMessage');
const apiStatusText = document.getElementById('apiStatusText');
const apiStatusDot = document.getElementById('apiStatusDot');
const modal = document.getElementById('taskModal');
const taskSearch = document.getElementById('taskSearch');

let tasks = [];
let currentFilter = 'All';
let currentSearch = '';

const statusClass = (status) => status === 'Completed' ? 'completed' : status === 'In Progress' ? 'progress' : 'not-started';
const statusOptions = ['Not Started', 'In Progress', 'Completed'];

function setApiStatus(connected) {
  if (!apiStatusText || !apiStatusDot) return;
  apiStatusText.textContent = connected ? 'Connected' : 'Offline';
  apiStatusDot.classList.toggle('offline', !connected);
  apiStatusDot.setAttribute('aria-label', connected ? 'Backend connected' : 'Backend offline');
}

function showMessage(message, type = 'loading') {
  if (!apiMessage) return;
  apiMessage.hidden = false;
  apiMessage.className = `api-message ${type}`;
  apiMessage.textContent = message;
  if (type === 'loading') taskGrid.hidden = true;
}

function hideMessage() {
  if (!apiMessage) return;
  apiMessage.hidden = true;
  taskGrid.hidden = false;
}

function updateProgress() {
  const done = tasks.filter((task) => task.status === 'Completed').length;
  const total = tasks.length;
  const pct = total ? (done / total) * 100 : 0;
  completedCount.textContent = done;
  remainingCount.textContent = Math.max(total - done, 0);
  progressText.textContent = `${Number.isInteger(pct) ? pct : pct.toFixed(1)}%`;
  progressBar.style.width = `${pct}%`;
  const totalElement = document.getElementById('totalTaskCount');
  if (totalElement) totalElement.textContent = total;
}

function getFilteredTasks() {
  const query = currentSearch.trim().toLowerCase();
  return tasks.filter((task) => {
    const matchesFilter = currentFilter === 'All' || task.status === currentFilter;
    const haystack = `${task.title} ${task.description} ${task.details} ${task.status}`.toLowerCase();
    return matchesFilter && (!query || haystack.includes(query));
  });
}

function renderTasks() {
  const filtered = getFilteredTasks();
  taskGrid.innerHTML = '';
  emptyState.hidden = filtered.length > 0;

  filtered.forEach((task) => {
    const card = document.createElement('article');
    card.className = 'task-card';
    const options = statusOptions.map((status) => `<option value="${status}" ${status === task.status ? 'selected' : ''}>${status}</option>`).join('');
    card.innerHTML = `
      <div class="task-top">
        <span class="task-number">TASK ${task.id}</span>
        <span class="badge ${statusClass(task.status)}">${escapeHtml(task.status)}</span>
      </div>
      <h3>${escapeHtml(task.title)}</h3>
      <p>${escapeHtml(task.description)}</p>
      <div class="task-actions">
        <button class="button secondary view-btn" data-id="${task.id}" type="button">View Task</button>
        <label class="status-control">Status
          <select class="status-select ${statusClass(task.status)}" data-id="${task.id}" aria-label="Update status for Task ${task.id}">${options}</select>
        </label>
      </div>`;
    taskGrid.appendChild(card);
  });
  updateProgress();
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, options);
  let data = null;
  try { data = await response.json(); } catch (_error) { data = null; }
  if (!response.ok) throw new Error(data?.message || `Request failed with status ${response.status}.`);
  return data;
}

async function loadTasks() {
  showMessage('Loading tasks...', 'loading');
  setApiStatus(false);
  try {
    tasks = await fetchJson(`${API_BASE}/tasks`);
    setApiStatus(true);
    hideMessage();
    renderTasks();
  } catch (error) {
    console.error(error);
    setApiStatus(false);
    showMessage('Unable to load tasks. Please try again.', 'error');
    taskGrid.innerHTML = '';
    emptyState.hidden = true;
    updateProgress();
  }
}

async function loadTask(id) { return fetchJson(`${API_BASE}/tasks/${id}`); }

async function updateTaskStatus(id, status) {
  return fetchJson(`${API_BASE}/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
}

function openModal(task) {
  document.getElementById('modalNumber').textContent = `TASK ${task.id} · ${task.status.toUpperCase()}`;
  document.getElementById('modalTitle').textContent = task.title;
  document.getElementById('modalDescription').textContent = task.description;
  document.getElementById('modalDetails').innerHTML = `<strong>What to focus on</strong><p>${escapeHtml(task.details)}</p>`;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
}

function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
}

async function changeStatus(id, status, select) {
  const previous = tasks.find((task) => task.id === id)?.status;
  select.disabled = true;
  try {
    const updatedTask = await updateTaskStatus(id, status);
    const index = tasks.findIndex((task) => task.id === id);
    if (index !== -1) tasks[index] = updatedTask;
    setApiStatus(true);
    renderTasks();
  } catch (error) {
    console.error(error);
    setApiStatus(false);
    select.value = previous || 'Not Started';
    alert('Unable to update this task. Please check that the backend is running and try again.');
  } finally {
    select.disabled = false;
  }
}

document.querySelectorAll('.filter').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

taskSearch?.addEventListener('input', (event) => {
  currentSearch = event.target.value;
  renderTasks();
});

taskGrid.addEventListener('change', (event) => {
  const select = event.target.closest('.status-select');
  if (!select) return;
  changeStatus(Number(select.dataset.id), select.value, select);
});

taskGrid.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-id]');
  if (!button || !button.classList.contains('view-btn')) return;
  const id = Number(button.dataset.id);
  button.disabled = true;
  button.textContent = 'Loading...';
  try {
    const task = await loadTask(id);
    setApiStatus(true);
    openModal(task);
  } catch (error) {
    setApiStatus(false);
    alert('Unable to load this task. Please try again.');
  } finally {
    button.disabled = false;
    button.textContent = 'View Task';
  }
});

document.querySelectorAll('[data-close]').forEach((element) => element.addEventListener('click', closeModal));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });

const tech = {
  next: { title: 'Next.js', body: 'Next.js is a React framework used for building modern web applications. It adds routing, server rendering, static generation and production-ready tooling around React.' },
  vue: { title: 'Vue.js', body: 'Vue.js is a progressive JavaScript framework for building user interfaces and single-page applications, and it can be adopted gradually.' },
  angular: { title: 'Angular', body: 'Angular is a full-featured framework for building web applications with components, routing, forms, dependency injection and structured architecture.' },
  backend: { title: 'Backend Development', body: 'Backend development manages business logic, APIs, authentication, data processing and communication with databases and services.' }
};

function renderTech(key) {
  const technology = tech[key];
  const panel = document.getElementById('techPanel');
  if (!panel) return;
  panel.innerHTML = `<p class="eyebrow">TECHNOLOGY EXPLORER</p><h3>${technology.title}</h3><p>${technology.body}</p><span class="learn">Explore how it fits into a complete web platform →</span>`;
  document.querySelectorAll('.tech-tab').forEach((button) => button.classList.toggle('active', button.dataset.tech === key));
}

document.querySelectorAll('.tech-tab').forEach((button) => button.addEventListener('click', () => renderTech(button.dataset.tech)));

const menuBtn = document.getElementById('menuBtn');
const dashboardNav = document.getElementById('dashboardNav');
if (menuBtn && dashboardNav) {
  menuBtn.addEventListener('click', () => {
    const isOpen = !dashboardNav.classList.contains('open');
    dashboardNav.classList.toggle('open', isOpen);
    dashboardNav.classList.toggle('active', isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    menuBtn.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });
  dashboardNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    dashboardNav.classList.remove('open', 'active');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open navigation');
  }));
}

const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
if (dashboardNav) dashboardNav.querySelectorAll('a').forEach((link) => {
  if (link.getAttribute('href') === currentPage) link.classList.add('active');
});

renderTech('next');
loadTasks();
