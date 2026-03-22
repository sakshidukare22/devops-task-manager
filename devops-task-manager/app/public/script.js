// ===================================
// DevOps Task Manager — Frontend Logic
// ===================================

const API_URL = '/api/tasks';
let currentFilter = 'all';
let editingTaskId = null;

// --- DOM Elements ---
const taskForm = document.getElementById('taskForm');
const taskTitle = document.getElementById('taskTitle');
const taskDescription = document.getElementById('taskDescription');
const taskPriority = document.getElementById('taskPriority');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const taskCount = document.getElementById('taskCount');
const healthStatus = document.getElementById('healthStatus');
const filterBtns = document.querySelectorAll('.filter-btn');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const modalClose = document.getElementById('modalClose');
const cancelEdit = document.getElementById('cancelEdit');

// --- Initialize ---
document.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  checkHealth();
  setInterval(checkHealth, 30000); // check health every 30s
});

// --- Health Check ---
async function checkHealth() {
  const dot = healthStatus.querySelector('.status-dot');
  const text = healthStatus.querySelector('.status-text');
  try {
    const res = await fetch('/api/health');
    const data = await res.json();
    if (data.status === 'OK') {
      dot.className = 'status-dot online';
      text.textContent = 'System Online';
    }
  } catch {
    dot.className = 'status-dot offline';
    text.textContent = 'Offline';
  }
}

// --- Load Tasks ---
async function loadTasks() {
  try {
    let url = API_URL;
    if (currentFilter !== 'all') {
      url += `?status=${currentFilter}`;
    }
    const res = await fetch(url);
    const tasks = await res.json();
    renderTasks(tasks);
  } catch (error) {
    console.error('Failed to load tasks:', error);
  }
}

// --- Render Tasks ---
function renderTasks(tasks) {
  taskList.innerHTML = '';
  taskCount.textContent = tasks.length;

  if (tasks.length === 0) {
    emptyState.classList.add('visible');
    return;
  }

  emptyState.classList.remove('visible');

  tasks.forEach(task => {
    const card = document.createElement('div');
    card.className = `task-card ${task.status === 'completed' ? 'completed' : ''}`;
    card.innerHTML = `
      <div class="priority-indicator ${task.priority}"></div>
      <div class="task-content">
        <div class="task-title">${escapeHtml(task.title)}</div>
        <div class="task-meta">
          ${task.description ? `<span class="task-description">${escapeHtml(task.description)}</span>` : ''}
          <span class="status-badge ${task.status}">${formatStatus(task.status)}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="action-btn toggle" onclick="toggleTask('${task._id}', '${task.status}')" title="${task.status === 'completed' ? 'Reopen' : 'Complete'}">
          ${task.status === 'completed' ? '↩️' : '✅'}
        </button>
        <button class="action-btn edit" onclick="openEdit('${task._id}')" title="Edit">
          ✏️
        </button>
        <button class="action-btn delete" onclick="deleteTask('${task._id}')" title="Delete">
          🗑️
        </button>
      </div>
    `;
    taskList.appendChild(card);
  });
}

// --- Add Task ---
taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = taskTitle.value.trim();
  if (!title) return;

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        description: taskDescription.value.trim(),
        priority: taskPriority.value
      })
    });

    if (res.ok) {
      taskTitle.value = '';
      taskDescription.value = '';
      taskPriority.value = 'medium';
      loadTasks();
    }
  } catch (error) {
    console.error('Failed to add task:', error);
  }
});

// --- Toggle Task Status ---
async function toggleTask(id, currentStatus) {
  const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
  try {
    await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    loadTasks();
  } catch (error) {
    console.error('Failed to toggle task:', error);
  }
}

// --- Delete Task ---
async function deleteTask(id) {
  try {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    loadTasks();
  } catch (error) {
    console.error('Failed to delete task:', error);
  }
}

// --- Edit Task Modal ---
async function openEdit(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    const task = await res.json();
    editingTaskId = id;
    document.getElementById('editTaskId').value = id;
    document.getElementById('editTitle').value = task.title;
    document.getElementById('editDescription').value = task.description || '';
    document.getElementById('editStatus').value = task.status;
    document.getElementById('editPriority').value = task.priority;
    editModal.classList.add('open');
  } catch (error) {
    console.error('Failed to load task for editing:', error);
  }
}

function closeModal() {
  editModal.classList.remove('open');
  editingTaskId = null;
}

modalClose.addEventListener('click', closeModal);
cancelEdit.addEventListener('click', closeModal);
editModal.addEventListener('click', (e) => {
  if (e.target === editModal) closeModal();
});

editForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await fetch(`${API_URL}/${editingTaskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: document.getElementById('editTitle').value.trim(),
        description: document.getElementById('editDescription').value.trim(),
        status: document.getElementById('editStatus').value,
        priority: document.getElementById('editPriority').value
      })
    });
    closeModal();
    loadTasks();
  } catch (error) {
    console.error('Failed to update task:', error);
  }
});

// --- Filters ---
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    loadTasks();
  });
});

// --- Helpers ---
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatStatus(status) {
  return status.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
