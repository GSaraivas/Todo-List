// Seleção de elementos
const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoList = document.querySelector("#todo-list");
const formMessage = document.querySelector("#form-message");
const emptyState = document.querySelector("#empty-state");
const counterValue = document.querySelector("#counter-value");

const editForm = document.querySelector("#edit-form");
const editInput = document.querySelector("#edit-input");
const cancelEditBtn = document.querySelector("#cancel-edit-btn");

const searchInput = document.querySelector("#search-input");
const eraseBtn = document.querySelector("#erase-button");
const filterBtn = document.querySelector("#filter-select");

let editingTodo = null;
let messageTimeout = null;

// Local Storage

const getTodosLocalStorage = () => {
    try {
        return JSON.parse(localStorage.getItem("todos")) || [];
    } catch {
        return [];
    }
};

const saveTodoLocalStorage = (todo) => {

    const todos = getTodosLocalStorage();

    todos.push(todo);

    localStorage.setItem("todos", JSON.stringify(todos));
};

const removeTodoLocalStorage = (id) => {

    const todos = getTodosLocalStorage();

    const filteredTodos = todos.filter((todo) => todo.id !== id);

    localStorage.setItem("todos", JSON.stringify(filteredTodos));
};

const updateTodoStatusLocalStorage = (id, done) => {

    const todos = getTodosLocalStorage();

    todos.forEach((todo) => {
        if (todo.id === id) {
            todo.done = done;
        }
    });

    localStorage.setItem("todos", JSON.stringify(todos));
};

const updateTodoLocalStorage = (id, newText) => {

    const todos = getTodosLocalStorage();

    todos.forEach((todo) => {
        if (todo.id === id) {
            todo.text = newText;
        }
    });

    localStorage.setItem("todos", JSON.stringify(todos));
};

// Feedback inline (substitui alert)

const showFormMessage = (text) => {

    formMessage.innerText = text;

    clearTimeout(messageTimeout);

    messageTimeout = setTimeout(() => {
        formMessage.innerText = "";
    }, 3000);

};

// Contador e estado vazio

const updateChrome = () => {

    const total = document.querySelectorAll(".todo").length;

    counterValue.innerText = String(total).padStart(2, "0");

    emptyState.classList.toggle("hide", total > 0);
    todoList.classList.toggle("hide", total === 0);

};

// Carregar tarefas

const loadTodos = () => {

    const todos = getTodosLocalStorage();

    todos.forEach((todo) => {
        saveTodo(todo.text, todo.done, false, todo.id);
    });

    updateChrome();

};

// Salvar tarefa

const saveTodo = (
    text,
    done = false,
    save = true,
    id = Date.now()
) => {

    text = text.trim();

    if (!text) return;

    // Verifica duplicidade
    const todos = document.querySelectorAll(".todo h3");

    for (let todo of todos) {

        if (todo.innerText.toLowerCase() === text.toLowerCase()) {
            showFormMessage("Essa tarefa já está na lista.");
            return;
        }

    }

    const todo = document.createElement("li");
    todo.classList.add("todo");

    todo.dataset.id = id;

    const title = document.createElement("h3");
    title.innerText = text;

    todo.appendChild(title);

    if (done) {
        const stamp = document.createElement("span");
        stamp.classList.add("stamp");
        stamp.innerText = "concluído";
        todo.appendChild(stamp);
    }

    const actions = document.createElement("div");
    actions.classList.add("todo-actions");

    const doneBtn = document.createElement("button");
    doneBtn.classList.add("finish-todo");
    doneBtn.setAttribute("aria-label", "Marcar tarefa como concluída");
    doneBtn.innerHTML = `<i class="fa-solid fa-check" aria-hidden="true"></i>`;
    actions.appendChild(doneBtn);

    const editBtn = document.createElement("button");
    editBtn.classList.add("edit-todo");
    editBtn.setAttribute("aria-label", "Editar tarefa");
    editBtn.innerHTML = `<i class="fa-solid fa-pen" aria-hidden="true"></i>`;
    actions.appendChild(editBtn);

    const removeBtn = document.createElement("button");
    removeBtn.classList.add("remove-todo");
    removeBtn.setAttribute("aria-label", "Remover tarefa");
    removeBtn.innerHTML = `<i class="fa-solid fa-xmark" aria-hidden="true"></i>`;
    actions.appendChild(removeBtn);

    todo.appendChild(actions);

    if (done) {
        todo.classList.add("done");
    }

    if (save) {

        saveTodoLocalStorage({
            id,
            text,
            done
        });

    }

    todoList.appendChild(todo);

    todoInput.value = "";
    todoInput.focus();

    updateChrome();

};

// Mostrar/Ocultar formulários

const toggleForms = () => {

    editForm.classList.toggle("hide");
    todoForm.classList.toggle("hide");

    if (!editForm.classList.contains("hide")) {
        editInput.focus();
    } else {
        todoInput.focus();
    }

};

// Atualizar tarefa

const updateTodo = (text) => {

    if (!editingTodo) return;

    const id = Number(editingTodo.dataset.id);

    editingTodo.querySelector("h3").innerText = text.trim();

    updateTodoLocalStorage(id, text.trim());

};

// Pesquisar tarefas

const getSearchTodos = (search) => {

    const todos = document.querySelectorAll(".todo");

    todos.forEach((todo) => {

        const todoTitle = todo
            .querySelector("h3")
            .innerText
            .toLowerCase();

        const normalizedSearch = search.toLowerCase();

        todo.style.display = "flex";

        if (!todoTitle.includes(normalizedSearch)) {
            todo.style.display = "none";
        }

    });

};

// Filtrar tarefas

const filterTodos = (filterValue) => {

    const todos = document.querySelectorAll(".todo");

    switch (filterValue) {

        case "all":

            todos.forEach((todo) => {
                todo.style.display = "flex";
            });

            break;

        case "done":

            todos.forEach((todo) => {

                if (todo.classList.contains("done")) {
                    todo.style.display = "flex";
                } else {
                    todo.style.display = "none";
                }

            });

            break;

        case "todo":

            todos.forEach((todo) => {

                if (!todo.classList.contains("done")) {
                    todo.style.display = "flex";
                } else {
                    todo.style.display = "none";
                }

            });

            break;

    }

};

// Evento de adicionar tarefa

todoForm.addEventListener("submit", (e) => {

    e.preventDefault();

    saveTodo(todoInput.value);

});

// Eventos dos botões

document.addEventListener("click", (e) => {

    const target = e.target;

    const doneBtn = target.closest(".finish-todo");
    const editBtn = target.closest(".edit-todo");
    const removeBtn = target.closest(".remove-todo");

    if (!doneBtn && !editBtn && !removeBtn) return;

    const todo = target.closest(".todo");

    if (!todo) return;

    const id = Number(todo.dataset.id);

    // Concluir

    if (doneBtn) {

        const isDone = todo.classList.toggle("done");

        const existingStamp = todo.querySelector(".stamp");

        if (isDone && !existingStamp) {
            const stamp = document.createElement("span");
            stamp.classList.add("stamp");
            stamp.innerText = "concluído";
            todo.insertBefore(stamp, todo.querySelector(".todo-actions"));
        } else if (!isDone && existingStamp) {
            existingStamp.remove();
        }

        updateTodoStatusLocalStorage(id, isDone);

    }

    // Excluir

    if (removeBtn) {

        removeTodoLocalStorage(id);

        todo.remove();

        updateChrome();

    }

    // Editar

    if (editBtn) {

        editingTodo = todo;

        editInput.value = todo.querySelector("h3").innerText;

        toggleForms();

    }

});

// Cancelar edição

cancelEditBtn.addEventListener("click", (e) => {

    e.preventDefault();

    editingTodo = null;

    toggleForms();

});

// Salvar edição

editForm.addEventListener("submit", (e) => {

    e.preventDefault();

    const newText = editInput.value.trim();

    if (newText) {
        updateTodo(newText);
    }

    editingTodo = null;

    toggleForms();

});

// Pesquisa

searchInput.addEventListener("keyup", (e) => {

    const search = e.target.value;

    getSearchTodos(search);

});

// Limpar pesquisa

eraseBtn.addEventListener("click", (e) => {

    e.preventDefault();

    searchInput.value = "";

    getSearchTodos("");

});

// Filtro

filterBtn.addEventListener("change", (e) => {

    const filterValue = e.target.value;

    filterTodos(filterValue);

});

// Inicialização

document.addEventListener("DOMContentLoaded", () => {

    loadTodos();

});