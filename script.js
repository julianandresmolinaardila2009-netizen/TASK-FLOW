const API_URL = "https://task-flow-w6o8.onrender.com/api/tasks";
const taskInput = document.getElementById("taskInput");
const addButton = document.getElementById("addButton");

const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const searchInput = document.getElementById("searchInput");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const themeButton = document.getElementById("themeButton");

const filters = document.querySelectorAll(".filter");

let tasks = [];
let currentFilter = "all";

// =========================
// CARGAR TAREAS
// =========================

async function loadTasks() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Error cargando las tareas");
        }

        tasks = await response.json();

        renderTasks();

    } catch (error) {

        console.error(error);

        alert("No se pudieron cargar las tareas.");

    }

}

// =========================
// AGREGAR TAREA
// =========================

async function addTask() {

    const text = taskInput.value.trim();

    if (text === "") {

        taskInput.focus();

        return;

    }

    try {

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                text: text
            })

        });

        if (!response.ok) {
            throw new Error("Error creando la tarea");
        }

        const newTask = await response.json();

        tasks.unshift(newTask);

        taskInput.value = "";

        renderTasks();

        taskInput.focus();

    } catch (error) {

        console.error(error);

        alert("No se pudo crear la tarea.");

    }

}

// =========================
// COMPLETAR TAREA
// =========================

async function toggleTask(id) {

    const task = tasks.find(
        task => task.id === id
    );

    if (!task) return;

    try {

        const response = await fetch(
            `${API_URL}/${id}`,
            {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    completed: !task.completed
                })
            }
        );

        if (!response.ok) {
            throw new Error("Error actualizando la tarea");
        }

        const updatedTask = await response.json();

        tasks = tasks.map(task =>

            task.id === id
                ? updatedTask
                : task

        );

        renderTasks();

    } catch (error) {

        console.error(error);

        alert("No se pudo actualizar la tarea.");

    }

}

// =========================
// ELIMINAR TAREA
// =========================

async function deleteTask(id) {

    try {

        const response = await fetch(
            `${API_URL}/${id}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Error eliminando la tarea");
        }

        tasks = tasks.filter(
            task => task.id !== id
        );

        renderTasks();

    } catch (error) {

        console.error(error);

        alert("No se pudo eliminar la tarea.");

    }

}

// =========================
// FILTRAR TAREAS
// =========================

function getFilteredTasks() {

    const search =
        searchInput.value
            .toLowerCase()
            .trim();

    return tasks.filter(task => {

        const matchesSearch =
            task.text
                .toLowerCase()
                .includes(search);

        let matchesFilter = true;

        if (currentFilter === "pending") {

            matchesFilter =
                !task.completed;

        }

        if (currentFilter === "completed") {

            matchesFilter =
                task.completed;

        }

        return matchesSearch && matchesFilter;

    });

}

// =========================
// MOSTRAR TAREAS
// =========================

function renderTasks() {

    const filteredTasks =
        getFilteredTasks();

    taskList.innerHTML = "";

    filteredTasks.forEach(task => {

        const taskElement =
            document.createElement("div");

        taskElement.className =
            `task ${task.completed ? "completed" : ""}`;

        taskElement.innerHTML = `

            <button
                class="task-checkbox"
                aria-label="Completar tarea">

                ${task.completed ? "✓" : ""}

            </button>

            <span class="task-text">
                ${escapeHTML(task.text)}
            </span>

            <button
                class="delete-button"
                aria-label="Eliminar tarea">

                ×

            </button>

        `;

        const checkbox =
            taskElement.querySelector(
                ".task-checkbox"
            );

        const deleteButton =
            taskElement.querySelector(
                ".delete-button"
            );

        checkbox.addEventListener(
            "click",
            () => toggleTask(task.id)
        );

        deleteButton.addEventListener(
            "click",
            () => deleteTask(task.id)
        );

        taskList.appendChild(taskElement);

    });

    updateStats();

    if (filteredTasks.length === 0) {

        emptyState.classList.remove("hidden");

    } else {

        emptyState.classList.add("hidden");

    }

}

// =========================
// ESTADÍSTICAS
// =========================

function updateStats() {

    const total =
        tasks.length;

    const completed =
        tasks.filter(
            task => task.completed
        ).length;

    const pending =
        total - completed;

    totalTasks.textContent =
        total;

    completedTasks.textContent =
        completed;

    pendingTasks.textContent =
        pending;

}

// =========================
// SEGURIDAD
// =========================

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent =
        text;

    return div.innerHTML;

}

// =========================
// FILTROS
// =========================

filters.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            filters.forEach(
                filter =>
                    filter.classList.remove("active")
            );

            button.classList.add("active");

            currentFilter =
                button.dataset.filter;

            renderTasks();

        }
    );

});

// =========================
// BUSCADOR
// =========================

searchInput.addEventListener(
    "input",
    renderTasks
);

// =========================
// BOTÓN AGREGAR
// =========================

addButton.addEventListener(
    "click",
    addTask
);

// =========================
// ENTER
// =========================

taskInput.addEventListener(
    "keydown",
    event => {

        if (event.key === "Enter") {

            addTask();

        }

    }
);

// =========================
// MODO OSCURO
// =========================

function loadTheme() {

    const theme =
        localStorage.getItem(
            "taskflow_theme"
        );

    if (theme === "dark") {

        document.body.classList.add("dark");

        themeButton.textContent = "☀️";

    }

}

themeButton.addEventListener(
    "click",
    () => {

        document.body.classList.toggle("dark");

        const dark =
            document.body.classList.contains("dark");

        localStorage.setItem(
            "taskflow_theme",
            dark ? "dark" : "light"
        );

        themeButton.textContent =
            dark ? "☀️" : "🌙";

    }
);

// =========================
// INICIAR
// =========================

loadTheme();

loadTasks();
