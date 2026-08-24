const API_URL = '/api/todos';

const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoPriority = document.getElementById('todo-priority');
const todoList = document.getElementById('todo-list');
const currentDateEl = document.getElementById('current-date');
const toastContainer = document.getElementById('toast-container');

const statTotal = document.getElementById('stat-total');
const statDone = document.getElementById('stat-done');
const statRate = document.getElementById('stat-rate');

document.addEventListener('DOMContentLoaded', () => {
    displayDate();
    fetchTasks();
    setupFormListener();
});

function displayDate() {
    const today = new Date();
    const d = String(today.getDate()).padStart(2, '0');
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const y = today.getFullYear();
    currentDateEl.textContent = `SYS_TIME: ${d}.${m}.${y}`;
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = `> ${message}`;
    toastContainer.appendChild(toast);
    setTimeout(() => { toast.remove(); }, 3000);
}

async function fetchTasks() {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();
        renderTasks(tasks);
    } catch (err) {
        console.error(err);
        showToast("BUS READ FAILURE", "danger");
    }
}

function setupFormListener() {
    todoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        const priority = todoPriority.value;

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, priority })
            });
            if (response.ok) {
                todoInput.value = '';
                fetchTasks();
                showToast("DATA LOGGED TO CLUSTER", "success");
            }
        } catch (err) {
            showToast("WRITE ERROR", "danger");
        }
    });
}

window.toggleTask = async function(id, completedStatus) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed: completedStatus })
        });
        if (response.ok) {
            fetchTasks();
            showToast(completedStatus ? "LOGIC STATE: HIGH" : "LOGIC STATE: PENDING", "info");
        }
    } catch (err) {
        showToast("REGISTER UPDATE ERROR", "danger");
    }
}

window.deleteTask = async function(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            fetchTasks();
            showToast("RECORD PURGED FROM MEMORY", "danger");
        }
    } catch (err) {
        showToast("PURGE INTERRUPT FAILURE", "danger");
    }
}

function updateMetrics(tasks) {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

    statTotal.textContent = String(total).padStart(2, '0');
    statDone.textContent = String(completed).padStart(2, '0');
    statRate.textContent = `${rate}%`;
}

function renderTasks(tasks) {
    todoList.innerHTML = '';
    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `todo-item ${task.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <div class="left-block">
                <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask('${task.id}', this.checked)">
                <span class="todo-text">${escapeHTML(task.text)}</span>
                <span class="badge badge-${task.priority}">${task.priority}</span>
            </div>
            <button class="del-btn" onclick="deleteTask('${task.id}')">[PURGE]</button>
        `;
        todoList.appendChild(li);
    });
    updateMetrics(tasks);
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, tag => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[tag] || tag));
}
