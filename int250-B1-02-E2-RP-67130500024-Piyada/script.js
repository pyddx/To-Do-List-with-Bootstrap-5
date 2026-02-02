let tasks = [];
let currentFilter = 'all';
let currentSearch = '';
let editingTaskId = null;

const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const prioritySelect = document.getElementById('prioritySelect');
const taskList = document.getElementById('taskList');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('input[name="filter"]');
const clearCompletedBtn = document.getElementById('clearCompleted');
const taskCounter = document.getElementById('taskCounter');
const editModal = new bootstrap.Modal(document.getElementById('editModal'));
const editTaskInput = document.getElementById('editTaskInput');
const editPrioritySelect = document.getElementById('editPrioritySelect');
const saveEditBtn = document.getElementById('saveEditBtn');

function init() {
    loadTasks();
    renderTasks();
    updateCounter();
    attachEventListeners();
}

function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function generateId() {
    return Date.now() + Math.random();
}

function addTask(title, priority) {
    const newTask = {
        id: generateId(),
        title: title.trim(),
        priority: priority,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.unshift(newTask); 
    saveTasks();
    renderTasks();
    updateCounter();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
    updateCounter();
}

function toggleComplete(id) {
    const task = tasks.find(task => task.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateCounter();
    }
}

function editTask(id) {
    const task = tasks.find(task => task.id === id);
    if (task) {
        editingTaskId = id;
        editTaskInput.value = task.title;
        editPrioritySelect.value = task.priority;
        editModal.show();
    }
}

function saveEditedTask() {
    const task = tasks.find(task => task.id === editingTaskId);
    if (task) {
        task.title = editTaskInput.value.trim();
        task.priority = editPrioritySelect.value;
        saveTasks();
        renderTasks();
        updateCounter();
        editModal.hide();
        editingTaskId = null;
    }
}

function clearCompleted() {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
    updateCounter();
}

function filterTasks() {
    let filteredTasks = tasks;
    
    // Apply completion filter
    if (currentFilter === 'active') {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = filteredTasks.filter(task => task.completed);
    }
    
    // Apply search filter
    if (currentSearch) {
        filteredTasks = filteredTasks.filter(task => 
            task.title.toLowerCase().includes(currentSearch.toLowerCase())
        );
    }
    
    return filteredTasks;
}

function getPriorityClass(priority) {
    const priorityMap = {
        'Low': 'priority-low',
        'Medium': 'priority-medium',
        'High': 'priority-high'
    };
    return priorityMap[priority] || 'priority-medium';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('en-US', options);
}

function renderTasks() {
    const filteredTasks = filterTasks();
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <li class="list-group-item">
                <div class="empty-state">
                    <i class="bi bi-inbox"></i>
                    <p class="mb-0">No tasks found</p>
                    ${currentSearch || currentFilter !== 'all' ? 
                        '<p class="small text-muted">Try adjusting your filters or search</p>' : 
                        '<p class="small text-muted">Add a task to get started</p>'}
                </div>
            </li>
        `;
        return;
    }
    
    taskList.innerHTML = filteredTasks.map(task => `
        <li class="list-group-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <div class="d-flex align-items-start">
                <div class="form-check me-3">
                    <input 
                        class="form-check-input task-checkbox" 
                        type="checkbox" 
                        ${task.completed ? 'checked' : ''}
                        data-action="toggle"
                    >
                </div>
                <div class="flex-grow-1">
                    <div class="task-title">${escapeHtml(task.title)}</div>
                    <div class="task-meta">
                        <span class="badge ${getPriorityClass(task.priority)}">${task.priority}</span>
                        <i class="bi bi-clock ms-2"></i>
                        <span class="ms-1">${formatDate(task.createdAt)}</span>
                    </div>
                </div>
                <div class="task-actions ms-2">
                    <button class="btn btn-sm btn-outline-primary me-1" data-action="edit" title="Edit">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" data-action="delete" title="Delete">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        </li>
    `).join('');
}

function updateCounter() {
    const total = tasks.length;
    const active = tasks.filter(task => !task.completed).length;
    taskCounter.textContent = `${total} total • ${active} active`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function attachEventListeners() {
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = taskInput.value.trim();
        const priority = prioritySelect.value;
        
        if (title) {
            addTask(title, priority);
            taskInput.value = '';
            taskInput.focus();
        }
    });
    
    taskList.addEventListener('click', (e) => {
        const listItem = e.target.closest('li[data-id]');
        if (!listItem) return;
        
        const taskId = parseFloat(listItem.dataset.id);
        const action = e.target.closest('[data-action]')?.dataset.action;
        
        if (action === 'toggle') {
            toggleComplete(taskId);
        } else if (action === 'edit') {
            editTask(taskId);
        } else if (action === 'delete') {
            if (confirm('Are you sure you want to delete this task?')) {
                deleteTask(taskId);
            }
        }
    });
    
    searchInput.addEventListener('input', (e) => {
        currentSearch = e.target.value.trim();
        renderTasks();
    });
    
    filterButtons.forEach(button => {
        button.addEventListener('change', (e) => {
            currentFilter = e.target.value;
            renderTasks();
        });
    });
    
    clearCompletedBtn.addEventListener('click', () => {
        const completedCount = tasks.filter(task => task.completed).length;
        if (completedCount === 0) {
            alert('No completed tasks to clear');
            return;
        }
        if (confirm(`Delete ${completedCount} completed task(s)?`)) {
            clearCompleted();
        }
    });
    
    saveEditBtn.addEventListener('click', () => {
        if (editTaskInput.value.trim()) {
            saveEditedTask();
        } else {
            alert('Task title cannot be empty');
        }
    });
    
    editTaskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (editTaskInput.value.trim()) {
                saveEditedTask();
            }
        }
    });
}
document.addEventListener('DOMContentLoaded', init);