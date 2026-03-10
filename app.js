const STORAGE_KEY = "daily_todo_tasks_v1";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");

const allList = document.getElementById("all-list");
const pendingList = document.getElementById("pending-list");
const completedList = document.getElementById("completed-list");

const allEmpty = document.getElementById("all-empty");
const pendingEmpty = document.getElementById("pending-empty");
const completedEmpty = document.getElementById("completed-empty");

let tasks = loadTasks();

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = taskInput.value.trim();
  if (!title) {
    return;
  }

  const newTask = {
    id: crypto.randomUUID(),
    title,
    completed: false,
    createdAt: new Date().toISOString(),
    completedAt: null,
  };

  tasks.unshift(newTask);
  persistAndRender();
  taskInput.value = "";
  taskInput.focus();
});

function loadTasks() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((task) => typeof task.id === "string" && typeof task.title === "string");
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function persistAndRender() {
  saveTasks();
  render();
}

function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = "task-item";

  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.title;

  const meta = document.createElement("p");
  meta.className = "task-meta";
  const createdLabel = `Added: ${formatDate(task.createdAt)}`;
  const completedLabel = task.completedAt ? `Completed: ${formatDate(task.completedAt)}` : "Completed: -";
  meta.textContent = `${createdLabel} | ${completedLabel}`;

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  toggleButton.className = task.completed ? "btn-pending" : "btn-complete";
  toggleButton.textContent = task.completed ? "Mark Pending" : "Mark Complete";
  toggleButton.addEventListener("click", () => toggleTask(task.id));

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "btn-edit";
  editButton.textContent = "Edit";
  editButton.addEventListener("click", () => editTask(task.id));

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "btn-delete";
  deleteButton.textContent = "Delete";
  deleteButton.addEventListener("click", () => deleteTask(task.id));

  actions.append(toggleButton, editButton, deleteButton);
  item.append(title, meta, actions);
  return item;
}

function render() {
  allList.innerHTML = "";
  pendingList.innerHTML = "";
  completedList.innerHTML = "";

  for (const task of tasks) {
    allList.appendChild(createTaskElement(task));

    if (task.completed) {
      completedList.appendChild(createTaskElement(task));
    } else {
      pendingList.appendChild(createTaskElement(task));
    }
  }

  updateEmptyStates();
}

function updateEmptyStates() {
  allEmpty.classList.toggle("hidden", tasks.length > 0);
  pendingEmpty.classList.toggle("hidden", tasks.some((task) => !task.completed));
  completedEmpty.classList.toggle("hidden", tasks.some((task) => task.completed));
}

function toggleTask(id) {
  tasks = tasks.map((task) => {
    if (task.id !== id) {
      return task;
    }

    const completed = !task.completed;
    return {
      ...task,
      completed,
      completedAt: completed ? new Date().toISOString() : null,
    };
  });

  persistAndRender();
}

function editTask(id) {
  const existing = tasks.find((task) => task.id === id);
  if (!existing) {
    return;
  }

  const updatedTitle = window.prompt("Edit task", existing.title);
  if (updatedTitle === null) {
    return;
  }

  const trimmed = updatedTitle.trim();
  if (!trimmed) {
    return;
  }

  tasks = tasks.map((task) => (task.id === id ? { ...task, title: trimmed } : task));
  persistAndRender();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  persistAndRender();
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString();
}

render();
