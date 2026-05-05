import fs from "fs";

const FILE_PATH = "./tasks.json";

// read tasks
const getTasks = () => {
    if (!fs.existsSync(FILE_PATH)) {
        fs.writeFileSync(FILE_PATH, "[]");
    }
    return JSON.parse(fs.readFileSync(FILE_PATH));
};

// save tasks
const saveTasks = (tasks) => {
    fs.writeFileSync(FILE_PATH, JSON.stringify(tasks, null, 2));
};

// GET all tasks
export const getAllTasks = (req, res) => {
    const tasks = getTasks();
    res.json(tasks);
};

// ADD task
export const createTask = (req, res) => {
    const tasks = getTasks();

    const { title, deadline } = req.body;

    if (!title) {
        return res.status(400).json({ message: "Title is required" });
    }

    const newId =
        tasks.length > 0
            ? tasks[tasks.length - 1].id + 1
            : 1;

    const newTask = {
        id: newId,
        title,
        deadline: deadline || null,
        completed: false
    };

    tasks.push(newTask);
    saveTasks(tasks);

    res.status(201).json(newTask);
};

// UPDATE task
export const updateTask = (req, res) => {
    const tasks = getTasks();
    const id = Number(req.params.id);

    const task = tasks.find(t => t.id === id);

    if (!task) {
        return res.status(404).json({ message: "Task not found" });
    }

    const { title, deadline, completed } = req.body;

    if (title !== undefined) task.title = title;
    if (deadline !== undefined) task.deadline = deadline;
    if (completed !== undefined) task.completed = completed;

    saveTasks(tasks);

    res.json(task);
};

// DELETE task
export const deleteTask = (req, res) => {
    const tasks = getTasks();
    const id = Number(req.params.id);

    const updatedTasks = tasks.filter(t => t.id !== id);

    if (updatedTasks.length === tasks.length) {
        return res.status(404).json({ message: "Task not found" });
    }

    saveTasks(updatedTasks);

    res.json({ message: "Task deleted successfully" });
};