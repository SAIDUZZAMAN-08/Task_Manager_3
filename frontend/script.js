let task = [];
let hasCelebrated = false;

const API_URL = "http://localhost:5000/api/tasks";

document.addEventListener("DOMContentLoaded", () => {
    loadTasks();
});


const loadTasks = async () => {
    try {
        const res = await fetch(API_URL);
        task = await res.json();
        updateTaskList();
    } catch (error) {
        console.error("Failed to load tasks:", error);
    }
};

const addTask = async () => {
    const taskInput = document.getElementById("taskInput");
    const deadlineInput = document.getElementById("deadlineInput");

    const title = taskInput.value.trim();
    const deadline = deadlineInput.value;

    if (!title) return;

    try {
        await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title,
                deadline
            })
        });

        taskInput.value = "";
        deadlineInput.value = "";

        loadTasks();
    } catch (error) {
        console.error("Failed to add task:", error);
    }
};

const toggleTaskComplete = async (id, currentStatus) => {
    try {
        await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                completed: !currentStatus
            })
        });

        loadTasks();
    } catch (error) {
        console.error("Failed to update task:", error);
    }
};


const deleteTask = async (id) => {
    try {
        await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        loadTasks();
    } catch (error) {
        console.error("Failed to delete task:", error);
    }
};

const editTask = async (taskItem) => {
    const newText = prompt("Edit task title:", taskItem.title);
    if (newText === null) return;

    const newDeadline = prompt(
        "Edit deadline (YYYY-MM-DD):",
        taskItem.deadline || ""
    );

    try {
        await fetch(`${API_URL}/${taskItem.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: newText.trim(),
                deadline: newDeadline || null
            })
        });

        // update locally
        const t = task.find(t => t.id === taskItem.id);
        if (t) {
            t.title = newText.trim();
            t.deadline = newDeadline || null;
        }

        updateTaskList();

    } catch (error) {
        console.error("Failed to edit task:", error);
    }
};

const updateTaskList = () => {
    const taskList = document.getElementById("task-list");
    taskList.innerHTML = "";

    task.forEach((taskItem) => {
        const listItem = document.createElement("li");

        listItem.innerHTML = `
        <div class="taskItem">
            <div class="task ${taskItem.completed ? "completed" : ""}">
                <input 
                    type="checkbox"
                    class="checkbox"
                    ${taskItem.completed ? "checked" : ""}
                    onchange="toggleTaskComplete(${taskItem.id}, ${taskItem.completed})"
                />

                <div>
                    <p>${taskItem.title}</p>
                    <small>
                         ${taskItem.deadline ? `Deadline: ${taskItem.deadline}` : "No deadline"}
                    </small>
                </div>
            </div>

            <div class="icons">
                <img src="./img/edit.png" onclick='editTask(${JSON.stringify(taskItem)})' />
                <img src="./img/bin.png" onclick="deleteTask(${taskItem.id})" />
            </div>
        </div>
        `;

        taskList.appendChild(listItem);
    });

    updateStats();
};

const updateStats = () => {
    const completedTasks = task.filter(t => t.completed).length;
    const totalTasks = task.length;

    document.getElementById("numbers").innerText =
        `${completedTasks}/${totalTasks}`;

    const progressPercent =
        totalTasks === 0 ? 0 : (completedTasks / totalTasks) * 100;

    document.getElementById("progress").style.width =
        `${progressPercent}%`;

    if (totalTasks > 0 && completedTasks === totalTasks) {
        if (!hasCelebrated) {
            blastConfetti();
            hasCelebrated = true;
        }
    } else {
        hasCelebrated = false;
    }
};

document.getElementById("taskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    addTask();
});

document.getElementById("numbers").innerText = "0/0";
document.getElementById("progress").style.width = "0%";

const blastConfetti = () => {
    const count = 200;

    const defaults = {
        origin: { y: 0.7 }
    };

    function fire(particleRatio, opts) {
        confetti(
            Object.assign({}, defaults, opts, {
                particleCount: Math.floor(count * particleRatio)
            })
        );
    }

    fire(0.25, {
        spread: 26,
        startVelocity: 55
    });

    fire(0.2, {
        spread: 60
    });

    fire(0.35, {
        spread: 100,
        decay: 0.91,
        scalar: 0.8
    });

    fire(0.1, {
        spread: 120,
        startVelocity: 25,
        decay: 0.92,
        scalar: 1.2
    });

    fire(0.1, {
        spread: 120,
        startVelocity: 45
    });
};