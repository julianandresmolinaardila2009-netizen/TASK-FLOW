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


let tasks = JSON.parse(
    localStorage.getItem("taskflow_tasks")
) || [];

let currentFilter = "all";


/* =========================
   GUARDAR TAREAS
========================= */

function saveTasks() {

    localStorage.setItem(
        "taskflow_tasks",
        JSON.stringify(tasks)
    );

}


/* =========================
   AGREGAR TAREA
========================= */

function addTask() {

    const text = taskInput.value.trim();


    // Evita crear tareas vacías
    if (text === "") {

        taskInput.focus();

        return;
    }


    const task = {

        id: Date.now(),

        text: text,

        completed: false,

        createdAt: new Date().toISOString()

    };


    // Añadir la tarea al principio
    tasks.unshift(task);


    saveTasks();


    // Limpiar el input
    taskInput.value = "";


    renderTasks();


    // Volver a enfocar el input
    taskInput.focus();

}


/* =========================
   COMPLETAR TAREA
========================= */

function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {

            return {
                ...task,
                completed: !task.completed
            };

        }


        return task;

    });


    saveTasks();

    renderTasks();

}


/* =========================
   ELIMINAR TAREA
========================= */

function deleteTask(id) {

    tasks = tasks.filter(
        task => task.id !== id
    );


    saveTasks();

    renderTasks();

}


/* =========================
   FILTRAR TAREAS
========================= */

function getFilteredTasks() {

    const search =
        searchInput.value
            .toLowerCase()
            .trim();


    return tasks.filter(task => {


        // Buscar por texto
        const matchesSearch =
            task.text
                .toLowerCase()
                .includes(search);


        let matchesFilter = true;


        // Mostrar solamente pendientes
        if (currentFilter === "pending") {

            matchesFilter =
                !task.completed;

        }


        // Mostrar solamente completadas
        if (currentFilter === "completed") {

            matchesFilter =
                task.completed;

        }


        return matchesSearch && matchesFilter;

    });

}


/* =========================
   MOSTRAR TAREAS
========================= */

function renderTasks() {

    const filteredTasks =
        getFilteredTasks();


    // Limpiar lista actual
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


        // Completar tarea
        checkbox.addEventListener(
            "click",
            () => toggleTask(task.id)
        );


        // Eliminar tarea
        deleteButton.addEventListener(
            "click",
            () => deleteTask(task.id)
        );


        taskList.appendChild(taskElement);

    });


    updateStats();


    // Mostrar / ocultar estado vacío
    if (filteredTasks.length === 0) {

        emptyState.classList.remove("hidden");

    } else {

        emptyState.classList.add("hidden");

    }

}


/* =========================
   ACTUALIZAR ESTADÍSTICAS
========================= */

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


/* =========================
   SEGURIDAD
========================= */

function escapeHTML(text) {

    const div =
        document.createElement("div");


    div.textContent =
        text;


    return div.innerHTML;

}


/* =========================
   FILTROS
========================= */

filters.forEach(button => {

    button.addEventListener(
        "click",
        () => {


            // Quitar active de todos
            filters.forEach(
                filter =>
                    filter.classList.remove("active")
            );


            // Activar botón seleccionado
            button.classList.add("active");


            // Guardar filtro actual
            currentFilter =
                button.dataset.filter;


            renderTasks();

        }
    );

});


/* =========================
   BUSCADOR
========================= */

searchInput.addEventListener(
    "input",
    renderTasks
);


/* =========================
   BOTÓN AGREGAR
========================= */

addButton.addEventListener(
    "click",
    addTask
);


/* =========================
   ENTER PARA AGREGAR
========================= */

taskInput.addEventListener(
    "keydown",
    event => {

        if (event.key === "Enter") {

            addTask();

        }

    }
);


/* =========================
   MODO OSCURO
========================= */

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


/* =========================
   INICIAR APLICACIÓN
========================= */

loadTheme();

renderTasks();